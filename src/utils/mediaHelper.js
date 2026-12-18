/**
 * Safe cross-platform wrapper around navigator.mediaDevices.getUserMedia.
 * Handles iOS WKWebView / Safari secure-context checks and Capacitor iOS camera permissions.
 */

const isIOSDevice = () => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
};

/**
 * Ensures Capacitor iOS camera permission is requested before WebRTC/WebView capture when video is needed.
 * Note: Microphone permission on iOS is prompted by getUserMedia() when NSMicrophoneUsageDescription is present in Info.plist.
 */
export const ensureNativeMediaPermissions = async ({ video = false } = {}) => {
  if (typeof window === 'undefined' || !window.Capacitor) return;
  const platform = window.Capacitor.getPlatform?.();
  if (platform !== 'ios') return;

  if (video) {
    try {
      const CameraPlugin = window.Capacitor.Plugins?.Camera;
      if (CameraPlugin && typeof CameraPlugin.checkPermissions === 'function') {
        const status = await CameraPlugin.checkPermissions();
        if (status?.camera !== 'granted' && typeof CameraPlugin.requestPermissions === 'function') {
          await CameraPlugin.requestPermissions({ permissions: ['camera'] });
        }
      }
    } catch (err) {
      console.warn('⚠️ [MEDIA] Capacitor iOS camera permission check failed:', err?.message || err);
    }
  }
};

/**
 * Checks whether getUserMedia is supported in the current runtime.
 */
export const isMediaDevicesSupported = () => {
  if (typeof navigator === 'undefined') return false;
  if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
    return true;
  }
  const legacyGetUserMedia =
    navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
  return typeof legacyGetUserMedia === 'function';
};

/**
 * Requests user media (audio/video) safely without throwing TypeError when navigator.mediaDevices is undefined.
 */
export const requestUserMedia = async (constraints) => {
  await ensureNativeMediaPermissions({ video: Boolean(constraints?.video) });

  if (typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
    return navigator.mediaDevices.getUserMedia(constraints);
  }

  const legacyGetUserMedia =
    typeof navigator !== 'undefined' &&
    (navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia);

  if (typeof legacyGetUserMedia === 'function') {
    return new Promise((resolve, reject) => {
      legacyGetUserMedia.call(navigator, constraints, resolve, reject);
    });
  }

  const isInsecureHttp =
    typeof window !== 'undefined' &&
    window.isSecureContext === false &&
    window.location?.protocol === 'http:';

  if (isInsecureHttp) {
    const err = new Error(
      'Microphone/Camera requires HTTPS (secure context). Please open the app over HTTPS or run from the native iOS bundle instead of http://.'
    );
    err.name = 'MediaInsecureContextError';
    throw err;
  }

  if (isIOSDevice()) {
    const err = new Error(
      'Microphone/Camera API is unavailable in this iOS WebView. Make sure the app runs on https:// or capacitor://localhost and Info.plist includes NSMicrophoneUsageDescription and NSCameraUsageDescription.'
    );
    err.name = 'MediaUnsupportedError';
    throw err;
  }

  const err = new Error('Camera/microphone is not supported in this browser or WebView.');
  err.name = 'MediaUnsupportedError';
  throw err;
};
