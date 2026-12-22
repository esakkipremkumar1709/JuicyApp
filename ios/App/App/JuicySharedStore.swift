import Foundation
import WebKit

/// Shared native storage and WebView event bridge across AppDelegate,
/// JuicyViewController, AudioRoutePlugin, JuicyCallKitManager, and JuicyNotificationManager.
final class JuicySharedStore {
    static let shared = JuicySharedStore()

    static let appGroupId = "group.com.juicychat.app"
    static let defaultBackendURL = "https://juicyapp.in"

    private let lock = NSLock()
    private var lastCallIntent: [String: Any]?
    private var pendingChatNavigation: (senderId: String, senderName: String)?
    private var pendingReturnToCall = false

    weak var webView: WKWebView?

    private init() {}

    /// Uses App Group defaults when configured in Xcode, falling back to `.standard`.
    var prefs: UserDefaults {
        return UserDefaults(suiteName: Self.appGroupId) ?? UserDefaults.standard
    }

    // MARK: - Session & Config

    func saveSession(userId: String, token: String, username: String, profileImage: String, backendUrl: String?) {
        let store = prefs
        store.set(userId, forKey: "userId")
        store.set(token, forKey: "token")
        store.set(username, forKey: "username")
        store.set(profileImage, forKey: "profileImage")
        if let url = backendUrl, !url.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            store.set(url.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "backendUrl")
        }
        store.synchronize()
    }

    func getSession() -> [String: Any] {
        let store = prefs
        var result: [String: Any] = [
            "username": store.string(forKey: "username") ?? "",
            "profileImage": store.string(forKey: "profileImage") ?? ""
        ]
        if let userId = store.string(forKey: "userId") {
            result["userId"] = userId
        }
        if let token = store.string(forKey: "token") {
            result["token"] = token
        }
        return result
    }

    func clearSession() {
        let store = prefs
        store.removeObject(forKey: "userId")
        store.removeObject(forKey: "token")
        store.removeObject(forKey: "username")
        store.removeObject(forKey: "profileImage")
        store.synchronize()
    }

    func resolvedBackendURL() -> String {
        let saved = prefs.string(forKey: "backendUrl")
        if let saved = saved, saved.contains("onrender.com") {
            prefs.set(Self.defaultBackendURL, forKey: "backendUrl")
            return Self.defaultBackendURL
        }
        if let saved = saved, !saved.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            return saved
        }
        return Self.defaultBackendURL
    }

    // MARK: - Locked / Muted Contacts & Ringtone

    func setLockedContacts(_ contacts: [String]) {
        prefs.set(Array(Set(contacts)), forKey: "lockedContacts")
        prefs.synchronize()
    }

    func isContactLocked(_ senderId: String?) -> Bool {
        guard let senderId = senderId, !senderId.isEmpty else { return false }
        let locked = prefs.stringArray(forKey: "lockedContacts") ?? []
        return locked.contains(senderId)
    }

    func addMutedContact(_ senderId: String) {
        var muted = Set(prefs.stringArray(forKey: "mutedContacts") ?? [])
        muted.insert(senderId)
        prefs.set(Array(muted), forKey: "mutedContacts")
        prefs.synchronize()
    }

    func isContactMuted(_ senderId: String?) -> Bool {
        guard let senderId = senderId, !senderId.isEmpty else { return false }
        let muted = prefs.stringArray(forKey: "mutedContacts") ?? []
        return muted.contains(senderId)
    }

    func setCustomRingtonePath(_ path: String?) {
        let trimmed = path?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        if trimmed.isEmpty || trimmed == "null" {
            prefs.removeObject(forKey: "customRingtonePath")
        } else {
            prefs.set(trimmed, forKey: "customRingtonePath")
        }
        prefs.synchronize()
    }

    func getCustomRingtonePath() -> String? {
        return prefs.string(forKey: "customRingtonePath")
    }

    // MARK: - Launch Intent & WebView Events

    func setLastCallIntent(_ intent: [String: Any]) {
        lock.lock()
        lastCallIntent = intent
        lock.unlock()
        dispatchJSEvent("window.dispatchEvent(new CustomEvent('juicyCallIntent'))")
    }

    func consumeLastCallIntent() -> [String: Any]? {
        lock.lock()
        let temp = lastCallIntent
        lastCallIntent = nil
        lock.unlock()
        return temp
    }

    func setPendingChatNavigation(senderId: String, senderName: String) {
        lock.lock()
        pendingChatNavigation = (senderId, senderName)
        lock.unlock()

        // If WebView is already loaded (warm-boot), dispatch immediately.
        if webView != nil {
            flushPendingChatNavigation()
        }
    }

    func flushPendingChatNavigation() {
        lock.lock()
        let pending = pendingChatNavigation
        pendingChatNavigation = nil
        lock.unlock()

        guard let pending = pending else { return }
        let escapedId = escapeJSString(pending.senderId)
        let escapedName = escapeJSString(pending.senderName)
        let js = """
        (function() {
          try {
            var payload = JSON.stringify({ senderId: "\(escapedId)", senderName: "\(escapedName)" });
            localStorage.setItem('pendingNotification', payload);
            window.dispatchEvent(new CustomEvent('openChatNotification', { detail: { senderId: "\(escapedId)", senderName: "\(escapedName)" } }));
          } catch(e) { console.error('[JuicyiOS] pendingNotification error:', e); }
        })();
        """
        dispatchJSEvent(js)
    }

    func triggerReturnToCall() {
        lock.lock()
        pendingReturnToCall = true
        lock.unlock()
        flushPendingReturnToCall()
    }

    func flushPendingReturnToCall() {
        lock.lock()
        let shouldDispatch = pendingReturnToCall
        if webView != nil {
            pendingReturnToCall = false
        }
        lock.unlock()

        if shouldDispatch {
            dispatchJSEvent("window.dispatchEvent(new CustomEvent('juicyReturnToCall'))")
        }
    }

    func dispatchJSEvent(_ js: String) {
        DispatchQueue.main.async { [weak self] in
            guard let webView = self?.webView else { return }
            webView.evaluateJavaScript(js, completionHandler: nil)
        }
    }

    private func escapeJSString(_ value: String) -> String {
        return value
            .replacingOccurrences(of: "\\", with: "\\\\")
            .replacingOccurrences(of: "\"", with: "\\\"")
            .replacingOccurrences(of: "\n", with: "\\n")
            .replacingOccurrences(of: "\r", with: "\\r")
    }
}
