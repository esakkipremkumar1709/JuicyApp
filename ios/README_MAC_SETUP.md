# Juicy iOS Native Setup Guide (Mac / Xcode)

All Swift native files have been created under:
`ios/App/App/`

## 1. Where to place these files on your Mac

1. On your Mac, inside the project root (`Juicy/`), generate the Capacitor iOS project first (if not already generated):
   ```bash
   npm install @capacitor/ios
   npm run build
   npx cap add ios
   ```
   *(If `ios/App/App/` already exists from copying this folder, back up our `.swift` files first or copy them into the generated `ios/App/App/` folder afterwards.)*

2. Copy all Swift files into **`ios/App/App/`** (the same folder where `AppDelegate.swift` and `Info.plist` live):
   - `ios/App/App/AppDelegate.swift` *(replace generated one)*
   - `ios/App/App/JuicyViewController.swift`
   - `ios/App/App/AudioRoutePlugin.swift`
   - `ios/App/App/JuicySharedStore.swift`
   - `ios/App/App/JuicyRingtoneManager.swift`
   - `ios/App/App/JuicyCallKitManager.swift`
   - `ios/App/App/JuicyNotificationManager.swift`

3. Copy your audio ringtone files from Android `android/app/src/main/res/raw/` into **`ios/App/App/`**:
   - `caller.mp3`
   - `reciver.mp3`
   - `receiver.mp3`

4. Open Xcode:
   ```bash
   npx cap open ios
   ```
   In Xcode's left Project Navigator:
   - Right-click **`App / App`** group → **Add Files to "App"...**
   - Select the new `.swift` files and `.mp3` files (`caller.mp3`, `reciver.mp3`, `receiver.mp3`)
   - Make sure **"Copy items if needed"** is checked (if outside folder) and **"Add to targets: App"** is checked!
   - Verify in **App Target → Build Phases → Compile Sources** that all 7 `.swift` files are listed, and in **Copy Bundle Resources** that `caller.mp3`, `reciver.mp3`, `receiver.mp3` are listed.

---

## 2. Set Custom ViewController in `Main.storyboard`

1. Open `ios/App/App/Base.lproj/Main.storyboard` (or `Main.storyboard`).
2. Select the root **Bridge View Controller**.
3. Open the **Identity Inspector** (right panel, 4th icon).
4. Change **Class** from `CAPBridgeViewController` to **`JuicyViewController`**.
   *(This enables `AudioRoutePlugin`, `AudioRouteBridge`, `PermissionsBridge`, and ringtone interception.)*

---
## 3. Xcode Capabilities & `Info.plist`

1. Select **App Target → Signing & Capabilities → + Capability**:
   - **Push Notifications**
   - **Background Modes** → check:
     - `Audio, AirPlay, and Picture in Picture`
     - `Voice over IP`
     - `Remote notifications`
   - **App Groups** → add `group.com.juicychat.app`

2. Merge the keys from `ios/App/App/Info.plist.additions.xml` into `ios/App/App/Info.plist` (Camera, Mic, Photos, Contacts, `UIBackgroundModes`, and Google Auth `CFBundleURLTypes`).

---

## 4. Backend Requirement for Killed-App Incoming Calls (Important!)

- Android uses FCM data-only push in `MyFirebaseMessagingService.java` to wake a killed app.
- On iOS, regular FCM/APNs notifications will **not** wake a killed app to open a full-screen Call UI.
- `JuicyCallKitManager.swift` registers a **VoIP PushKit** token and sends it to `POST /api/user/<userId>/voip-token`.
- Your backend (`backend/`) must send an **APNs VoIP push** (using `apns-push-type: voip` and topic `<bundleId>.voip`, e.g. `com.juicychat.app.voip`) for incoming calls on iOS so CallKit rings on the lock screen even when the app is closed.
