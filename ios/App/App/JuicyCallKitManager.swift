import Foundation
import AVFoundation
import CallKit
import PushKit

/// Manages native iOS incoming/outgoing VoIP calls via CallKit + PushKit.
/// Replaces Android's MyFirebaseMessagingService (incoming calls),
/// CallForegroundService (background call alive), and CallActionReceiver (reject API).
final class JuicyCallKitManager: NSObject {
    static let shared = JuicyCallKitManager()

    private var provider: CXProvider?
    private let callController = CXCallController()
    private var pushRegistry: PKPushRegistry?

    private struct ActiveCallMetadata {
        let uuid: UUID
        let senderId: String
        let senderName: String
        let receiverId: String
        let callType: String
        let signal: String?
    }

    private var activeCall: ActiveCallMetadata?

    private override init() {
        super.init()
    }

    func configure() {
        let config = CXProviderConfiguration(localizedName: "Juicy")
        config.supportsVideo = true
        config.maximumCallsPerCallGroup = 1
        config.supportedHandleTypes = [.generic]
        config.includesCallsInRecents = true
        // Uses reciver.mp3 from app bundle if present (must be <= 30s CAF/WAV/AIFF or MP3 in bundle)
        if Bundle.main.url(forResource: "reciver", withExtension: "mp3") != nil {
            config.ringtoneSound = "reciver.mp3"
        }

        let cxProvider = CXProvider(configuration: config)
        cxProvider.setDelegate(self, queue: nil)
        self.provider = cxProvider

        // Register for VoIP PushKit notifications (required to wake killed/locked iOS app for calls)
        let registry = PKPushRegistry(queue: DispatchQueue.main)
        registry.delegate = self
        registry.desiredPushTypes = [.voIP]
        self.pushRegistry = registry
    }

    // MARK: - Report Incoming / Cancelled Call

    func reportIncomingCall(payload: [AnyHashable: Any], completion: (() -> Void)? = nil) {
        let senderId = (payload["senderId"] as? String) ?? ""
        let senderName = (payload["title"] as? String)
            ?? (payload["senderName"] as? String)
            ?? "Juicy Call"
        let receiverId = (payload["receiverId"] as? String)
            ?? JuicySharedStore.shared.prefs.string(forKey: "userId")
            ?? ""
        let callType = (payload["callType"] as? String) ?? "audio"
        let signal = payload["signal"] as? String
        let type = (payload["type"] as? String) ?? "incoming_call"

        if type == "cancel_call" || type == "call_cancelled" {
            cancelCall(senderId: senderId)
            completion?()
            return
        }

        // Respect locked/muted contacts (still must report or avoid VoIP push from server;
        // iOS 13+ requires reporting a call for every .voIP push received via PushKit).
        let uuid = UUID()
        let isVideo = callType.lowercased() == "video" || type == "video-call" || type == "video_call"

        let update = CXCallUpdate()
        update.remoteHandle = CXHandle(type: .generic, value: senderName)
        update.localizedCallerName = senderName
        update.hasVideo = isVideo
        update.supportsGrouping = false
        update.supportsUngrouping = false
        update.supportsHolding = false

        activeCall = ActiveCallMetadata(
            uuid: uuid,
            senderId: senderId,
            senderName: senderName,
            receiverId: receiverId,
            callType: isVideo ? "video" : "audio",
            signal: signal
        )

        provider?.reportNewIncomingCall(with: uuid, update: update) { error in
            if let error = error {
                NSLog("[JuicyCallKit] reportNewIncomingCall error: \(error.localizedDescription)")
                self.activeCall = nil
            } else {
                // Also store incoming call intent for JS in case user opens app directly
                var intentData: [String: Any] = [
                    "isCall": true,
                    "senderId": senderId,
                    "senderName": senderName,
                    "callType": isVideo ? "video" : "audio",
                    "action": "incoming"
                ]
                if let signal = signal {
                    intentData["signal"] = signal
                }
                JuicySharedStore.shared.setLastCallIntent(intentData)
            }
            completion?()
        }
    }

    func cancelCall(senderId: String?) {
        JuicyRingtoneManager.shared.stopAllRingtones()
        guard let current = activeCall else { return }
        if let senderId = senderId, !senderId.isEmpty, current.senderId != senderId {
            return
        }
        provider?.reportCall(with: current.uuid, endedAt: Date(), reason: .remoteEnded)
        activeCall = nil
    }

    func endActiveCallIfNeeded() {
        guard let current = activeCall else { return }
        let endAction = CXEndCallAction(call: current.uuid)
        let transaction = CXTransaction(action: endAction)
        callController.request(transaction) { error in
            if let error = error {
                NSLog("[JuicyCallKit] endActiveCallIfNeeded error: \(error.localizedDescription)")
                self.provider?.reportCall(with: current.uuid, endedAt: Date(), reason: .endedElsewhere)
            }
            self.activeCall = nil
        }
    }

    // MARK: - Backend Reject Call (mirrors CallActionReceiver.java)

    private func sendRejectToBackend(callerId: String, receiverId: String) {
        guard !callerId.isEmpty, !receiverId.isEmpty else { return }
        let baseURL = JuicySharedStore.shared.resolvedBackendURL()
        guard let url = URL(string: "\(baseURL)/api/notifications/reject-call") else { return }

        var request = URLRequest(url: url, timeoutInterval: 10)
        request.httpMethod = "POST"
        request.setValue("application/json; charset=utf-8", forHTTPHeaderField: "Content-Type")
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        if let token = JuicySharedStore.shared.prefs.string(forKey: "token"), !token.isEmpty {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }

        let body: [String: String] = [
            "callerId": callerId,
            "receiverId": receiverId
        ]
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)

        URLSession.shared.dataTask(with: request) { _, response, error in
            if let error = error {
                NSLog("[JuicyCallKit] Reject API error: \(error.localizedDescription)")
            } else if let http = response as? HTTPURLResponse {
                NSLog("[JuicyCallKit] Reject API status: \(http.statusCode)")
            }
        }.resume()
    }

    private func sendVoipTokenToBackend(_ token: String) {
        let prefs = JuicySharedStore.shared.prefs
        prefs.set(token, forKey: "voipToken")
        guard let userId = prefs.string(forKey: "userId"), !userId.isEmpty,
              let authToken = prefs.string(forKey: "token"), !authToken.isEmpty else {
            return
        }

        let baseURL = JuicySharedStore.shared.resolvedBackendURL()
        guard let url = URL(string: "\(baseURL)/api/user/\(userId)/voip-token") else { return }

        var request = URLRequest(url: url, timeoutInterval: 10)
        request.httpMethod = "POST"
        request.setValue("application/json; charset=utf-8", forHTTPHeaderField: "Content-Type")
        request.setValue("Bearer \(authToken)", forHTTPHeaderField: "Authorization")
        request.httpBody = try? JSONSerialization.data(withJSONObject: [
            "voipToken": token,
            "platform": "ios"
        ])

        URLSession.shared.dataTask(with: request) { _, response, _ in
            if let http = response as? HTTPURLResponse {
                NSLog("[JuicyCallKit] VoIP token sync status: \(http.statusCode)")
            }
        }.resume()
    }
}

// MARK: - CXProviderDelegate

extension JuicyCallKitManager: CXProviderDelegate {
    func providerDidReset(_ provider: CXProvider) {
        JuicyRingtoneManager.shared.stopAllRingtones()
        activeCall = nil
    }

    func provider(_ provider: CXProvider, perform action: CXAnswerCallAction) {
        JuicyRingtoneManager.shared.stopAllRingtones()

        // Configure audio session for WebRTC call before fulfilling
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playAndRecord, mode: .voiceChat, options: [.allowBluetooth, .allowBluetoothA2DP])

        if let call = activeCall {
            var intentData: [String: Any] = [
                "isCall": true,
                "senderId": call.senderId,
                "senderName": call.senderName,
                "callType": call.callType,
                "action": "accept"
            ]
            if let signal = call.signal {
                intentData["signal"] = signal
            }
            JuicySharedStore.shared.setLastCallIntent(intentData)
        }
        action.fulfill()
    }

    func provider(_ provider: CXProvider, perform action: CXEndCallAction) {
        JuicyRingtoneManager.shared.stopAllRingtones()
        if let call = activeCall, call.uuid == action.callUUID {
            sendRejectToBackend(callerId: call.senderId, receiverId: call.receiverId)
            activeCall = nil
        }
        action.fulfill()
    }

    func provider(_ provider: CXProvider, didActivate audioSession: AVAudioSession) {
        NSLog("[JuicyCallKit] AVAudioSession activated by CallKit")
    }

    func provider(_ provider: CXProvider, didDeactivate audioSession: AVAudioSession) {
        NSLog("[JuicyCallKit] AVAudioSession deactivated by CallKit")
    }
}

// MARK: - PKPushRegistryDelegate (VoIP Push)

extension JuicyCallKitManager: PKPushRegistryDelegate {
    func pushRegistry(_ registry: PKPushRegistry, didUpdate pushCredentials: PKPushCredentials, for type: PKPushType) {
        guard type == .voIP else { return }
        let token = pushCredentials.token.map { String(format: "%02x", $0) }.joined()
        NSLog("[JuicyCallKit] VoIP Push Token: \(token)")
        sendVoipTokenToBackend(token)
    }

    func pushRegistry(_ registry: PKPushRegistry, didInvalidatePushTokenFor type: PKPushType) {
        NSLog("[JuicyCallKit] VoIP push token invalidated")
    }

    func pushRegistry(
        _ registry: PKPushRegistry,
        didReceiveIncomingPushWith payload: PKPushPayload,
        for type: PKPushType,
        completion: @escaping () -> Void
    ) {
        guard type == .voIP else {
            completion()
            return
        }
        reportIncomingCall(payload: payload.dictionaryPayload, completion: completion)
    }
}
