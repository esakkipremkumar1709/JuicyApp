import React, { useState, useRef, useEffect, useCallback } from 'react';
import API_BASE_URL from '../../../config/apiConfig';

export default function useCallEffects({
  videoCall,
  videoCallRef,
  answerCallHandler,
  dbFriends,
  hasLoadedFriends,
  openChatNormally
}) {
  // ✅ WhatsApp-style: controls whether the full-screen call Dialog is shown (minimize without hanging up)
  const [showCallScreen, setShowCallScreen] = useState(true);
  const showCallScreenRef = useRef(showCallScreen);
  useEffect(() => {
    showCallScreenRef.current = showCallScreen;
  }, [showCallScreen]);
  // ✅ Native Android PiP: when true, hide call controls so only video is visible in the floating window
  const [isPipMode, setIsPipMode] = useState(false);

  // ✅ Auto-show call screen when a new call starts; reset states when call ends
  useEffect(() => {
    if (videoCall?.callAccepted && videoCall?.callStarted) {
      setShowCallScreen(true);
      setIsPipMode(false);
    }
    if (!videoCall?.callStarted) {
      // Reset for next call
      setShowCallScreen(true);
      setIsPipMode(false);
    }
  }, [videoCall?.callAccepted, videoCall?.callStarted]);


  // ✅ Set window.__juicyVideoCallActive & window.__juicyCallActive so MainActivity.java and App.js
  // know when a call is active (for auto-entering PiP or moving to background on back-press/home)
  useEffect(() => {
    const isCallActive = Boolean(videoCall?.calling || videoCall?.callAccepted || videoCall?.callStarted);
    const isVideoCallActive = Boolean(isCallActive && videoCall?.callType === 'video');
    window.__juicyCallActive = isCallActive;
    window.__juicyVideoCallActive = isVideoCallActive;
    return () => {
      window.__juicyCallActive = false;
      window.__juicyVideoCallActive = false;
    };
  }, [videoCall?.callStarted, videoCall?.callType]);

  // ✅ Listen for Android native PiP mode changes — hide controls in PiP (WhatsApp style)
  useEffect(() => {
    const handlePipChange = (e) => {
      const inPip = e?.detail?.isPip === true;
      console.log('📺 [PiP] Mode changed:', inPip);
      setIsPipMode(inPip);
      if (inPip) {
        // Ensure call screen is "visible" so video element stays mounted
        setShowCallScreen(true);
      }
    };
    window.addEventListener('juicyPipModeChanged', handlePipChange);
    return () => window.removeEventListener('juicyPipModeChanged', handlePipChange);
  }, []);

  // ✅ [BackgroundCall] Restore call screen on:
  //   1. 'juicyReturnToCall' event — fired by MainActivity when user taps the call notification
  //   2. Capacitor appStateChange — fired when app comes to foreground from Home/other-app
  // In both cases we only set showCallScreen=true — we do NOT create new connections.
  useEffect(() => {
    // Handler 1: notification tap → MainActivity dispatches this custom event
    const handleReturnToCall = () => {
      const vc = videoCallRef.current;
      if (vc?.callStarted) {
        console.log('[BackgroundCall] juicyReturnToCall received — restoring call screen');
        setShowCallScreen(true);
        setIsPipMode(false);
      }
    };
    window.addEventListener('juicyReturnToCall', handleReturnToCall);

    // Handler 2: Capacitor App plugin — app becomes active from background
    let appListener = null;
    if (window.Capacitor?.Plugins?.App) {
      window.Capacitor.Plugins.App.addListener('appStateChange', ({ isActive }) => {
        if (isActive) {
          const vc = videoCallRef.current;
          if (vc?.callStarted) {
            console.log('[BackgroundCall] App foregrounded with active call — restoring call screen');
            setShowCallScreen(true);
          }
        }
      }).then(l => { appListener = l; }).catch(() => { });
    }

    return () => {
      window.removeEventListener('juicyReturnToCall', handleReturnToCall);
      if (appListener && typeof appListener.remove === 'function') {
        appListener.remove().catch(() => { });
      }
    };
  }, []); // Empty deps: uses videoCallRef.current (ref, always fresh — no stale closure)


  // Ref to always call the latest answerCallHandler without stale closure
  const answerCallHandlerRef = React.useRef(null);
  useEffect(() => {
    answerCallHandlerRef.current = answerCallHandler;
  });

  // Auto-answer calls accepted from background / notification
  const tryAutoAnswer = React.useCallback(() => {
    const vc = videoCallRef.current;
    if (vc && vc.receivingCall) {
      const pendingStr = localStorage.getItem('pendingCallAccept') || sessionStorage.getItem('pendingCallAccept');
      if (pendingStr) {
        try {
          const pending = JSON.parse(pendingStr);
          // Staleness guard: drop if the stored intent is older than 60 seconds
          if (pending.ts && Date.now() - pending.ts > 60000) {
            localStorage.removeItem('pendingCallAccept');
            sessionStorage.removeItem('pendingCallAccept');
            return;
          }
          const activeCallerId = vc.call?.from || vc.callerId;
          if (!activeCallerId || !pending.senderId || String(pending.senderId) === String(activeCallerId)) {
            console.log('🚀 Auto-answering call accepted from background/notification...');
            localStorage.removeItem('pendingCallAccept');
            sessionStorage.removeItem('pendingCallAccept');
            if (answerCallHandlerRef.current) answerCallHandlerRef.current();
          }
        } catch (err) {
          console.error('Error parsing pendingCallAccept:', err);
        }
      }
    }
  }, [videoCallRef]);

  useEffect(() => {
    tryAutoAnswer();
  }, [videoCall, answerCallHandler, tryAutoAnswer]);

  // Re-trigger auto-answer immediately when pendingCallAcceptSet fires (warm-boot / foreground tap)
  useEffect(() => {
    const handlePendingSet = () => { tryAutoAnswer(); };
    window.addEventListener('pendingCallAcceptSet', handlePendingSet);
    return () => { window.removeEventListener('pendingCallAcceptSet', handlePendingSet); };
  }, []);

  // Auto-open conversation from message notification click (cold-boot)
  // Reads from localStorage (survives app kill) — written by MainActivity.injectPendingChatNavigation()
  // Also still supports legacy sessionStorage path for compatibility
  useEffect(() => {
    const pendingStr = localStorage.getItem('pendingNotification') || sessionStorage.getItem('pendingNotification');
    if (pendingStr && (hasLoadedFriends || (dbFriends && dbFriends.length > 0))) {
      try {
        const pending = JSON.parse(pendingStr);
        console.log('📬 ChatPage: Processing pending message notification for senderId:', pending.senderId);

        // Find the friend in our friends list
        const targetFriend = dbFriends && dbFriends.find(f => String(f._id) === String(pending.senderId));

        if (targetFriend) {
          console.log('✅ ChatPage: Found friend in dbFriends, auto-selecting conversation:', targetFriend.username);
          openChatNormally(targetFriend);
          localStorage.removeItem('pendingNotification');
          sessionStorage.removeItem('pendingNotification');
        } else {
          // If not in friends list, fetch details from backend
          console.log('⚠️ ChatPage: Friend not in dbFriends, fetching user details...');
          fetch(`${API_BASE_URL}/api/user/${pending.senderId}`)
            .then(res => res.json())
            .then(fetchedUser => {
              if (fetchedUser && fetchedUser._id) {
                openChatNormally(fetchedUser);
              } else {
                openChatNormally({
                  _id: pending.senderId,
                  username: pending.senderName || 'Chat',
                  profilePic: ''
                });
              }
              localStorage.removeItem('pendingNotification');
              sessionStorage.removeItem('pendingNotification');
            })
            .catch(err => {
              console.error('Failed to fetch user details:', err);
              openChatNormally({
                _id: pending.senderId,
                username: pending.senderName || 'Chat',
                profilePic: ''
              });
              localStorage.removeItem('pendingNotification');
              sessionStorage.removeItem('pendingNotification');
            });
        }
      } catch (err) {
        console.error('Error handling pendingNotification:', err);
        localStorage.removeItem('pendingNotification');
        sessionStorage.removeItem('pendingNotification');
      }
    }
  }, [dbFriends, hasLoadedFriends]);

  // Handle background tap events (warm boot) when ChatPage is already mounted
  useEffect(() => {
    const handleOpenChatNotif = (e) => {
      const data = e.detail;
      if (data && data.senderId) {
        console.log('📬 ChatPage: Received custom openChatNotification event:', data);
        const targetFriend = dbFriends && dbFriends.find(f => String(f._id) === String(data.senderId));
        if (targetFriend) {
          openChatNormally(targetFriend);
        } else {
          fetch(`${API_BASE_URL}/api/user/${data.senderId}`)
            .then(res => res.json())
            .then(fetchedUser => {
              if (fetchedUser && fetchedUser._id) {
                openChatNormally(fetchedUser);
              } else {
                openChatNormally({
                  _id: data.senderId,
                  username: data.senderName || 'Chat',
                  profilePic: ''
                });
              }
            })
            .catch(err => {
              console.error('Failed to fetch user details on warm event:', err);
              openChatNormally({
                _id: data.senderId,
                username: data.senderName || 'Chat',
                profilePic: ''
              });
            });
        }
      }
    };
    window.addEventListener('openChatNotification', handleOpenChatNotif);
    return () => window.removeEventListener('openChatNotification', handleOpenChatNotif);
  }, [dbFriends]);

  return {
    showCallScreen,
    setShowCallScreen,
    isPipMode,
    setIsPipMode,
    showCallScreenRef
  };
}
