import { useEffect } from 'react';
import { App as CapacitorApp } from '@capacitor/app';

const useBackNavigation = ({
  videoCallRef,
  showCallScreenRef,
  setShowCallScreen,
  fullScreenImage,
  setFullScreenImage,
  imagePreviewOpen,
  setImagePreviewOpen,
  showCamera,
  setShowCamera,
  cameraStream,
  setCameraStream,
  showStickerDialog,
  setShowStickerDialog,
  selectedUser,
  handleBackToList,
  bottomNav,
  setBottomNav,
}) => {
  // WhatsApp-style back navigation: overlays → open chat → non-chat tab → (exit on chats)
  useEffect(() => {
    // Core back-press logic shared by both native and browser back buttons
    const handleBackPress = (markHandled) => {
      // 1. If call is active AND call screen is currently showing full-screen:
      // Clicking mobile back button minimizes the call screen (identical to ⬇️ button)
      if (videoCallRef.current?.callStarted && showCallScreenRef.current) {
        console.log('[BackPress] Minimizing call screen (⬇️ function)');
        setShowCallScreen(false);
        markHandled();
        return;
      }

      if (fullScreenImage) {
        setFullScreenImage(null);
        markHandled();
      } else if (imagePreviewOpen) {
        setImagePreviewOpen(false);
        markHandled();
      } else if (showCamera) {
        if (cameraStream) {
          try {
            cameraStream.getTracks().forEach(track => track.stop());
          } catch (err) {
            console.warn('Error stopping camera tracks on back press:', err);
          }
          setCameraStream(null);
        }
        setShowCamera(false);
        markHandled();
      } else if (showStickerDialog) {
        setShowStickerDialog(false);
        markHandled();
      } else if (document.querySelector('[data-juicy-game-active="true"]')) {
        // Active game arena handles its own back button & ignores left-to-right drag gestures
        markHandled();
      } else if (selectedUser) {
        // Inside an open chat → go back to chat list
        handleBackToList();
        markHandled();
      } else if (bottomNav !== 0) {
        // If a modal or subview (such as Theme dialog, Edit Profile, Pattern dialog in Settings) is open,
        // child component's back handler will close it, so do not navigate away from current tab yet.
        const isModalOrSubViewOpen = Boolean(
          document.querySelector('.MuiDialog-root') ||
          document.querySelector('.MuiModal-root') ||
          document.querySelector('[data-settings-subview="true"]')
        );
        if (isModalOrSubViewOpen) {
          markHandled();
          return;
        }

        // On Calls / Search / Settings tab → go back to Chats tab (like WhatsApp)
        setBottomNav(0);
        markHandled();
      } else if (videoCallRef.current?.callStarted) {
        // ✅ Already on Chats list with no open chat, but a call is active in background!
        // DO NOT exit app or kill call!
        // If video call -> enter Android PiP floating window
        // If audio call -> move app to background
        markHandled();
        if (videoCallRef.current.callType === 'video') {
          console.log('[BackPress] Video call active on root — triggering PiP mode');
          if (window.Capacitor?.Plugins?.AudioRoute?.enterPipMode) {
            window.Capacitor.Plugins.AudioRoute.enterPipMode().catch(() => {
              window.Capacitor?.Plugins?.AudioRoute?.moveToBackground?.();
            });
          } else if (window.Capacitor?.Plugins?.AudioRoute?.moveToBackground) {
            window.Capacitor.Plugins.AudioRoute.moveToBackground().catch(() => { });
          }
        } else {
          console.log('[BackPress] Audio call active on root — moving to background');
          if (window.Capacitor?.Plugins?.AudioRoute?.moveToBackground) {
            window.Capacitor.Plugins.AudioRoute.moveToBackground().catch(() => { });
          }
        }
      }
      // else: already on Chats with no chat open & no active call → let OS handle (app exit)
    };

    // --- Native Android back button via Capacitor App plugin ---
    let capListenerHandle = null;
    try {
      CapacitorApp.addListener('backButton', ({ canGoBack }) => {
        handleBackPress(() => { /* handled — prevent default exit */ });
      }).then(handle => {
        capListenerHandle = handle;
      }).catch(() => { });
    } catch (e) { /* not a Capacitor env */ }

    // --- Legacy hardwareBack event (fallback for custom dispatchers) ---
    const handleHardwareBack = (e) => {
      handleBackPress(() => { e.detail.handled = true; });
    };
    window.addEventListener('hardwareBack', handleHardwareBack);

    // --- Browser / PWA mobile back button via popstate ---
    const handlePopState = (e) => {
      // Re-push state so we always have an entry to pop from
      handleBackPress(() => {
        window.history.pushState({ juicy: true }, '');
      });
    };
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('hardwareBack', handleHardwareBack);
      window.removeEventListener('popstate', handlePopState);
      if (capListenerHandle && typeof capListenerHandle.remove === 'function') {
        capListenerHandle.remove();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser, fullScreenImage, imagePreviewOpen, showCamera, cameraStream, showStickerDialog, bottomNav]);

  // Push a fake history state whenever user switches to a non-chat tab so
  // the browser back button has something to pop (needed for PWA/mobile browsers)
  useEffect(() => {
    if (bottomNav !== 0) {
      window.history.pushState({ juicy: true, tab: bottomNav }, '');
    }
  }, [bottomNav]);
};

export default useBackNavigation;
