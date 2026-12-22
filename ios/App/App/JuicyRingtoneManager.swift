import Foundation
import AVFoundation

/// Native ringtone playback equivalent to Android's caller.java and receiver.java.
/// Plays outgoing ringtone (caller.mp3) through the earpiece and incoming ringtone
/// (reciver.mp3 / receiver.mp3 or custom path) natively.
final class JuicyRingtoneManager {
    static let shared = JuicyRingtoneManager()

    private var callerPlayer: AVAudioPlayer?
    private var receiverPlayer: AVAudioPlayer?
    private var receiverTimeoutWorkItem: DispatchWorkItem?
    private var isCallerRoutingActive = false

    private init() {}

    // MARK: - Outgoing Caller Ringtone (Earpiece)

    func startCallerRingtone() {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            self.stopCallerRingtone()
            self.isCallerRoutingActive = true
            self.configureEarpieceSession()

            guard let url = self.findBundledAudio(names: ["caller"]) else {
                NSLog("[JuicyRingtone] caller.mp3 not found in app bundle")
                return
            }

            do {
                let player = try AVAudioPlayer(contentsOf: url)
                player.numberOfLoops = -1
                player.volume = 1.0
                player.prepareToPlay()
                player.play()
                self.callerPlayer = player

                // Re-enforce earpiece routing after 300ms (matches caller.java)
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { [weak self] in
                    if self?.isCallerRoutingActive == true {
                        self?.configureEarpieceSession()
                    }
                }
            } catch {
                NSLog("[JuicyRingtone] Failed to play caller.mp3: \(error.localizedDescription)")
            }
        }
    }

    func stopCallerRingtone() {
        isCallerRoutingActive = false
        callerPlayer?.stop()
        callerPlayer = nil
    }

    // MARK: - Incoming Receiver Ringtone

    func startReceiverRingtone(customPath: String? = nil) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            self.stopReceiverRingtone()

            let resolvedPath = customPath ?? JuicySharedStore.shared.getCustomRingtonePath()
            let url = self.resolveAudioURL(customPath: resolvedPath) ?? self.findBundledAudio(names: ["reciver", "receiver"])
            guard let audioURL = url else {
                NSLog("[JuicyRingtone] Incoming ringtone audio file not found")
                return
            }

            do {
                let session = AVAudioSession.sharedInstance()
                try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
                try session.setActive(true)

                let player = try AVAudioPlayer(contentsOf: audioURL)
                player.numberOfLoops = -1
                player.volume = 1.0
                player.prepareToPlay()
                player.play()
                self.receiverPlayer = player

                // 45-second safety timeout (matches receiver.java)
                let workItem = DispatchWorkItem { [weak self] in
                    self?.stopReceiverRingtone()
                }
                self.receiverTimeoutWorkItem = workItem
                DispatchQueue.main.asyncAfter(deadline: .now() + 45.0, execute: workItem)
            } catch {
                NSLog("[JuicyRingtone] Failed to play receiver ringtone: \(error.localizedDescription)")
            }
        }
    }

    func stopReceiverRingtone() {
        receiverTimeoutWorkItem?.cancel()
        receiverTimeoutWorkItem = nil
        receiverPlayer?.stop()
        receiverPlayer = nil
    }

    func stopAllRingtones() {
        stopCallerRingtone()
        stopReceiverRingtone()
    }

    // MARK: - Helpers

    private func configureEarpieceSession() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playAndRecord, mode: .voiceChat, options: [.allowBluetooth])
            try session.overrideOutputAudioPort(.none)
            try session.setActive(true)
        } catch {
            NSLog("[JuicyRingtone] Earpiece AVAudioSession config error: \(error.localizedDescription)")
        }
    }

    private func findBundledAudio(names: [String]) -> URL? {
        for name in names {
            if let url = Bundle.main.url(forResource: name, withExtension: "mp3") {
                return url
            }
            if let url = Bundle.main.url(forResource: name, withExtension: "mp3", subdirectory: "public/sounds") {
                return url
            }
            if let url = Bundle.main.url(forResource: name, withExtension: "wav") {
                return url
            }
        }
        return nil
    }

    private func resolveAudioURL(customPath: String?) -> URL? {
        guard let raw = customPath?.trimmingCharacters(in: .whitespacesAndNewlines),
              !raw.isEmpty, raw != "null" else {
            return nil
        }

        if raw.hasPrefix("file://"), let fileURL = URL(string: raw), FileManager.default.fileExists(atPath: fileURL.path) {
            return fileURL
        }
        if FileManager.default.fileExists(atPath: raw) {
            return URL(fileURLWithPath: raw)
        }

        let fileName = (raw as NSString).lastPathComponent
        let baseName = (fileName as NSString).deletingPathExtension
        let ext = (fileName as NSString).pathExtension.isEmpty ? "mp3" : (fileName as NSString).pathExtension
        return Bundle.main.url(forResource: baseName, withExtension: ext)
    }
}
