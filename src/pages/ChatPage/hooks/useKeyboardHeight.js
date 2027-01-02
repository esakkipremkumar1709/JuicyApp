import { useEffect, useRef } from 'react';
import { Keyboard, KeyboardResize } from '@capacitor/keyboard';
import { isNativeApp } from '../utils/fileHelpers';

const isIOSPlatform = () => {
  if (typeof window !== 'undefined' && window.Capacitor?.getPlatform) {
    return window.Capacitor.getPlatform() === 'ios';
  }
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
};

const useKeyboardHeight = ({
  scrollToBottom,
  setIsKeyboardOpen,
  setKeyboardHeight,
  keyboardHeight,
  selectedUser,
  headerRef,
  inputRef,
}) => {
  // Tracks native iOS keyboard height so visualViewport won't overwrite it with 0
  const nativeIOSKeyboardRef = useRef(0);
  // Tracks native keyboard open state (Android/iOS) so safe-bottom stays collapsed while IME is shown
  const nativeKeyboardOpenRef = useRef(false);
  // Allows Capacitor keyboard listeners to trigger a fresh visualViewport measurement
  const viewportResizeHandlerRef = useRef(null);
  // Tracks initial window.innerHeight to detect if native WebView already shrank
  const baseWindowHeightRef = useRef(
    typeof window !== 'undefined' ? window.innerHeight : 0
  );

  const syncAppSafeBottom = (open) => {
    if (typeof document === 'undefined') return;
    if (open) {
      document.documentElement.style.setProperty('--app-safe-bottom', '0px');
    } else {
      document.documentElement.style.removeProperty('--app-safe-bottom');
      document.documentElement.style.setProperty('--vv-offset-top', '0px');
    }
  };

  // Ensure --app-safe-bottom is always restored if ChatPage unmounts while keyboard is open
  useEffect(() => {
    return () => {
      syncAppSafeBottom(false);
    };
  }, []);

  // Monitor Keyboard events (Capacitor Keyboard Plugin)
  useEffect(() => {
    if (!isNativeApp()) return;

    const isIOS = isIOSPlatform();
    let willShowListener, willHideListener, didShowListener, didHideListener;

    // On iOS native, let JS paddingBottom manage chat layout immediately without WebView scroll/delay bugs
    if (isIOS) {
      Keyboard.setResizeMode({ mode: KeyboardResize.None }).catch(() => {});
      Keyboard.setScroll({ isDisabled: true }).catch(() => {});
    }

    const applyNativeIOSHeight = (rawHeight) => {
      const kbH = Math.max(0, Number(rawHeight) || 0);
      nativeIOSKeyboardRef.current = kbH;
      // Avoid double-shrinking if native WebView or body was already resized by Capacitor
      const vvH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      const alreadyShrank =
        baseWindowHeightRef.current > 0 &&
        vvH < baseWindowHeightRef.current - 80 &&
        window.innerHeight < baseWindowHeightRef.current - 80;

      setKeyboardHeight(alreadyShrank ? 0 : kbH);
      if (window.scrollY > 0) window.scrollTo(0, 0);
    };

    try {
      willShowListener = Keyboard.addListener('keyboardWillShow', (info) => {
        const kbH = Math.max(0, Number(info?.keyboardHeight) || 0);
        nativeKeyboardOpenRef.current = true;
        syncAppSafeBottom(true);
        setIsKeyboardOpen(true);

        if (isIOS) {
          applyNativeIOSHeight(kbH);
        } else if (!window.visualViewport) {
          setKeyboardHeight(kbH);
        } else if (viewportResizeHandlerRef.current) {
          viewportResizeHandlerRef.current();
        }

        setTimeout(scrollToBottom, 50);
      });

      willHideListener = Keyboard.addListener('keyboardWillHide', () => {
        nativeKeyboardOpenRef.current = false;
        syncAppSafeBottom(false);
        setIsKeyboardOpen(false);
        if (isIOS) {
          nativeIOSKeyboardRef.current = 0;
          setKeyboardHeight(0);
          if (window.scrollY > 0) window.scrollTo(0, 0);
        } else if (!window.visualViewport) {
          setKeyboardHeight(0);
        } else if (viewportResizeHandlerRef.current) {
          viewportResizeHandlerRef.current();
        }
      });

      didShowListener = Keyboard.addListener('keyboardDidShow', (info) => {
        const kbH = Math.max(0, Number(info?.keyboardHeight) || 0);
        nativeKeyboardOpenRef.current = true;
        syncAppSafeBottom(true);
        if (isIOS && kbH > 0) {
          applyNativeIOSHeight(kbH);
        } else if (!isIOS && viewportResizeHandlerRef.current) {
          viewportResizeHandlerRef.current();
        }
        setTimeout(scrollToBottom, 50);
      });

      didHideListener = Keyboard.addListener('keyboardDidHide', () => {
        nativeKeyboardOpenRef.current = false;
        syncAppSafeBottom(false);
        if (isIOS) {
          nativeIOSKeyboardRef.current = 0;
          setKeyboardHeight(0);
          if (window.scrollY > 0) window.scrollTo(0, 0);
        } else if (viewportResizeHandlerRef.current) {
          viewportResizeHandlerRef.current();
        }
        setTimeout(scrollToBottom, 50);
      });
    } catch (err) {
      console.warn('Keyboard listeners failed to register:', err);
    }

    return () => {
      const cleanup = (listenerPromise) => {
        if (!listenerPromise) return;
        Promise.resolve(listenerPromise)
          .then((handle) => handle && typeof handle.remove === 'function' && handle.remove())
          .catch(() => {});
      };
      cleanup(willShowListener);
      cleanup(willHideListener);
      cleanup(didShowListener);
      cleanup(didHideListener);
    };
  }, [scrollToBottom, setIsKeyboardOpen, setKeyboardHeight]);

  // Monitor VisualViewport API resize events (handles Android edge-to-edge & iOS Safari/PWA/WebView fallback)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;

    const isNativeIOS = isNativeApp() && isIOSPlatform();
    const isIOS = isIOSPlatform();
    let focusTimers = [];

    const handleViewportResize = () => {
      const vv = window.visualViewport;

      if (window.innerHeight > baseWindowHeightRef.current) {
        baseWindowHeightRef.current = window.innerHeight;
      }

      // On native iOS, Capacitor Keyboard events are the authoritative source when active
      if (isNativeIOS && nativeIOSKeyboardRef.current > 0) {
        syncAppSafeBottom(true);
        if (window.scrollY > 0) window.scrollTo(0, 0);
        return;
      }

      const windowHeight = window.innerHeight;
      let calculatedKbHeight = 0;
      let kbOpenNow = false;

      if (isIOS) {
        // Do NOT subtract vv.offsetTop on iOS: when iOS pans the visual viewport,
        // subtracting offsetTop cancels out the keyboard height and leaves the input hidden.
        const diff = windowHeight - vv.height;
        kbOpenNow = diff > 80 || nativeKeyboardOpenRef.current;
        syncAppSafeBottom(kbOpenNow);
        calculatedKbHeight = diff > 80 ? Math.round(diff) : 0;
      } else {
        // On Android / non-iOS, prevent document scroll from hiding the top chat header
        if (window.scrollY > 0) {
          window.scrollTo(0, 0);
        }

        // Measure actual overlap between the chat pane bottom and the visible viewport bottom
        // so App.js safe-area padding or vv.offsetTop panning never leaves a gap above GBoard.
        const vvOffsetTop = Math.max(0, Math.round(vv.offsetTop || 0));
        const visibleBottom = vv.offsetTop + vv.height;
        const rawDiff = windowHeight - visibleBottom;
        kbOpenNow = rawDiff > 80 || nativeKeyboardOpenRef.current;
        syncAppSafeBottom(kbOpenNow);

        // Keep the top chat header pinned to the top of the visible viewport even if the
        // WebView pans visualViewport.offsetTop upward while the keyboard is open.
        const pane = document.querySelector('.chat-pane-container');
        document.documentElement.style.setProperty(
          '--vv-offset-top',
          `${kbOpenNow ? vvOffsetTop : 0}px`
        );

        const paneBottom = pane ? pane.getBoundingClientRect().bottom : windowHeight;
        const overlap = paneBottom - visibleBottom;
        calculatedKbHeight = (kbOpenNow && overlap > 0) ? Math.round(overlap) : 0;
      }

      if (isIOS && calculatedKbHeight > 0 && window.scrollY > 0) {
        window.scrollTo(0, 0);
      }

      setKeyboardHeight(calculatedKbHeight);
      if (!isNativeApp()) {
        setIsKeyboardOpen(calculatedKbHeight > 0);
      }

      if (calculatedKbHeight > 0) {
        setTimeout(scrollToBottom, 80);
      }
    };

    viewportResizeHandlerRef.current = handleViewportResize;

    // On iOS, re-measure shortly after input focus in case resize fires late or after pan
    const handleFocusIn = (e) => {
      if (!isIOS) return;
      const tag = e?.target?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') {
        focusTimers.forEach(clearTimeout);
        focusTimers = [
          setTimeout(handleViewportResize, 120),
          setTimeout(handleViewportResize, 320),
        ];
      }
    };

    const handleFocusOut = () => {
      if (!isIOS) return;
      focusTimers.forEach(clearTimeout);
      focusTimers = [setTimeout(handleViewportResize, 120)];
    };

    window.visualViewport.addEventListener('resize', handleViewportResize);
    window.visualViewport.addEventListener('scroll', handleViewportResize);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      viewportResizeHandlerRef.current = null;
      focusTimers.forEach(clearTimeout);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportResize);
        window.visualViewport.removeEventListener('scroll', handleViewportResize);
      }
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, [scrollToBottom, setIsKeyboardOpen, setKeyboardHeight]);

  // Dynamically calculate and set CSS variables for header and bottom input heights
  useEffect(() => {
    const updateHeights = () => {
      const pane = document.querySelector('.chat-pane-container');
      if (!pane) return;

      const headerEl = headerRef.current || pane.querySelector('.chat-header-fixed');
      const inputEl = inputRef.current || pane.querySelector('.chat-input-bar-container');

      if (headerEl) {
        pane.style.setProperty('--header-height', `${headerEl.offsetHeight}px`);
      }
      if (inputEl) {
        pane.style.setProperty('--input-height', `${inputEl.offsetHeight}px`);
      }
    };

    updateHeights();
    // Schedule short delayed measurements to capture complete DOM layout passes
    const t1 = setTimeout(updateHeights, 50);
    const t2 = setTimeout(updateHeights, 150);
    const t3 = setTimeout(updateHeights, 300);

    window.addEventListener('resize', updateHeights);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateHeights);
      window.visualViewport.addEventListener('scroll', updateHeights);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener('resize', updateHeights);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateHeights);
        window.visualViewport.removeEventListener('scroll', updateHeights);
      }
    };
  }, [selectedUser, keyboardHeight, headerRef, inputRef]);
};

export default useKeyboardHeight;
