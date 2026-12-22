import Foundation
import Capacitor
import AVFoundation
import Photos
import UIKit
import UserNotifications

/// Swift Capacitor plugin implementing the exact JS contract of Android's AudioRoutePlugin.java.
@objc(AudioRoutePlugin)
public class AudioRoutePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AudioRoutePlugin"
    public let jsName = "AudioRoute"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setSpeakerphoneOn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "resetAudioMode", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "acquireProximityLock", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "releaseProximityLock", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getSpeakerphoneStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getCallLaunchIntent", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "dismissNotification", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setCallLockScreenMode", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveFileToDownloads", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveImageToGallery", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "shareImage", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setLockedContacts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "startForegroundService", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "enableBackgroundMode", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "disableBackgroundMode", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestIgnoreBatteryOptimizations", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "isIgnoringBatteryOptimizations", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopForegroundService", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setCustomRingtone", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clearSession", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "enterPipMode", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "moveToBackground", returnType: CAPPluginReturnPromise)
    ]

    // MARK: - Audio Routing

    @objc func setSpeakerphoneOn(_ call: CAPPluginCall) {
        let playOnSpeaker = call.getBool("playOnSpeaker") ?? true

        applyAudioRouting(playOnSpeaker: playOnSpeaker)

        // Delayed re-enforcement (matches Android WebRTC override intervals)
        for delay in [0.3, 0.8, 1.2] {
            DispatchQueue.main.asyncAfter(deadline: .now() + delay) { [weak self] in
                self?.applyAudioRouting(playOnSpeaker: playOnSpeaker)
            }
        }

        call.resolve([
            "success": true,
            "mode": playOnSpeaker ? "speaker" : "earpiece"
        ])
    }

    private func applyAudioRouting(playOnSpeaker: Bool) {
        do {
            let session = AVAudioSession.sharedInstance()
            var options: AVAudioSession.CategoryOptions = [.allowBluetooth, .allowBluetoothA2DP]
            if playOnSpeaker {
                options.insert(.defaultToSpeaker)
            }
            try session.setCategory(.playAndRecord, mode: .voiceChat, options: options)
            try session.setActive(true)
            try session.overrideOutputAudioPort(playOnSpeaker ? .speaker : .none)
        } catch {
            NSLog("[AudioRouteiOS] Failed to apply audio routing: \(error.localizedDescription)")
        }
    }

    @objc func resetAudioMode(_ call: CAPPluginCall) {
        JuicyRingtoneManager.shared.stopAllRingtones()
        setProximityMonitoring(enabled: false)
        setIdleTimerDisabled(false)
        JuicyCallKitManager.shared.endActiveCallIfNeeded()

        do {
            let session = AVAudioSession.sharedInstance()
            try session.overrideOutputAudioPort(.none)
            try session.setCategory(.ambient, mode: .default, options: [])
            try session.setActive(false, options: .notifyOthersOnDeactivation)
        } catch {
            NSLog("[AudioRouteiOS] Audio session reset warning: \(error.localizedDescription)")
        }

        UNUserNotificationCenter.current().removeAllDeliveredNotifications()
        call.resolve(["success": true])
    }

    @objc func getSpeakerphoneStatus(_ call: CAPPluginCall) {
        let session = AVAudioSession.sharedInstance()
        let isSpeakerOn = session.currentRoute.outputs.contains { $0.portType == .builtInSpeaker }
        call.resolve([
            "isSpeakerphoneOn": isSpeakerOn,
            "mode": session.mode.rawValue
        ])
    }

    // MARK: - Proximity Sensor

    @objc func acquireProximityLock(_ call: CAPPluginCall) {
        setProximityMonitoring(enabled: true)
        DispatchQueue.main.async {
            call.resolve([
                "success": true,
                "active": UIDevice.current.isProximityMonitoringEnabled
            ])
        }
    }

    @objc func releaseProximityLock(_ call: CAPPluginCall) {
        setProximityMonitoring(enabled: false)
        call.resolve(["success": true])
    }

    private func setProximityMonitoring(enabled: Bool) {
        DispatchQueue.main.async {
            UIDevice.current.isProximityMonitoringEnabled = enabled
        }
    }

    private func setIdleTimerDisabled(_ disabled: Bool) {
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = disabled
        }
    }

    // MARK: - Call Intent & Notifications

    @objc func getCallLaunchIntent(_ call: CAPPluginCall) {
        if let intent = JuicySharedStore.shared.consumeLastCallIntent() {
            call.resolve(intent)
        } else {
            call.resolve(["isCall": false])
        }
    }

    @objc func dismissNotification(_ call: CAPPluginCall) {
        JuicyRingtoneManager.shared.stopAllRingtones()
        let idStr = call.getString("id")
        let center = UNUserNotificationCenter.current()
        if let idStr = idStr, !idStr.isEmpty {
            center.removeDeliveredNotifications(withIdentifiers: [idStr])
        } else {
            center.removeAllDeliveredNotifications()
        }
        JuicyCallKitManager.shared.endActiveCallIfNeeded()
        call.resolve(["success": true])
    }

    @objc func setCallLockScreenMode(_ call: CAPPluginCall) {
        let active = call.getBool("active") ?? false
        // iOS shows incoming calls on the lock screen via CallKit; keep screen awake during active calls.
        setIdleTimerDisabled(active)
        call.resolve(["success": true])
    }

    // MARK: - File & Image Saving

    @objc func saveFileToDownloads(_ call: CAPPluginCall) {
        saveFileInternal(call, forceGallery: false)
    }

    @objc func saveImageToGallery(_ call: CAPPluginCall) {
        saveFileInternal(call, forceGallery: true)
    }

    private func saveFileInternal(_ call: CAPPluginCall, forceGallery: Bool) {
        let base64Data = call.getString("base64Data")
        let urlStr = call.getString("url")
        var fileName = call.getString("fileName") ?? ""
        var mimeType = call.getString("mimeType") ?? ""

        if fileName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            let ext = mimeType.contains("png") ? ".png" : ".jpg"
            fileName = "photo-\(Int(Date().timeIntervalSince1970 * 1000))\(ext)"
        }

        if mimeType.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            let lower = fileName.lowercased()
            if lower.hasSuffix(".png") { mimeType = "image/png" }
            else if lower.hasSuffix(".jpg") || lower.hasSuffix(".jpeg") { mimeType = "image/jpeg" }
            else if lower.hasSuffix(".webp") { mimeType = "image/webp" }
            else { mimeType = "application/octet-stream" }
        }

        let isImage = forceGallery || mimeType.hasPrefix("image/")

        loadBytes(base64Data: base64Data, urlStr: urlStr) { [weak self] data in
            guard let self = self, let data = data, !data.isEmpty else {
                call.reject("No valid base64Data or url provided")
                return
            }

            if isImage, let image = UIImage(data: data) {
                self.saveImageToPhotos(image: image, fileName: fileName, call: call)
            } else {
                self.saveDataToDocuments(data: data, fileName: fileName, call: call)
            }
        }
    }

    private func loadBytes(base64Data: String?, urlStr: String?, completion: @escaping (Data?) -> Void) {
        if let b64 = base64Data?.trimmingCharacters(in: .whitespacesAndNewlines), !b64.isEmpty {
            completion(decodeBase64(b64))
            return
        }

        guard let rawUrl = urlStr?.trimmingCharacters(in: .whitespacesAndNewlines), !rawUrl.isEmpty else {
            completion(nil)
            return
        }

        if rawUrl.hasPrefix("data:") {
            completion(decodeBase64(rawUrl))
            return
        }

        guard let url = URL(string: rawUrl) else {
            completion(nil)
            return
        }

        let task = URLSession.shared.dataTask(with: url) { data, _, _ in
            completion(data)
        }
        task.resume()
    }

    private func decodeBase64(_ input: String) -> Data? {
        let cleaned: String
        if let range = input.range(of: ";base64,") {
            cleaned = String(input[range.upperBound...])
        } else {
            cleaned = input
        }
        return Data(base64Encoded: cleaned, options: .ignoreUnknownCharacters)
    }

    private func saveImageToPhotos(image: UIImage, fileName: String, call: CAPPluginCall) {
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else {
                call.reject("Photos permission denied")
                return
            }

            var localId: String?
            PHPhotoLibrary.shared().performChanges({
                let request = PHAssetChangeRequest.creationRequestForAsset(from: image)
                localId = request.placeholderForCreatedAsset?.localIdentifier
            }) { success, error in
                if success {
                    self.postDownloadNotification(fileName: fileName)
                    call.resolve([
                        "success": true,
                        "uri": localId ?? ""
                    ])
                } else {
                    call.reject(error?.localizedDescription ?? "Failed to save image to Photos")
                }
            }
        }
    }

    private func saveDataToDocuments(data: Data, fileName: String, call: CAPPluginCall) {
        do {
            let docsDir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            let downloadsDir = docsDir.appendingPathComponent("Downloads", isDirectory: true)
            try FileManager.default.createDirectory(at: downloadsDir, withIntermediateDirectories: true)
            let fileURL = downloadsDir.appendingPathComponent(fileName)
            try data.write(to: fileURL, options: .atomic)
            postDownloadNotification(fileName: fileName)
            call.resolve([
                "success": true,
                "uri": fileURL.absoluteString
            ])
        } catch {
            call.reject(error.localizedDescription)
        }
    }

    private func postDownloadNotification(fileName: String) {
        let content = UNMutableNotificationContent()
        content.title = "Download Complete"
        content.body = fileName
        content.sound = .default
        let request = UNNotificationRequest(
            identifier: "download-\(Int(Date().timeIntervalSince1970 * 1000))",
            content: content,
            trigger: nil
        )
        UNUserNotificationCenter.current().add(request, withCompletionHandler: nil)
    }

    // MARK: - Share Image

    @objc func shareImage(_ call: CAPPluginCall) {
        guard let base64Data = call.getString("base64Data"),
              let fileName = call.getString("fileName"),
              let data = decodeBase64(base64Data) else {
            call.reject("base64Data and fileName are required")
            return
        }

        let text = call.getString("text")?.trimmingCharacters(in: .whitespacesAndNewlines)
        let shareText = (text?.isEmpty == false)
            ? text!
            : "Connect with me on Juicy! Scan my QR code to start a conversation."

        let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent(fileName)
        do {
            try data.write(to: tempURL, options: .atomic)
        } catch {
            call.reject(error.localizedDescription)
            return
        }

        let itemToShare: Any = UIImage(data: data) ?? tempURL

        DispatchQueue.main.async { [weak self] in
            guard let vc = self?.bridge?.viewController else {
                call.reject("ViewController unavailable")
                return
            }

            let activityVC = UIActivityViewController(activityItems: [itemToShare, shareText], applicationActivities: nil)
            if let popover = activityVC.popoverPresentationController {
                popover.sourceView = vc.view
                popover.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.midY, width: 0, height: 0)
                popover.permittedArrowDirections = []
            }
            vc.present(activityVC, animated: true) {
                call.resolve(["success": true])
            }
        }
    }

    // MARK: - Contacts, Session & Ringtone Prefs

    @objc func setLockedContacts(_ call: CAPPluginCall) {
        guard let rawContacts = call.getArray("contacts") else {
            call.reject("contacts array is required")
            return
        }
        let contacts = rawContacts.compactMap { $0 as? String }
        JuicySharedStore.shared.setLockedContacts(contacts)
        call.resolve(["success": true])
    }

    @objc func saveSession(_ call: CAPPluginCall) {
        guard let userId = call.getString("userId"),
              let token = call.getString("token") else {
            call.reject("userId and token are required")
            return
        }

        let username = call.getString("username") ?? ""
        let profileImage = call.getString("profileImage") ?? ""
        let backendUrl = call.getString("backendUrl")

        JuicySharedStore.shared.saveSession(
            userId: userId,
            token: token,
            username: username,
            profileImage: profileImage,
            backendUrl: backendUrl
        )
        call.resolve(["success": true])
    }

    @objc func getSession(_ call: CAPPluginCall) {
        call.resolve(JuicySharedStore.shared.getSession())
    }

    @objc func clearSession(_ call: CAPPluginCall) {
        JuicyRingtoneManager.shared.stopAllRingtones()
        JuicyCallKitManager.shared.endActiveCallIfNeeded()
        JuicySharedStore.shared.clearSession()
        call.resolve(["success": true])
    }

    @objc func setCustomRingtone(_ call: CAPPluginCall) {
        JuicySharedStore.shared.setCustomRingtonePath(call.getString("path"))
        call.resolve(["success": true])
    }

    // MARK: - Background Call Lifecycle & Android-Compatible Stubs

    @objc func startForegroundService(_ call: CAPPluginCall) {
        JuicyRingtoneManager.shared.stopCallerRingtone()
        UNUserNotificationCenter.current().removeAllDeliveredNotifications()

        // Ensure AVAudioSession stays active in background for WebRTC calls
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playAndRecord, mode: .voiceChat, options: [.allowBluetooth, .allowBluetoothA2DP])
            try session.setActive(true)
        } catch {
            NSLog("[AudioRouteiOS] Failed to activate call audio session: \(error.localizedDescription)")
        }
        call.resolve(["success": true])
    }

    @objc func stopForegroundService(_ call: CAPPluginCall) {
        JuicyRingtoneManager.shared.stopAllRingtones()
        UNUserNotificationCenter.current().removeAllDeliveredNotifications()
        JuicyCallKitManager.shared.endActiveCallIfNeeded()
        call.resolve(["success": true])
    }

    @objc func enableBackgroundMode(_ call: CAPPluginCall) {
        call.resolve(["success": true])
    }

    @objc func disableBackgroundMode(_ call: CAPPluginCall) {
        stopForegroundService(call)
    }

    @objc func requestIgnoreBatteryOptimizations(_ call: CAPPluginCall) {
        call.resolve(["isIgnoring": true, "success": true])
    }

    @objc func isIgnoringBatteryOptimizations(_ call: CAPPluginCall) {
        call.resolve(["isIgnoring": true])
    }

    @objc func enterPipMode(_ call: CAPPluginCall) {
        JuicyRingtoneManager.shared.stopCallerRingtone()
        // iOS does not allow shrinking an entire WKWebView into system PiP.
        // HTML5 <video> elements inside WKWebView support PiP when allowsPictureInPictureMediaPlayback = true.
        call.resolve(["success": false])
    }

    @objc func moveToBackground(_ call: CAPPluginCall) {
        // iOS apps cannot programmatically minimize themselves to Home; WebRTC stays alive via Background Modes.
        call.resolve(["success": true])
    }
}
