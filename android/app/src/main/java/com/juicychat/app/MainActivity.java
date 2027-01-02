package com.juicychat.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.view.KeyEvent;
import android.media.AudioAttributes;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.graphics.Rect;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.app.KeyguardManager;
import android.app.PictureInPictureParams;
import android.util.Rational;
import android.view.WindowManager;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import android.Manifest;
import android.content.pm.PackageManager;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import com.getcapacitor.JSObject;
import com.codetrixstudio.capacitor.GoogleAuth.GoogleAuth;
public class MainActivity extends BridgeActivity {
    
    public static boolean isAppVisible = false;
    private static JSObject lastCallIntent = null;
    // Pending message notification data (from notification tap cold-boot)
    private static String pendingChatSenderId = null;
    private static String pendingChatSenderName = null;

    private static java.lang.ref.WeakReference<MainActivity> currentActivityRef = null;
    private View.OnLayoutChangeListener gameGestureLayoutListener = null;
    private boolean gameGestureExclusionEnabled = false;

    // ── Active Call Hardware Volume Control ──────────────────────────────────
    public static volatile boolean isCallVolumeControlActive = false;
    private static volatile int lastEmittedCallVolume = -1;
    private BroadcastReceiver callVolumeReceiver = null;

    public static void setLastEmittedCallVolume(int volume) {
        lastEmittedCallVolume = volume;
    }

    public static void setCallVolumeControlActive(boolean active) {
        isCallVolumeControlActive = active;
        if (!active) {
            lastEmittedCallVolume = -1;
        }
        if (currentActivityRef != null && currentActivityRef.get() != null) {
            MainActivity activity = currentActivityRef.get();
            activity.runOnUiThread(() -> {
                try {
                    activity.setVolumeControlStream(
                        active ? AudioManager.STREAM_VOICE_CALL : AudioManager.USE_DEFAULT_STREAM_TYPE
                    );
                    android.util.Log.d("MainActivity", "[CallVolume] Control stream active=" + active);
                } catch (Exception e) {
                    android.util.Log.e("MainActivity", "[CallVolume] Error setting volume stream: " + e.getMessage());
                }
            });
        }
    }

    public static JSObject buildCallVolumePayload(AudioManager audioManager, int direction, String source) {
        JSObject payload = new JSObject();
        int streamType = AudioManager.STREAM_VOICE_CALL;
        int current = audioManager.getStreamVolume(streamType);
        int max = Math.max(1, audioManager.getStreamMaxVolume(streamType));
        int min = 0;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            try {
                min = Math.max(0, audioManager.getStreamMinVolume(streamType));
            } catch (Exception ignored) {
                min = 0;
            }
        }
        int percent = Math.max(0, Math.min(100, Math.round(((float) current / (float) max) * 100f)));
        boolean isMuted = current <= 0;
        payload.put("volume", current);
        payload.put("min", min);
        payload.put("max", max);
        payload.put("percent", percent);
        payload.put("isMuted", isMuted);
        payload.put("direction", direction);
        payload.put("source", source != null ? source : "hardware");
        payload.put("stream", "voice_call");
        return payload;
    }

    public static void emitCallVolumeToWebView(JSObject payload) {
        if (currentActivityRef == null || currentActivityRef.get() == null || payload == null) return;
        MainActivity activity = currentActivityRef.get();
        if (activity.getBridge() == null || activity.getBridge().getWebView() == null) return;
        final String js = "window.dispatchEvent(new CustomEvent('juicyCallVolumeChanged', { detail: " + payload.toString() + " }))";
        activity.getBridge().getWebView().post(() -> {
            try {
                if (activity.getBridge() != null && activity.getBridge().getWebView() != null) {
                    activity.getBridge().getWebView().evaluateJavascript(js, null);
                }
            } catch (Exception e) {
                android.util.Log.e("MainActivity", "[CallVolume] Failed to dispatch event: " + e.getMessage());
            }
        });
    }

    private void registerCallVolumeReceiver() {
        if (callVolumeReceiver != null) return;
        callVolumeReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (!isCallVolumeControlActive || intent == null) return;
                if (!"android.media.VOLUME_CHANGED_ACTION".equals(intent.getAction())) return;
                int streamType = intent.getIntExtra("android.media.EXTRA_VOLUME_STREAM_TYPE", -1);
                if (streamType != AudioManager.STREAM_VOICE_CALL) return;
                AudioManager audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
                if (audioManager == null) return;
                int current = audioManager.getStreamVolume(AudioManager.STREAM_VOICE_CALL);
                if (current == lastEmittedCallVolume) return;
                int direction = (lastEmittedCallVolume >= 0) ? Integer.compare(current, lastEmittedCallVolume) : 0;
                lastEmittedCallVolume = current;
                emitCallVolumeToWebView(buildCallVolumePayload(audioManager, direction, "system"));
            }
        };
        try {
            IntentFilter filter = new IntentFilter("android.media.VOLUME_CHANGED_ACTION");
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                registerReceiver(callVolumeReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
            } else {
                registerReceiver(callVolumeReceiver, filter);
            }
        } catch (Exception e) {
            android.util.Log.w("MainActivity", "[CallVolume] Could not register volume receiver: " + e.getMessage());
        }
    }

    private void unregisterCallVolumeReceiver() {
        if (callVolumeReceiver != null) {
            try {
                unregisterReceiver(callVolumeReceiver);
            } catch (Exception ignored) {}
            callVolumeReceiver = null;
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        if (isCallVolumeControlActive && event != null) {
            int keyCode = event.getKeyCode();
            if (keyCode == KeyEvent.KEYCODE_VOLUME_UP || keyCode == KeyEvent.KEYCODE_VOLUME_DOWN) {
                if (event.getAction() == KeyEvent.ACTION_DOWN) {
                    try {
                        AudioManager audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
                        if (audioManager != null) {
                            int adjustDir = (keyCode == KeyEvent.KEYCODE_VOLUME_UP)
                                ? AudioManager.ADJUST_RAISE
                                : AudioManager.ADJUST_LOWER;
                            // Adjust real call volume without showing default overlapping Android popup
                            audioManager.adjustStreamVolume(AudioManager.STREAM_VOICE_CALL, adjustDir, 0);
                            int visualDir = (keyCode == KeyEvent.KEYCODE_VOLUME_UP) ? 1 : -1;
                            JSObject payload = buildCallVolumePayload(audioManager, visualDir, "hardware");
                            lastEmittedCallVolume = payload.getInteger("volume");
                            emitCallVolumeToWebView(payload);
                        }
                    } catch (Exception e) {
                        android.util.Log.e("MainActivity", "[CallVolume] Error adjusting volume: " + e.getMessage());
                        return super.dispatchKeyEvent(event);
                    }
                }
                // Consume both ACTION_DOWN and ACTION_UP so system HUD doesn't duplicate over custom UI
                return true;
            }
        }
        return super.dispatchKeyEvent(event);
    }

    public static void setCallLockScreenMode(boolean active) {
        if (currentActivityRef != null && currentActivityRef.get() != null) {
            MainActivity activity = currentActivityRef.get();
            activity.setLockScreenVisibility(active);
        }
    }

    public void setLockScreenVisibility(boolean showOnLock) {
        runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                    setShowWhenLocked(showOnLock);
                    setTurnScreenOn(showOnLock);
                } else {
                    if (showOnLock) {
                        getWindow().addFlags(
                            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
                            WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                        );
                    } else {
                        getWindow().clearFlags(
                            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
                            WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON |
                            WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD |
                            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                        );
                    }
                }
                android.util.Log.d("MainActivity", "Lock screen visibility set to: " + showOnLock);
            } catch (Exception e) {
                android.util.Log.e("MainActivity", "Error setting lock screen visibility: " + e.getMessage());
            }
        });
    }

    public static JSObject getLastCallIntent() {
        JSObject temp = lastCallIntent;
        lastCallIntent = null; // Clear after reading once
        return temp;
    }

    private void handleIntent(Intent intent) {
        if (intent != null) {
            boolean isIncomingCall = intent.getBooleanExtra("isCall", false);
            // Only show over lock screen if this is an active incoming call launch
            setLockScreenVisibility(isIncomingCall);

            if (intent.hasExtra("notificationId")) {
                int notificationId = intent.getIntExtra("notificationId", -1);
                if (notificationId != -1) {
                    try {
                        android.app.NotificationManager manager = (android.app.NotificationManager) getSystemService(android.content.Context.NOTIFICATION_SERVICE);
                        if (manager != null) {
                            manager.cancel(notificationId);
                            android.util.Log.d("MainActivity", "Cancelled notification: " + notificationId);
                        }
                    } catch (Exception e) {
                        android.util.Log.e("MainActivity", "Error cancelling notification", e);
                    }
                }
            }
            if (intent.hasExtra("isCall")) {
                JSObject data = new JSObject();
                data.put("isCall", intent.getBooleanExtra("isCall", false));
                data.put("senderId", intent.getStringExtra("senderId"));
                data.put("senderName", intent.getStringExtra("senderName"));
                data.put("callType", intent.getStringExtra("callType"));
                data.put("action", intent.getStringExtra("action"));
                if (intent.hasExtra("signal")) {
                    data.put("signal", intent.getStringExtra("signal"));
                }
                lastCallIntent = data;
            } else if (intent.getBooleanExtra("openChat", false) && intent.hasExtra("senderId")) {
                // ✅ WhatsApp-style: launched from a message notification tap
                // Store in pending map; JS side reads this via window.juicyOpenChat or localStorage
                String senderId = intent.getStringExtra("senderId");
                String senderName = intent.getStringExtra("senderName");
                android.util.Log.d("MainActivity", "[Notif] Opened from message notification — senderId=" + senderId);

                // Store for cold-boot: JS reads from localStorage via pendingNavigation key
                pendingChatSenderId = senderId;
                pendingChatSenderName = senderName;
            } else if (intent.hasExtra("conversationId")) {
                JSObject data = new JSObject();
                data.put("isCall", false);
                data.put("senderId", intent.getStringExtra("senderId"));
                data.put("conversationId", intent.getStringExtra("conversationId"));
                lastCallIntent = data;
            } else if (intent.getBooleanExtra("returnToCall", false)) {
                // ✅ [BackgroundCall] Notification tapped while call is in progress.
                // Dispatch a JS event so React can restore the call screen (set showCallScreen=true).
                android.util.Log.d("MainActivity", "[BackgroundCall] returnToCall intent received — dispatching juicyReturnToCall event");
                dispatchReturnToCallEvent();
            }
        }
    }

    private void createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (manager == null) return;

            // ── Chat Messages ─────────────────────────────────────────────
            // Only create if it doesn't already exist (IMPORTANCE_HIGH is correct here)
            if (manager.getNotificationChannel("chat_messages") == null) {
                NotificationChannel messagesChannel = new NotificationChannel(
                        "chat_messages", "Chat Messages",
                        NotificationManager.IMPORTANCE_HIGH
                );
                messagesChannel.setDescription("New chat message notifications");
                messagesChannel.enableVibration(true);
                messagesChannel.enableLights(true);
                messagesChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                manager.createNotificationChannel(messagesChannel);
            }

            // Clean up older call channels so Android does not use obsolete sound settings
            try {
                manager.deleteNotificationChannel("call_notifications");
                manager.deleteNotificationChannel("call_notifications_v2");
                manager.deleteNotificationChannel("call_notifications_v3");
                manager.deleteNotificationChannel("call_notifications_v4");
                manager.deleteNotificationChannel("call_notifications_v5");
                manager.deleteNotificationChannel("call_notifications_v6");
            } catch (Exception ignored) {}

            // ── Call Notifications (v7) ───────────────────────────────────
            NotificationChannel existingCallChannel = manager.getNotificationChannel("call_notifications_v7");
            if (existingCallChannel == null || existingCallChannel.getImportance() < NotificationManager.IMPORTANCE_HIGH) {
                if (existingCallChannel != null) {
                    manager.deleteNotificationChannel("call_notifications_v7");
                }
                NotificationChannel callsChannel = new NotificationChannel(
                        "call_notifications_v7", "Call Notifications",
                        NotificationManager.IMPORTANCE_HIGH
                );
                callsChannel.setDescription("Incoming audio and video call notifications");
                callsChannel.enableVibration(true);
                callsChannel.setVibrationPattern(new long[]{0, 500, 1000, 500, 1000});
                callsChannel.enableLights(true);
                callsChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                callsChannel.setBypassDnd(true); // Bypass Do-Not-Disturb (like WhatsApp calls)

                Uri ringtoneUri = Uri.parse("android.resource://" + getPackageName() + "/raw/reciver");
                AudioAttributes audioAttributes = new AudioAttributes.Builder()
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                        .setFlags(AudioAttributes.FLAG_AUDIBILITY_ENFORCED)
                        .build();
                callsChannel.setSound(ringtoneUri, audioAttributes);
                manager.createNotificationChannel(callsChannel);
            }

            // ── Silent Call Notifications (for custom ringtones) ───────────
            NotificationChannel existingSilentCallChannel = manager.getNotificationChannel("call_notifications_silent_v1");
            if (existingSilentCallChannel == null || existingSilentCallChannel.getImportance() < NotificationManager.IMPORTANCE_HIGH) {
                if (existingSilentCallChannel != null) {
                    manager.deleteNotificationChannel("call_notifications_silent_v1");
                }
                NotificationChannel silentCallsChannel = new NotificationChannel(
                        "call_notifications_silent_v1", "Call Notifications (Custom)",
                        NotificationManager.IMPORTANCE_HIGH
                );
                silentCallsChannel.setDescription("Incoming call notifications with custom ringtone");
                silentCallsChannel.enableVibration(true);
                silentCallsChannel.setVibrationPattern(new long[]{0, 500, 1000, 500, 1000});
                silentCallsChannel.enableLights(true);
                silentCallsChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                silentCallsChannel.setBypassDnd(true);
                silentCallsChannel.setSound(null, null);
                manager.createNotificationChannel(silentCallsChannel);
            }

            // ── Friend Requests ───────────────────────────────────────────
            if (manager.getNotificationChannel("friend_requests") == null) {
                NotificationChannel friendsChannel = new NotificationChannel(
                        "friend_requests", "Friend Requests",
                        NotificationManager.IMPORTANCE_DEFAULT
                );
                friendsChannel.setDescription("Friend request notifications");
                friendsChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                manager.createNotificationChannel(friendsChannel);
            }
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        currentActivityRef = new java.lang.ref.WeakReference<>(this);
        registerPlugin(AudioRoutePlugin.class);
        registerPlugin(GoogleAuth.class);
        super.onCreate(savedInstanceState);

        // Create notification channels for FCM
        createNotificationChannels();

        handleIntent(getIntent());

        // Remove any persistent background notification (FCM handles background wake-ups cleanly)
        stopPersistentBackgroundService();
        
        // Reset webview parent padding to prevent double inset conflicts
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView webView = getBridge().getWebView();
            webView.getSettings().setMediaPlaybackRequiresUserGesture(false);

            // Add JavaScript interface for Audio Route interception
            webView.addJavascriptInterface(new Object() {
                @JavascriptInterface
                public void onCallerRingtoneStart() {
                    runOnUiThread(() -> {
                        caller.start(MainActivity.this);
                    });
                }

                @JavascriptInterface
                public void onCallerRingtoneStop() {
                    runOnUiThread(() -> {
                        caller.stop(MainActivity.this);
                    });
                }

                @JavascriptInterface
                public void onReceiverRingtoneStart(String customRingtonePath) {
                    runOnUiThread(() -> {
                        String path = (customRingtonePath == null || "null".equals(customRingtonePath) || customRingtonePath.trim().isEmpty())
                                ? null : customRingtonePath.trim();
                        receiver.start(MainActivity.this, path);
                    });
                }

                @JavascriptInterface
                public void onReceiverRingtoneStop() {
                    runOnUiThread(() -> receiver.stop(MainActivity.this));
                }

                @JavascriptInterface
                public void setCallLockScreenMode(boolean active) {
                    setLockScreenVisibility(active);
                }

                @JavascriptInterface
                public void setCustomRingtonePath(String path) {
                    runOnUiThread(() -> {
                        SharedPreferences prefs = getSharedPreferences("JuicyAppPrefs", Context.MODE_PRIVATE);
                        if (path != null && !path.trim().isEmpty()) {
                            prefs.edit().putString("customRingtonePath", path.trim()).apply();
                        } else {
                            prefs.edit().remove("customRingtonePath").apply();
                        }
                    });
                }
            }, "AudioRouteBridge");

            // ✅ Permissions bridge: JS calls this after successful sign-in
            webView.addJavascriptInterface(new Object() {
                @JavascriptInterface
                public void requestPermissions() {
                    runOnUiThread(() -> requestAppPermissions());
                }

                // ⚡ FIX 4: Proactive media-only permission request.
                // Called on page load when the user has a session, so CAMERA + RECORD_AUDIO
                // are granted before the first call button is ever pressed.
                @JavascriptInterface
                public void requestMediaPermissions() {
                    runOnUiThread(() -> requestMediaPermissionsIfNeeded());
                }
            }, "PermissionsBridge");

            // Exclude left/right gameplay edges from Android 10+ system swipe-back gesture while a game is active
            webView.addJavascriptInterface(new Object() {
                @JavascriptInterface
                public void setEnabled(boolean enabled) {
                    runOnUiThread(() -> setGameGestureExclusion(webView, enabled));
                }
            }, "GameGestureBridge");

            // Override WebViewClient to inject audio interception script AND pending notification
            webView.setWebViewClient(new BridgeWebViewClient(getBridge()) {
                @Override
                public void onPageFinished(WebView view, String url) {
                    super.onPageFinished(view, url);
                    injectAudioInterception(view);
                    // ✅ WhatsApp-style: inject pending message notification into JS after page load
                    injectPendingChatNavigation(view);
                    // ⚡ FIX 4: Proactively request CAMERA + RECORD_AUDIO when the user has a
                    // session, so getUserMedia() is never blocked by a permission dialog during a call.
                    injectMediaPermissionRequest(view);
                }
            });

            webView.post(() -> {
                try {
                    View parent = (View) webView.getParent();
                    ViewCompat.setOnApplyWindowInsetsListener(parent, (v, insets) -> {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.VANILLA_ICE_CREAM) {
                            boolean imeVisible = insets.isVisible(WindowInsetsCompat.Type.ime());
                            int imeBottom = imeVisible ? insets.getInsets(WindowInsetsCompat.Type.ime()).bottom : 0;
                            v.setPadding(0, 0, 0, imeBottom);
                            if (imeVisible) {
                                Insets sysBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
                                Insets clearedSysBars = Insets.of(sysBars.left, sysBars.top, sysBars.right, 0);
                                return new WindowInsetsCompat.Builder(insets)
                                        .setInsets(WindowInsetsCompat.Type.systemBars(), clearedSysBars)
                                        .setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE)
                                        .setVisible(WindowInsetsCompat.Type.ime(), false)
                                        .build();
                            }
                            return insets;
                        }
                        v.setPadding(0, 0, 0, 0);
                        return insets;
                    });
                    webView.requestApplyInsets();
                } catch (Exception e) {
                    android.util.Log.e("MainActivity", "Error setting window insets listener", e);
                }
            });
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntent(intent);
        // Dispatch juicyCallIntent so JS can re-run processCallIntent for warm-boot call accept
        if (intent != null && intent.getBooleanExtra("isCall", false) && getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().post(() -> getBridge().getWebView().evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('juicyCallIntent'))", null));
        }
        // ✅ Warm-boot: app already running, dispatch JS event immediately
        if (intent != null && intent.getBooleanExtra("openChat", false) && intent.hasExtra("senderId")) {
            String sid = intent.getStringExtra("senderId");
            String sname = intent.getStringExtra("senderName") != null ? intent.getStringExtra("senderName") : "";
            if (sid != null && getBridge() != null && getBridge().getWebView() != null) {
                String escapedId   = sid.replace("\\", "\\\\").replace("\"", "\\\"");
                String escapedName = sname.replace("\\", "\\\\").replace("\"", "\\\"");
                String js = "window.dispatchEvent(new CustomEvent('openChatNotification', " +
                        "{ detail: { senderId: \"" + escapedId + "\", senderName: \"" + escapedName + "\" } }))";
                getBridge().getWebView().post(() -> getBridge().getWebView().evaluateJavascript(js, null));
                android.util.Log.d("MainActivity", "[Notif] Warm-boot: dispatched openChatNotification for " + sid);
            }
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        isAppVisible = true;
        registerCallVolumeReceiver();
    }

    @Override
    public void onPause() {
        super.onPause();
        isAppVisible = false;
        unregisterCallVolumeReceiver();
    }

    /**
     * ✅ WhatsApp-style: Auto-enter PiP (video) or move to background (audio)
     * when user presses Home during an active call.
     * Android calls this method just before the activity goes to background via Home press.
     */
    @Override
    public void onUserLeaveHint() {
        super.onUserLeaveHint();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // Ask JS what type of call is currently active
            if (getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().evaluateJavascript(
                    "(window.__juicyVideoCallActive === true ? 'video' : (window.__juicyCallActive === true ? 'audio' : 'none'))",
                    (result) -> {
                        String clean = result != null ? result.replace("\"", "").trim() : "none";
                        if ("video".equals(clean)) {
                            // ✅ Video call → enter PiP mode (like WhatsApp)
                            android.util.Log.d("MainActivity", "onUserLeaveHint: Active video call — entering PiP");
                            enterJuicyPipMode();
                        } else if ("audio".equals(clean)) {
                            // ✅ Audio call → move to background, keep call alive
                            android.util.Log.d("MainActivity", "onUserLeaveHint: Active audio call — moving to background");
                            moveTaskToBack(true);
                        }
                    }
                );
            }
        }
    }

    /**
     * Enter Android native Picture-in-Picture mode with a 9:16 portrait aspect ratio.
     */
    private void enterJuicyPipMode() {
        try {
            // ✅ [SilenceGhostRingtone] Stop any lingering ringtone before entering PiP
            caller.stop(this);
            receiver.stop(this);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                PictureInPictureParams.Builder builder = new PictureInPictureParams.Builder()
                    .setAspectRatio(new Rational(9, 16));
                enterPictureInPictureMode(builder.build());
            }
        } catch (Exception e) {
            android.util.Log.e("MainActivity", "Failed to enter PiP mode: " + e.getMessage());
        }
    }

    /**
     * Called when entering/exiting PiP. Dispatch a JS event so React can
     * show/hide call controls accordingly (like WhatsApp hides controls in PiP).
     */
    @Override
    public void onPictureInPictureModeChanged(boolean isInPictureInPictureMode, android.content.res.Configuration newConfig) {
        super.onPictureInPictureModeChanged(isInPictureInPictureMode, newConfig);
        notifyPipModeChanged(isInPictureInPictureMode);
    }

    @Override
    public void onPictureInPictureModeChanged(boolean isInPictureInPictureMode) {
        super.onPictureInPictureModeChanged(isInPictureInPictureMode);
        notifyPipModeChanged(isInPictureInPictureMode);
    }

    private void notifyPipModeChanged(boolean isInPip) {
        android.util.Log.d("MainActivity", "PiP mode changed: " + isInPip);
        if (isInPip) {
            // ✅ [SilenceGhostRingtone] Stop any lingering ringtone upon entering PiP
            caller.stop(this);
            receiver.stop(this);
        }
        if (getBridge() != null && getBridge().getWebView() != null) {
            final String js = "window.dispatchEvent(new CustomEvent('juicyPipModeChanged', { detail: { isPip: " + isInPip + " } }))";
            getBridge().getWebView().post(() ->
                getBridge().getWebView().evaluateJavascript(js, null)
            );
        }
    }



    @Override
    public void onDestroy() {
        unregisterCallVolumeReceiver();
        gameGestureExclusionEnabled = false;
        if (gameGestureLayoutListener != null && getBridge() != null && getBridge().getWebView() != null) {
            try {
                getBridge().getWebView().removeOnLayoutChangeListener(gameGestureLayoutListener);
            } catch (Exception ignored) {}
        }
        gameGestureLayoutListener = null;
        isCallVolumeControlActive = false;
        lastEmittedCallVolume = -1;
        caller.stop(this);
        receiver.stop(this);
        if (currentActivityRef != null && currentActivityRef.get() == this) {
            currentActivityRef = null;
        }
        super.onDestroy();
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // Helper: inject pending message notification navigation into JS (cold-boot)
    // Called from onPageFinished after every WebView page load.
    // Sets localStorage['pendingNotification'] → ChatPage useEffect reads it → navigates to chat.
    // ─────────────────────────────────────────────────────────────────────────────
    private void injectPendingChatNavigation(WebView webView) {
        if (pendingChatSenderId == null) return;
        final String sid   = pendingChatSenderId;
        final String sname = pendingChatSenderName != null ? pendingChatSenderName : "";
        // Clear immediately so it only fires once per cold-boot
        pendingChatSenderId   = null;
        pendingChatSenderName = null;

        String escapedId   = sid.replace("\\", "\\\\").replace("\"", "\\\"");
        String escapedName = sname.replace("\\", "\\\\").replace("\"", "\\\"");

        // Write to localStorage so ChatPage's pendingNotification useEffect handles it
        String js = "(function() {" +
                "  try {" +
                "    var payload = JSON.stringify({ senderId: \"" + escapedId + "\", senderName: \"" + escapedName + "\" });" +
                "    localStorage.setItem('pendingNotification', payload);" +
                "    console.log('[MainActivity] pendingNotification written to localStorage for senderId: " + escapedId + "');" +
                "    window.dispatchEvent(new CustomEvent('openChatNotification', { detail: { senderId: \"" + escapedId + "\", senderName: \"" + escapedName + "\" } }));" +
                "  } catch(e) { console.error('[MainActivity] Failed to inject pendingNotification:', e); }" +
                "})();";
        webView.evaluateJavascript(js, null);
        android.util.Log.d("MainActivity", "[Notif] Cold-boot: injected pendingNotification JS for senderId=" + sid);
    }

    /**
     * ✅ [BackgroundCall] Dispatch 'juicyReturnToCall' JS event so React ChatPage
     * knows to show the call screen when user returns via the call notification tap.
     * Safe to call from any thread — posts to WebView thread internally.
     */
    private void dispatchReturnToCallEvent() {
        if (getBridge() == null || getBridge().getWebView() == null) {
            // Bridge not ready yet — defer until next onResume / page load
            android.util.Log.w("MainActivity", "[BackgroundCall] Bridge not ready yet for juicyReturnToCall, scheduling retry");
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    String js = "window.dispatchEvent(new CustomEvent('juicyReturnToCall'))";
                    getBridge().getWebView().post(() ->
                        getBridge().getWebView().evaluateJavascript(js, null)
                    );
                    android.util.Log.d("MainActivity", "[BackgroundCall] juicyReturnToCall dispatched (deferred)");
                }
            }, 500);
            return;
        }
        final String js = "window.dispatchEvent(new CustomEvent('juicyReturnToCall'))";
        getBridge().getWebView().post(() ->
            getBridge().getWebView().evaluateJavascript(js, null)
        );
        android.util.Log.d("MainActivity", "[BackgroundCall] juicyReturnToCall dispatched");
    }

    // Helper to inject audio interception script
    private void injectAudioInterception(WebView webView) {
        String js = "(function() {\n" +
                "    if (window.AudioRouteBridgePatched) return;\n" +
                "    window.AudioRouteBridgePatched = true;\n" +
                "    console.log('AudioRouteBridge: Injecting prototype overrides');\n" +
                "    var originalPlay = HTMLMediaElement.prototype.play;\n" +
                "    HTMLMediaElement.prototype.play = function() {\n" +
                "        var src = (this.src || this.currentSrc || '').toLowerCase();\n" +
                "        if (src.indexOf('caller') !== -1) {\n" +
                "            console.log('AudioRouteBridge: Intercepted play of caller ringtone:', src);\n" +
                "            if (window.AudioRouteBridge) {\n" +
                "                window.AudioRouteBridge.onCallerRingtoneStart();\n" +
                "            }\n" +
                "            // Return a resolved promise to satisfy the calling JS code\n" +
                "            // without actually playing the HTMLMediaElement\n" +
                "            return Promise.resolve();\n" +
                "        }\n" +
                "        var isReceiver = (this.id === 'juicy-receiver-audio') ||\n" +
                "                         src.indexOf('reciver') !== -1 ||\n" +
                "                         src.indexOf('receiver') !== -1 ||\n" +
                "                         src.indexOf('custom_ringtone') !== -1;\n" +
                "        if (isReceiver) {\n" +
                "            console.log('AudioRouteBridge: Intercepted play of receiver ringtone:', src);\n" +
                "            if (window.AudioRouteBridge) {\n" +
                "                var customPath = window.customRingtonePath || '';\n" +
                "                window.AudioRouteBridge.onReceiverRingtoneStart(customPath);\n" +
                "            }\n" +
                "            return Promise.resolve();\n" +
                "        }\n" +
                "        return originalPlay.apply(this, arguments);\n" +
                "    };\n" +
                "    var originalPause = HTMLMediaElement.prototype.pause;\n" +
                "    HTMLMediaElement.prototype.pause = function() {\n" +
                "        var src = (this.src || this.currentSrc || '').toLowerCase();\n" +
                "        if (src.indexOf('caller') !== -1) {\n" +
                "            console.log('AudioRouteBridge: Intercepted pause of caller ringtone:', src);\n" +
                "            if (window.AudioRouteBridge) {\n" +
                "                window.AudioRouteBridge.onCallerRingtoneStop();\n" +
                "            }\n" +
                "        }\n" +
                "        var isReceiver = (this.id === 'juicy-receiver-audio') ||\n" +
                "                         src.indexOf('reciver') !== -1 ||\n" +
                "                         src.indexOf('receiver') !== -1 ||\n" +
                "                         src.indexOf('custom_ringtone') !== -1;\n" +
                "        if (isReceiver) {\n" +
                "            console.log('AudioRouteBridge: Intercepted pause of receiver ringtone:', src);\n" +
                "            if (window.AudioRouteBridge) {\n" +
                "                window.AudioRouteBridge.onReceiverRingtoneStop();\n" +
                "            }\n" +
                "        }\n" +
                "        return originalPause.apply(this, arguments);\n" +
                "    };\n" +
                "})();";
        webView.evaluateJavascript(js, null);
    }

    /**
     * ⚡ FIX 4: Request CAMERA and RECORD_AUDIO proactively (called on page-load when session exists).
     * Separate from requestAppPermissions() so we don't prompt for notifications/contacts/storage
     * every time the page reloads — only camera and mic are needed for a call.
     */
    private void requestMediaPermissionsIfNeeded() {
        List<String> permissionsNeeded = new ArrayList<>();
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            permissionsNeeded.add(Manifest.permission.CAMERA);
        }
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            permissionsNeeded.add(Manifest.permission.RECORD_AUDIO);
        }
        if (!permissionsNeeded.isEmpty()) {
            android.util.Log.d("MainActivity", "[FIX4] Proactive media permissions request: " + permissionsNeeded);
            ActivityCompat.requestPermissions(this, permissionsNeeded.toArray(new String[0]), 102);
        } else {
            android.util.Log.d("MainActivity", "[FIX4] CAMERA + RECORD_AUDIO already granted");
        }
    }

    /**
     * ⚡ FIX 4: Inject a small JS snippet on page load that checks if the user has a session
     * (token + userId in localStorage) and, if so, calls PermissionsBridge.requestMediaPermissions()
     * so camera and mic are requested BEFORE any call is initiated.
     */
    private void injectMediaPermissionRequest(WebView webView) {
        String js = "(function() {" +
                "  try {" +
                "    var token = localStorage.getItem('token');" +
                "    var userId = localStorage.getItem('userId');" +
                "    if (token && userId && window.PermissionsBridge && typeof window.PermissionsBridge.requestMediaPermissions === 'function') {" +
                "      console.log('[FIX4] Proactively requesting camera/mic permissions (session detected)');" +
                "      window.PermissionsBridge.requestMediaPermissions();" +
                "    }" +
                "  } catch(e) {}" +
                "})();";
        webView.evaluateJavascript(js, null);
    }

    /**
     * Request essential permissions (Notifications, Camera, Microphone, Photos & Videos, Contacts)
     * sequentially when the user logs in. Android OS prompts these one by one automatically.
     */
    private void requestAppPermissions() {
        List<String> permissionsNeeded = new ArrayList<>();

        // 1. Notification Permission (Android 13 / API 33+)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                permissionsNeeded.add(Manifest.permission.POST_NOTIFICATIONS);
            }
        }

        // 2. Camera Permission (Video calls & taking pictures)
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            permissionsNeeded.add(Manifest.permission.CAMERA);
        }

        // 3. Microphone Permission (Audio/Video calls & voice messages)
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            permissionsNeeded.add(Manifest.permission.RECORD_AUDIO);
        }

        // 4. Photos & Videos Permission (Sending media & images)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_MEDIA_IMAGES) != PackageManager.PERMISSION_GRANTED) {
                permissionsNeeded.add(Manifest.permission.READ_MEDIA_IMAGES);
            }
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_MEDIA_VIDEO) != PackageManager.PERMISSION_GRANTED) {
                permissionsNeeded.add(Manifest.permission.READ_MEDIA_VIDEO);
            }
        } else {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                permissionsNeeded.add(Manifest.permission.READ_EXTERNAL_STORAGE);
            }
        }

        // 5. Contacts Permission (Needed for @capacitor-community/contacts sync)
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED) {
            permissionsNeeded.add(Manifest.permission.READ_CONTACTS);
        }

        if (!permissionsNeeded.isEmpty()) {
            ActivityCompat.requestPermissions(this, permissionsNeeded.toArray(new String[0]), 101);
        }
    }

    private void applyGameGestureExclusionRects(WebView webView) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || webView == null) return;
        try {
            if (!gameGestureExclusionEnabled) {
                webView.setSystemGestureExclusionRects(Collections.emptyList());
                return;
            }
            int w = webView.getWidth();
            int h = webView.getHeight();
            if (w <= 0 || h <= 0) return;
            float density = getResources().getDisplayMetrics().density;
            int edgeWidthPx = Math.round(32 * density);
            // Android 10+ caps gesture exclusion height to 200dp per edge vertically.
            int maxHeightPx = Math.min(h, Math.round(200 * density));
            int top = Math.max(0, (h - maxHeightPx) / 2);
            int bottom = Math.min(h, top + maxHeightPx);
            List<Rect> rects = new ArrayList<>();
            rects.add(new Rect(0, top, edgeWidthPx, bottom));
            rects.add(new Rect(Math.max(0, w - edgeWidthPx), top, w, bottom));
            webView.setSystemGestureExclusionRects(rects);
        } catch (Exception e) {
            android.util.Log.w("MainActivity", "Error applying game gesture exclusion rects: " + e.getMessage());
        }
    }

    private void setGameGestureExclusion(WebView webView, boolean enabled) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || webView == null) return;
        gameGestureExclusionEnabled = enabled;
        if (enabled) {
            if (gameGestureLayoutListener == null) {
                gameGestureLayoutListener = (v, left, top, right, bottom, oldLeft, oldTop, oldRight, oldBottom) -> {
                    if (gameGestureExclusionEnabled) {
                        applyGameGestureExclusionRects(webView);
                    }
                };
                webView.addOnLayoutChangeListener(gameGestureLayoutListener);
            }
            applyGameGestureExclusionRects(webView);
        } else {
            if (gameGestureLayoutListener != null) {
                webView.removeOnLayoutChangeListener(gameGestureLayoutListener);
                gameGestureLayoutListener = null;
            }
            applyGameGestureExclusionRects(webView);
        }
    }

    /**
     * Stops the legacy persistent background service and cancels its notification.
     * FCM handles background notifications and calls on-demand.
     */
    private void stopPersistentBackgroundService() {
        try {
            Intent serviceIntent = new Intent(this, CallForegroundService.class);
            stopService(serviceIntent);

            NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (manager != null) {
                manager.cancel(123456); // Cancel CallForegroundService NOTIFICATION_ID
            }
            android.util.Log.d("MainActivity", "Persistent background service stopped and notification dismissed.");
        } catch (Exception e) {
            android.util.Log.w("MainActivity", "Note stopping background service: " + e.getMessage());
        }
    }
}

