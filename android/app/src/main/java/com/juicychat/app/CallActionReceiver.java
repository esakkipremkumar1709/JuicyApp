package com.juicychat.app;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * BroadcastReceiver to handle background call rejection.
 * Triggered from the "Decline" button on the calling notification.
 * Works even when the app is completely closed.
 */
public class CallActionReceiver extends BroadcastReceiver {

    private static final String TAG = "JuicyCallReceiver";
    private static final String DEFAULT_BACKEND_URL = "https://juicy-6e2y.onrender.com";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;

        String action = intent.getAction();
        Log.d(TAG, "Received action: " + action);

        if ("com.juicychat.app.ACTION_REJECT".equals(action)) {
            final String callerId = intent.getStringExtra("callerId");
            final String receiverId = intent.getStringExtra("receiverId");
            final int notificationId = intent.getIntExtra("notificationId", -1);
            final String serverUrl = intent.getStringExtra("serverUrl") != null ? 
                    intent.getStringExtra("serverUrl") : DEFAULT_BACKEND_URL;

            Log.d(TAG, "Rejecting call. Caller: " + callerId + ", Receiver: " + receiverId);

            // 1. Cancel the active notification immediately
            if (notificationId != -1) {
                NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
                if (manager != null) {
                    manager.cancel(notificationId);
                    Log.d(TAG, "Notification cancelled: " + notificationId);
                }
            }

            // 2. Fire background request to backend to notify the caller (running in a background thread)
            if (callerId != null && receiverId != null) {
                new Thread(new Runnable() {
                    @Override
                    public void run() {
                        HttpURLConnection connection = null;
                        try {
                            URL url = new URL(serverUrl + "/api/notifications/reject-call");
                            connection = (HttpURLConnection) url.openConnection();
                            connection.setRequestMethod("POST");
                            connection.setRequestProperty("Content-Type", "application/json; utf-8");
                            connection.setRequestProperty("Accept", "application/json");
                            connection.setDoOutput(true);
                            connection.setConnectTimeout(10000);
                            connection.setReadTimeout(10000);

                            String jsonInputString = "{\"callerId\": \"" + callerId + "\", \"receiverId\": \"" + receiverId + "\"}";

                            try (OutputStream os = connection.getOutputStream()) {
                                byte[] input = jsonInputString.getBytes(StandardCharsets.UTF_8);
                                os.write(input, 0, input.length);
                            }

                            int code = connection.getResponseCode();
                            Log.d(TAG, "Rejection API response code: " + code);
                        } catch (Exception e) {
                            Log.e(TAG, "Failed to call rejection API: " + e.getMessage(), e);
                        } finally {
                            if (connection != null) {
                                connection.disconnect();
                            }
                        }
                    }
                }).start();
            }
        }
    }
}
