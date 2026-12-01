import { useEffect } from 'react';
import { Keyboard } from '@capacitor/keyboard';
import { isNativeApp } from '../utils/fileHelpers';

const useKeyboardHeight = ({
  scrollToBottom,
  setIsKeyboardOpen,
  setKeyboardHeight,
  keyboardHeight,
  selectedUser,
  headerRef,
  inputRef,
}) => {
  // Monitor Keyboard events (Capacitor Keyboard Plugin)
  useEffect(() => {
    if (!isNativeApp()) return;

    let willShowListener, willHideListener, didShowListener, didHideListener;

    try {
      willShowListener = Keyboard.addListener('keyboardWillShow', (info) => {
        setIsKeyboardOpen(true);
        // Only manually set keyboardHeight if VisualViewport is not active or not resizing WebView
        if (!window.visualViewport) {
          setKeyboardHeight(info.keyboardHeight);
        }
        setTimeout(scrollToBottom, 50);
      });

      willHideListener = Keyboard.addListener('keyboardWillHide', () => {
        setIsKeyboardOpen(false);
        if (!window.visualViewport) {
          setKeyboardHeight(0);
        }
      });

      didShowListener = Keyboard.addListener('keyboardDidShow', () => {
        setTimeout(scrollToBottom, 50);
      });

      didHideListener = Keyboard.addListener('keyboardDidHide', () => {
        setTimeout(scrollToBottom, 50);
      });
    } catch (err) {
      console.warn('Keyboard listeners failed to register:', err);
    }

    return () => {
      if (willShowListener) willShowListener.remove();
      if (willHideListener) willHideListener.remove();
      if (didShowListener) didShowListener.remove();
      if (didHideListener) didHideListener.remove();
    };
  }, [scrollToBottom]);

  // Monitor VisualViewport API resize events (handles Android resizing dynamically and smoothly)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;

    const handleViewportResize = () => {
      const vv = window.visualViewport;

      // Typing நேரத்துல page scroll-ஐ reset பண்ண வேண்டாம் (iOS-ல input top-க்கு போவதற்கு காரணம்)
      const active = document.activeElement;
      const isTyping = !!active && (
        active.tagName === 'TEXTAREA' || active.tagName === 'INPUT' || active.isContentEditable
      );
      if (!isTyping && window.scrollY > 0) {
        window.scrollTo(0, 0);
      }

      const windowHeight = window.innerHeight;

      // If the visual viewport height is smaller than innerHeight, a keyboard is likely open.
      // In a natively resized WebView (adjustResize), windowHeight shrinks, so diff is 0 or very small.
      // In a non-resized WebView (or full screen edge-to-edge), windowHeight is constant, so diff is the keyboard height.
      // iOS-ல vv.offsetTop சேர்த்தால்தான் உண்மையான keyboard overlap கிடைக்கும். Android-ல offsetTop = 0.
      const diff = windowHeight - vv.height - vv.offsetTop;
      const calculatedKbHeight = diff > 80 ? diff : 0;

      setKeyboardHeight(calculatedKbHeight);

      if (calculatedKbHeight > 0) {
        setTimeout(scrollToBottom, 80);
      }
    };

    window.visualViewport.addEventListener('resize', handleViewportResize);
    window.visualViewport.addEventListener('scroll', handleViewportResize);

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportResize);
        window.visualViewport.removeEventListener('scroll', handleViewportResize);
      }
    };
  }, [scrollToBottom]);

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
  }, [selectedUser, keyboardHeight]);
};

export default useKeyboardHeight;