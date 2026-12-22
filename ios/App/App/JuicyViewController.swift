import UIKit
import WebKit
import Capacitor
import AVFoundation
import Photos
import Contacts
import UserNotifications

/// Custom CAPBridgeViewController equivalent to Android's MainActivity.java.
/// Set `JuicyViewController` as the Custom Class of the root ViewController in Main.storyboard.
class JuicyViewController: CAPBridgeViewController {

    private let bridgeMessageHandlerName = "juicyNativeBridge"

    override open func capacitorDidLoad() {
        super.capacitorDidLoad()
        // Register local Swift plugin (Capacitor 8)
        bridge?.registerPluginInstance(AudioRoutePlugin())

        if let webView = bridge?.webView {
            JuicySharedStore.shared.webView = webView
        }
    }

    override open func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let config = super.webViewConfiguration(for: instanceConfiguration)
        config.allowsInlineMediaPlayback = true
        config.allowsPictureInPictureMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let userContentController = config.userContentController
        userContentController.removeScriptMessageHandler(forName: bridgeMessageHandlerName)
        userContentController.add(WeakScriptMessageHandler(delegate: self), name: bridgeMessageHandlerName)

        let bridgeScript = WKUserScript(
            source: Self.injectedBridgeJS(handlerName: bridgeMessageHandlerName),
            injectionTime: .atDocumentEnd,
            forMainFrameOnly: true
        )
        userContentController.addUserScript(bridgeScript)
        return config
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        JuicySharedStore.shared.flushPendingChatNavigation()
        JuicySharedStore.shared.flushPendingReturnToCall()
    }

    // MARK: - Permissions (mirrors MainActivity.java requestAppPermissions & requestMediaPermissionsIfNeeded)

    private func requestMediaPermissionsIfNeeded() {
        if AVCaptureDevice.authorizationStatus(for: .video) == .notDetermined {
            AVCaptureDevice.requestAccess(for: .video) { _ in }
        }
        if AVCaptureDevice.authorizationStatus(for: .audio) == .notDetermined {
            AVCaptureDevice.requestAccess(for: .audio) { _ in }
        }
    }

    private func requestAppPermissions() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
            if granted {
                DispatchQueue.main.async {
                    UIApplication.shared.registerForRemoteNotifications()
                }
            }
        }

        requestMediaPermissionsIfNeeded()

        if PHPhotoLibrary.authorizationStatus(for: .readWrite) == .notDetermined {
            PHPhotoLibrary.requestAuthorization(for: .readWrite) { _ in }
        }

        if CNContactStore.authorizationStatus(for: .contacts) == .notDetermined {
            CNContactStore().requestAccess(for: .contacts) { _, _ in }
        }
    }

    // MARK: - Injected JS Bridges (AudioRouteBridge + PermissionsBridge + Ringtone Interception)

    private static func injectedBridgeJS(handlerName: String) -> String {
        return """
        (function() {
            function postToNative(method, arg) {
                try {
                    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.\(handlerName)) {
                        window.webkit.messageHandlers.\(handlerName).postMessage({ method: method, arg: arg });
                    }
                } catch (e) {}
            }

            if (!window.AudioRouteBridge) {
                window.AudioRouteBridge = {
                    onCallerRingtoneStart: function() { postToNative('onCallerRingtoneStart', null); },
                    onCallerRingtoneStop: function() { postToNative('onCallerRingtoneStop', null); },
                    onReceiverRingtoneStart: function(path) { postToNative('onReceiverRingtoneStart', path || ''); },
                    onReceiverRingtoneStop: function() { postToNative('onReceiverRingtoneStop', null); },
                    setCallLockScreenMode: function(active) { postToNative('setCallLockScreenMode', !!active); },
                    setCustomRingtonePath: function(path) { postToNative('setCustomRingtonePath', path || ''); }
                };
            }

            if (!window.PermissionsBridge) {
                window.PermissionsBridge = {
                    requestPermissions: function() { postToNative('requestPermissions', null); },
                    requestMediaPermissions: function() { postToNative('requestMediaPermissions', null); }
                };
            }

            if (!window.AudioRouteBridgePatched) {
                window.AudioRouteBridgePatched = true;
                var originalPlay = HTMLMediaElement.prototype.play;
                HTMLMediaElement.prototype.play = function() {
                    var src = (this.src || this.currentSrc || '').toLowerCase();
                    if (src.indexOf('caller') !== -1) {
                        window.AudioRouteBridge.onCallerRingtoneStart();
                        return Promise.resolve();
                    }
                    var isReceiver = (this.id === 'juicy-receiver-audio') ||
                                     src.indexOf('reciver') !== -1 ||
                                     src.indexOf('receiver') !== -1 ||
                                     src.indexOf('custom_ringtone') !== -1;
                    if (isReceiver) {
                        window.AudioRouteBridge.onReceiverRingtoneStart(window.customRingtonePath || '');
                        return Promise.resolve();
                    }
                    return originalPlay.apply(this, arguments);
                };

                var originalPause = HTMLMediaElement.prototype.pause;
                HTMLMediaElement.prototype.pause = function() {
                    var src = (this.src || this.currentSrc || '').toLowerCase();
                    if (src.indexOf('caller') !== -1) {
                        window.AudioRouteBridge.onCallerRingtoneStop();
                    }
                    var isReceiver = (this.id === 'juicy-receiver-audio') ||
                                     src.indexOf('reciver') !== -1 ||
                                     src.indexOf('receiver') !== -1 ||
                                     src.indexOf('custom_ringtone') !== -1;
                    if (isReceiver) {
                        window.AudioRouteBridge.onReceiverRingtoneStop();
                    }
                    return originalPause.apply(this, arguments);
                };
            }

            try {
                var token = localStorage.getItem('token');
                var userId = localStorage.getItem('userId');
                if (token && userId && window.PermissionsBridge) {
                    window.PermissionsBridge.requestMediaPermissions();
                }
            } catch (e) {}

            postToNative('onPageReady', null);
        })();
        """
    }
}

// MARK: - WKScriptMessageHandler

extension JuicyViewController: WKScriptMessageHandler {
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == bridgeMessageHandlerName,
              let body = message.body as? [String: Any],
              let method = body["method"] as? String else {
            return
        }

        let arg = body["arg"]

        switch method {
        case "onCallerRingtoneStart":
            JuicyRingtoneManager.shared.startCallerRingtone()
        case "onCallerRingtoneStop":
            JuicyRingtoneManager.shared.stopCallerRingtone()
        case "onReceiverRingtoneStart":
            JuicyRingtoneManager.shared.startReceiverRingtone(customPath: arg as? String)
        case "onReceiverRingtoneStop":
            JuicyRingtoneManager.shared.stopReceiverRingtone()
        case "setCallLockScreenMode":
            let active = (arg as? Bool) ?? false
            UIApplication.shared.isIdleTimerDisabled = active
        case "setCustomRingtonePath":
            JuicySharedStore.shared.setCustomRingtonePath(arg as? String)
        case "requestPermissions":
            requestAppPermissions()
        case "requestMediaPermissions":
            requestMediaPermissionsIfNeeded()
        case "onPageReady":
            JuicySharedStore.shared.webView = bridge?.webView
            JuicySharedStore.shared.flushPendingChatNavigation()
            JuicySharedStore.shared.flushPendingReturnToCall()
        default:
            break
        }
    }
}

private final class WeakScriptMessageHandler: NSObject, WKScriptMessageHandler {
    private weak var delegate: WKScriptMessageHandler?

    init(delegate: WKScriptMessageHandler) {
        self.delegate = delegate
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        delegate?.userContentController(userContentController, didReceive: message)
    }
}
