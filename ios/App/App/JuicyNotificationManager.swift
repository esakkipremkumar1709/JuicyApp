import Foundation
import UIKit
import UserNotifications

/// Handles local/remote message notifications, WhatsApp-style inline replies,
/// Mark as Read, Mute, and tap-to-open-chat routing.
/// Mirrors Android's MyFirebaseMessagingService.java, NotificationReplyReceiver.java,
/// and NotificationActionReceiver.java.
final class JuicyNotificationManager: NSObject {
    static let shared = JuicyNotificationManager()

    static let messageCategoryId = "JUICY_MESSAGE_CATEGORY"
    static let actionReply = "com.juicychat.app.ACTION_REPLY"
    static let actionMarkRead = "com.juicychat.app.ACTION_MARK_READ"
    static let actionMute = "com.juicychat.app.ACTION_MUTE"

    private override init() {
        super.init()
    }

    func configure() {
        let center = UNUserNotificationCenter.current()
        center.delegate = self

        let replyAction = UNTextInputNotificationAction(
            identifier: Self.actionReply,
            title: "Reply",
            options: [],
            textInputButtonTitle: "Send",
            textInputPlaceholder: "Type a message..."
        )
        let markReadAction = UNNotificationAction(
            identifier: Self.actionMarkRead,
            title: "Mark as read",
            options: []
        )
        let muteAction = UNNotificationAction(
            identifier: Self.actionMute,
            title: "Mute",
            options: [.destructive]
        )

        let category = UNNotificationCategory(
            identifier: Self.messageCategoryId,
            actions: [replyAction, markReadAction, muteAction],
            intentIdentifiers: [],
            options: [.customDismissAction]
        )
        center.setNotificationCategories([category])
    }

    // MARK: - Remote Data Payload Handling (from AppDelegate)

    func handleRemoteNotificationPayload(_ userInfo: [AnyHashable: Any], completion: @escaping (UIBackgroundFetchResult) -> Void) {
        let type = (userInfo["type"] as? String) ?? "message"
        let senderId = userInfo["senderId"] as? String

        if type == "cancel_call" || type == "call_cancelled" {
            JuicyCallKitManager.shared.cancelCall(senderId: senderId)
            UNUserNotificationCenter.current().removeAllDeliveredNotifications()
            completion(.newData)
            return
        }

        if JuicySharedStore.shared.isContactLocked(senderId) || JuicySharedStore.shared.isContactMuted(senderId) {
            UNUserNotificationCenter.current().removeAllDeliveredNotifications()
            completion(.noData)
            return
        }

        let isCall = ["incoming_call", "call", "incoming-call", "video-call", "audio-call", "video_call", "audio_call"].contains(type)
        if isCall {
            JuicyCallKitManager.shared.reportIncomingCall(payload: userInfo) {
                completion(.newData)
            }
            return
        }

        completion(.newData)
    }

    // MARK: - Backend Actions (mirrors NotificationReplyReceiver & NotificationActionReceiver)

    private func sendInlineReply(replyText: String, senderId: String, receiverId: String?, conversationId: String?) {
        let store = JuicySharedStore.shared
        let myUserId = store.prefs.string(forKey: "userId") ?? receiverId
        guard let myUserId = myUserId, !myUserId.isEmpty else {
            NSLog("[JuicyNotif] Cannot send reply: missing userId")
            return
        }

        let baseURL = store.resolvedBackendURL()
        let authToken = store.prefs.string(forKey: "token")

        let primaryPayload: [String: Any] = [
            "senderId": myUserId,
            "receiverId": senderId,
            "text": replyText,
            "conversationId": conversationId ?? ""
        ]

        postJSON(urlString: "\(baseURL)/api/messages/send-from-notification", body: primaryPayload, authToken: authToken) { status in
            if status == 404 {
                let fallbackPayload: [String: Any] = [
                    "senderId": myUserId,
                    "receiverId": senderId,
                    "messageText": replyText
                ]
                self.postJSON(urlString: "\(baseURL)/api/notifications/send-message", body: fallbackPayload, authToken: authToken) { fallbackStatus in
                    NSLog("[JuicyNotif] Fallback reply status: \(fallbackStatus)")
                }
            } else {
                NSLog("[JuicyNotif] Inline reply status: \(status)")
            }
        }
    }

    private func sendMarkAsRead(senderId: String, receiverId: String?) {
        let store = JuicySharedStore.shared
        let myUserId = store.prefs.string(forKey: "userId") ?? receiverId
        guard let myUserId = myUserId, !myUserId.isEmpty else { return }

        let baseURL = store.resolvedBackendURL()
        let authToken = store.prefs.string(forKey: "token")
        let payload: [String: Any] = [
            "userId": myUserId,
            "chatWithId": senderId
        ]
        postJSON(urlString: "\(baseURL)/api/messages/mark-read", body: payload, authToken: authToken) { status in
            NSLog("[JuicyNotif] Mark-read status: \(status)")
        }
    }

    private func postJSON(urlString: String, body: [String: Any], authToken: String?, completion: @escaping (Int) -> Void) {
        guard let url = URL(string: urlString) else {
            completion(-1)
            return
        }
        var request = URLRequest(url: url, timeoutInterval: 10)
        request.httpMethod = "POST"
        request.setValue("application/json; charset=utf-8", forHTTPHeaderField: "Content-Type")
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        if let token = authToken, !token.isEmpty {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)

        URLSession.shared.dataTask(with: request) { _, response, error in
            if let error = error {
                NSLog("[JuicyNotif] HTTP error (\(urlString)): \(error.localizedDescription)")
                completion(-1)
                return
            }
            let status = (response as? HTTPURLResponse)?.statusCode ?? -1
            completion(status)
        }.resume()
    }
}

// MARK: - UNUserNotificationCenterDelegate

extension JuicyNotificationManager: UNUserNotificationCenterDelegate {
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        let userInfo = notification.request.content.userInfo
        let type = (userInfo["type"] as? String) ?? "message"
        let senderId = userInfo["senderId"] as? String

        if JuicySharedStore.shared.isContactLocked(senderId) || JuicySharedStore.shared.isContactMuted(senderId) {
            completionHandler([])
            return
        }

        if type == "cancel_call" || type == "call_cancelled" {
            JuicyCallKitManager.shared.cancelCall(senderId: senderId)
            completionHandler([])
            return
        }

        // Suppress message banners while app is active in foreground (mirrors MainActivity.isAppVisible)
        let isCall = ["incoming_call", "call", "incoming-call", "video-call", "audio-call", "video_call", "audio_call"].contains(type)
        if !isCall && UIApplication.shared.applicationState == .active {
            completionHandler([])
            return
        }

        if #available(iOS 14.0, *) {
            completionHandler([.banner, .list, .sound, .badge])
        } else {
            completionHandler([.alert, .sound, .badge])
        }
    }

    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void
    ) {
        let userInfo = response.notification.request.content.userInfo
        let senderId = userInfo["senderId"] as? String
        let senderName = (userInfo["senderName"] as? String) ?? (userInfo["title"] as? String) ?? ""
        let receiverId = userInfo["receiverId"] as? String
        let conversationId = userInfo["conversationId"] as? String

        switch response.actionIdentifier {
        case Self.actionReply:
            if let textResponse = response as? UNTextInputNotificationResponse {
                let replyText = textResponse.userText.trimmingCharacters(in: .whitespacesAndNewlines)
                if !replyText.isEmpty, let senderId = senderId, !senderId.isEmpty {
                    sendInlineReply(replyText: replyText, senderId: senderId, receiverId: receiverId, conversationId: conversationId)
                }
            }
            center.removeDeliveredNotifications(withIdentifiers: [response.notification.request.identifier])

        case Self.actionMarkRead:
            if let senderId = senderId, !senderId.isEmpty {
                sendMarkAsRead(senderId: senderId, receiverId: receiverId)
            }
            center.removeDeliveredNotifications(withIdentifiers: [response.notification.request.identifier])

        case Self.actionMute:
            if let senderId = senderId, !senderId.isEmpty {
                JuicySharedStore.shared.addMutedContact(senderId)
            }
            center.removeDeliveredNotifications(withIdentifiers: [response.notification.request.identifier])

        case UNNotificationDefaultActionIdentifier:
            if (userInfo["returnToCall"] as? Bool) == true {
                JuicySharedStore.shared.triggerReturnToCall()
            } else if let senderId = senderId, !senderId.isEmpty {
                JuicySharedStore.shared.setPendingChatNavigation(senderId: senderId, senderName: senderName)
            }

        default:
            break
        }

        // Forward to Capacitor PushNotifications plugin listener as well
        NotificationCenter.default.post(name: NSNotification.Name("capacitorDidReceiveNotificationResponse"), object: response)
        completionHandler()
    }
}
