import { useEffect } from 'react';
import { App } from '@capacitor/app';
import {
  initPushNotifications,
  getFCMToken,
  setupNotificationListeners,
  createNotificationChannels,
  removeNotificationListeners,
  checkCallLaunchIntent,
  setCachedFCMToken
} from './services/pushNotificationService';
import API_BASE_URL from './config/apiConfig';

export const usePushNotifications = (user, setUnread, videoCallRef, navigate) => {
  useEffect(() => {
    let appStateListener = null;

    // 🔔 Handle received push notifications
    const handleNotificationReceived = (notification) => {
      try {
        console.log('🔔 Notification received:', notification);

        const data = notification?.notification?.data || notification?.data || {};
        const title = notification?.notification?.title || '';

        // Update unread count
        if (data.senderId) {
          setUnread(prev => ({
            ...prev,
            [data.senderId]: (prev[data.senderId] || 0) + 1
          }));
          console.log(`📬 New message from ${title}`);
        }
      } catch (err) {
        console.error('❌ Error handling notification:', err);
      }
    };

    const saveTokenToBackend = async (fcmToken) => {
      if (!fcmToken || !user?._id) return;
      try {
        setCachedFCMToken(fcmToken);
        const response = await fetch(
          `${API_BASE_URL}/api/user/${user._id}/fcm-token`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fcmToken }),
          }
        );
        if (response.ok) {
          console.log('✅ FCM token saved to backend');

          // 🔑 Also persist session to Android SharedPreferences so onNewToken()
          // in MyFirebaseMessagingService can send refreshed tokens to the backend
          // even when the app is completely closed.
          try {
            const { AudioRoute } = window?.Capacitor?.Plugins || {};
            if (AudioRoute && typeof AudioRoute.saveSession === 'function') {
              const authToken = localStorage.getItem('token') || '';
              const username  = localStorage.getItem('username') || '';
              await AudioRoute.saveSession({
                userId:  user._id,
                token:   authToken,
                username: username,
              });
              console.log('[FCM] Session persisted to native SharedPreferences for token refresh support');
            }
          } catch (sessionErr) {
            console.warn('[FCM] Could not save session to native SharedPreferences:', sessionErr.message);
          }
        }
      } catch (err) {
        console.error('❌ Error saving FCM token to backend:', err.message);
      }
    };

    const setupPushNotifications = async () => {
      try {
        // ⚠️ CRITICAL: Check if running on mobile/Capacitor BEFORE any operation
        const isMobileApp = typeof window !== 'undefined' &&
          window.Capacitor &&
          typeof window.Capacitor.isPluginAvailable === 'function';

        if (!isMobileApp) {
          console.log('⚠️ Push notifications only available on Android/iOS app (not on web browser)');
          return;
        }

        // Double-check plugin availability before any calls
        if (!window.Capacitor.isPluginAvailable('PushNotifications')) {
          console.log('⚠️ PushNotifications plugin not available on this platform');
          return;
        }

        console.log('📱 Setting up push notifications...');

        try {
          // Create notification channels
          await createNotificationChannels();
          console.log('✅ Notification channels created');
        } catch (err) {
          console.error('❌ Error creating notification channels (may be normal on web):', err.message);
          return; // Stop if channels fail
        }

        try {
          // Setup listeners BEFORE registration so events are captured immediately
          setupNotificationListeners(
            (notification) => {
              handleNotificationReceived(notification);
            },
            (data) => {
              console.log('✋ Notification tapped by user:', data);
              if (data.senderId && data.conversationId) {
                sessionStorage.setItem('pendingNotification', JSON.stringify(data));
                window.dispatchEvent(new CustomEvent('openChatNotification', { detail: data }));
                if (navigate) {
                  console.log('📱 Routing to chat page...');
                  navigate('/chat');
                }
              }
            }
          );
          console.log('✅ Push notification listeners setup');
        } catch (err) {
          console.error('❌ Error setting up notification listeners:', err.message);
        }

        try {
          // Request permissions and register with FCM
          await initPushNotifications();
          console.log('✅ Push notifications registered');
        } catch (err) {
          console.error('❌ Error initializing push notifications:', err.message);
          return; // Stop if init fails
        }

        try {
          // Get FCM token
          const fcmToken = await getFCMToken();
          console.log('📱 FCM Token obtained:', fcmToken ? '✅' : '❌');

          if (fcmToken) {
            await saveTokenToBackend(fcmToken);
          }
        } catch (err) {
          console.error('❌ Error with FCM token:', err.message);
        }

        try {
          const handleCallIntent = (intent) => {
            if (intent && intent.isCall) {
              console.log('📱 Processing call intent:', intent);
              let parsedSignal = null;
              if (intent.signal) {
                try {
                  parsedSignal = typeof intent.signal === 'string' ? JSON.parse(intent.signal) : intent.signal;
                } catch (e) {
                  console.warn('Error parsing intent signal:', e);
                }
              }
              if (intent.action === 'accept') {
                sessionStorage.setItem('pendingCallAccept', JSON.stringify({ ...intent, signal: parsedSignal }));
              }
              if (videoCallRef.current) {
                videoCallRef.current.handleIncomingCall({
                  from: intent.senderId,
                  callerName: intent.senderName,
                  callType: intent.callType,
                  signal: parsedSignal
                });
              }
            }
          };

          // 1. Check if app was launched via a call notification action initially
          const initialIntent = await checkCallLaunchIntent();
          handleCallIntent(initialIntent);

          // 2. Add listener to check for intents when app is resumed from background
          appStateListener = await App.addListener('appStateChange', async (state) => {
            if (state.isActive) {
              console.log('📱 App became active, checking for call launch intent...');
              const resumedIntent = await checkCallLaunchIntent();
              handleCallIntent(resumedIntent);

              // Re-check and sync FCM token when app returns to foreground
              const token = await getFCMToken();
              if (token) {
                saveTokenToBackend(token);
              }
            }
          });
        } catch (intentErr) {
          console.error('❌ Error checking call launch intent:', intentErr.message);
        }

        console.log('✅ Push notifications initialized successfully');
      } catch (err) {
        console.error('❌ Unexpected error in push notification setup:', err.message);
      }
    };

    // Only setup on actual mobile app with valid user
    if (user?._id && typeof window !== 'undefined' && window.Capacitor) {
      setupPushNotifications();
    }

    // Cleanup listeners on unmount (only if Capacitor is available)
    return () => {
      if (appStateListener) {
        try {
          appStateListener.remove();
        } catch (e) {
          console.warn('Error removing appStateChange listener:', e);
        }
      }
      if (typeof window !== 'undefined' && window.Capacitor) {
        try {
          removeNotificationListeners();
        } catch (err) {
          console.debug('Cleanup notification listeners:', err.message);
        }
      }
    };
  }, [user, setUnread, videoCallRef, navigate]);
};
