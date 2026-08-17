package com.juicychat.app;

import static androidx.core.content.ContextCompat.getSystemService;

import android.content.Context;
import android.content.Intent;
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
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.view.ViewCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import com.getcapacitor.JSObject;
public class MainActivity extends BridgeActivity {
    
    private static JSObject lastCallIntent = null;

    public static JSObject getLastCallIntent() {
        JSObject temp = lastCallIntent;
        lastCallIntent = null; // Clear after reading once
        return temp;
    }

    private void handleIntent(Intent intent) {
        if (intent != null) {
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
            } else if (intent.hasExtra("conversationId")) {
                JSObject data = new JSObject();
                data.put("isCall", false);
                data.put("senderId", intent.getStringExtra("senderId"));
                data.put("conversationId", intent.getStringExtra("conversationId"));
                lastCallIntent = data;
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

            // ── Call Notifications ────────────────────────────────────────
            // Android does NOT allow upgrading an existing channel's importance after first creation.
            // We delete and recreate to ensure IMPORTANCE_HIGH + setBypassDnd is set correctly.
            manager.deleteNotificationChannel("call_notifications");
            NotificationChannel callsChannel = new NotificationChannel(
                    "call_notifications", "Call Notifications",
                    NotificationManager.IMPORTANCE_HIGH
            );
            callsChannel.setDescription("Incoming audio and video call notifications");
            callsChannel.enableVibration(true);
            callsChannel.setVibrationPattern(new long[]{0, 500, 1000, 500, 1000});
            callsChannel.enableLights(true);
            callsChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            callsChannel.setBypassDnd(true); // Bypass Do-Not-Disturb (like WhatsApp calls)

            // Use raw resource ID to avoid extension lookup issues
            int rawResId = getResources().getIdentifier("receiver", "raw", getPackageName());
            Uri ringtoneUri = (rawResId != 0)
                    ? Uri.parse("android.resource://" + getPackageName() + "/" + rawResId)
                    : android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_RINGTONE);
            AudioAttributes audioAttributes = new AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                    .build();
            callsChannel.setSound(ringtoneUri, audioAttributes);
            manager.createNotificationChannel(callsChannel);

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
        registerPlugin(AudioRoutePlugin.class);
        super.onCreate(savedInstanceState);
        
        // Create notification channels for FCM
        createNotificationChannels();

        handleIntent(getIntent());
        
        // Reset webview parent padding to prevent double inset conflicts
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebView webView = getBridge().getWebView();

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
            }, "AudioRouteBridge");

            // Override WebViewClient to inject audio interception script
            webView.setWebViewClient(new BridgeWebViewClient(getBridge()) {
                @Override
                public void onPageFinished(WebView view, String url) {
                    super.onPageFinished(view, url);
                    injectAudioInterception(view);
                }
            });

            webView.post(() -> {
                try {
                    View parent = (View) webView.getParent();
                    ViewCompat.setOnApplyWindowInsetsListener(parent, (v, insets) -> {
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
        handleIntent(intent);
    }

    @Override
    public void onDestroy() {
        caller.stop(this);
        super.onDestroy();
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
                "            return;\n" +
                "        }\n" +
                "        return originalPause.apply(this, arguments);\n" +
                "    };\n" +
                "})();";
        webView.evaluateJavascript(js, null);
    }
}

