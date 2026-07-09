package com.juicychat.app;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import androidx.core.view.ViewCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;

public class MainActivity extends BridgeActivity {
    
    private static JSObject lastCallIntent = null;

    public static JSObject getLastCallIntent() {
        JSObject temp = lastCallIntent;
        lastCallIntent = null; // Clear after reading once
        return temp;
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AudioRoutePlugin.class);
        super.onCreate(savedInstanceState);
        handleIntent(getIntent());
        
        // Reset webview parent padding to prevent double inset conflicts
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().post(() -> {
                try {
                    View parent = (View) getBridge().getWebView().getParent();
                    ViewCompat.setOnApplyWindowInsetsListener(parent, (v, insets) -> {
                        v.setPadding(0, 0, 0, 0);
                        return insets;
                    });
                    getBridge().getWebView().requestApplyInsets();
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
}

