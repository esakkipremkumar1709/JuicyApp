package com.juicychat.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.os.Build;
import android.util.Log;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;

import androidx.core.app.NotificationCompat;
import androidx.core.app.Person;
import androidx.core.graphics.drawable.IconCompat;

import com.google.firebase.messaging.RemoteMessage;
import com.capacitorjs.plugins.pushnotifications.MessagingService;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.Rect;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Map;

/**
 * Handles FCM data-only messages when the app is in the background or killed.
 * Extends Capacitor's MessagingService to ensure foreground notifications 
 * still work through the plugin while we handle background ones manually.
 */
public class MyFirebaseMessagingService extends MessagingService {

    private static final String TAG = "JuicyFCM";

    // Notification channels (must match what pushNotificationService.js creates)
    private static final String CHANNEL_MESSAGES = "chat_messages";
    private static final String CHANNEL_CALLS = "call_notifications";
    private static final String CHANNEL_FRIENDS = "friend_requests";

    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {
        super.onMessageReceived(remoteMessage);
        Log.d(TAG, "FCM message received from: " + remoteMessage.getFrom());

        // Ensure notification channels exist (Android 8+)
        createChannelsIfNeeded();

        String title = "Juicy";
        String body = "You have a new message";
        String senderId = null;
        String receiverId = null;
        String conversationId = null;
        String type = "message"; // default type
        String channelId = CHANNEL_MESSAGES; // default channel
        String callerImage = null;

        // Read from data payload (our backend sends data-only messages)
        Map<String, String> data = remoteMessage.getData();
        if (!data.isEmpty()) {
            if (data.containsKey("title")) title = data.get("title");
            if (data.containsKey("body")) body = data.get("body");
            if (data.containsKey("message")) body = data.get("message");
            senderId = data.get("senderId");
            receiverId = data.get("receiverId");
            conversationId = data.get("conversationId");
            if (data.containsKey("type")) type = data.get("type");
            if (data.containsKey("channelId")) channelId = data.get("channelId");
            callerImage = data.get("callerImage");
        }

        // Suppress notifications for gesture-locked contacts
        if (isContactLocked(senderId)) {
            Log.d(TAG, "FCM message from locked contact " + senderId + ". Suppressing notification.");
            return;
        }

        if ("cancel_call".equals(type) || "call_cancelled".equals(type)) {
            if (senderId != null) {
                int notificationId = Math.abs(senderId.hashCode());
                NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                if (manager != null) {
                    manager.cancel(notificationId);
                    Log.d(TAG, "Cancelled call notification due to cancel_call: " + notificationId);
                }
            }
            return;
        }

        // Fallback: also check notification payload (in case server sends it)
        if (remoteMessage.getNotification() != null) {
            if (remoteMessage.getNotification().getTitle() != null) {
                title = remoteMessage.getNotification().getTitle();
            }
            if (remoteMessage.getNotification().getBody() != null) {
                body = remoteMessage.getNotification().getBody();
            }
        }

        // Route to correct notification channel based on type
        boolean isCall = "incoming_call".equals(type) || "call".equals(type);
        if (isCall) {
            channelId = CHANNEL_CALLS;
        } else if ("friend_request".equals(type)) {
            channelId = CHANNEL_FRIENDS;
        }

        // Build and display the notification
        showNotification(title, body, senderId, receiverId, conversationId, channelId, isCall, callerImage);
    }

    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);
        Log.d(TAG, "New FCM token generated: " + token);
        // Token refresh is handled by Capacitor's PushNotifications plugin
        // when the app is next opened. No extra action needed here.
    }

    /**
     * Displays a notification with the app icon in the notification bar.
     * When tapped, opens MainActivity with extras so the WebView
     * can navigate to the correct conversation.
     */
    private void showNotification(String title, String body, String senderId, String receiverId,
                                   String conversationId, String channelId, boolean isCall, String callerImage) {
        int notificationId = (int) (System.currentTimeMillis() % Integer.MAX_VALUE);
        if (isCall && senderId != null) {
            notificationId = Math.abs(senderId.hashCode());
        } else if (!isCall && conversationId != null) {
            notificationId = Math.abs(conversationId.hashCode());
        }
        int requestCode = (int) System.currentTimeMillis();

        Intent intent = new Intent(this, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);

        // Pass data so ChatPage.js can pick it up
        if (senderId != null) intent.putExtra("senderId", senderId);
        if (conversationId != null) intent.putExtra("conversationId", conversationId);
        if (isCall) {
            intent.putExtra("isCall", true);
            intent.putExtra("senderName", title.replace(" is calling...", ""));
            intent.putExtra("callType", body.toLowerCase().contains("video") ? "video" : "audio");
            intent.putExtra("action", "tapped");
        }

        PendingIntent pendingIntent = PendingIntent.getActivity(
                this, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Bitmap avatar = null;
        if (isCall && callerImage != null && !callerImage.isEmpty()) {
            Bitmap downloaded = getBitmapFromUrl(callerImage);
            if (downloaded != null) {
                avatar = getCircularBitmap(downloaded);
            }
        }

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, channelId)
                .setSmallIcon(getSmallIconResource())
                .setContentTitle(title)
                .setContentText(body)
                .setAutoCancel(true)
                .setPriority(isCall ? NotificationCompat.PRIORITY_MAX : NotificationCompat.PRIORITY_HIGH)
                .setCategory(isCall ? NotificationCompat.CATEGORY_CALL : NotificationCompat.CATEGORY_MESSAGE)
                .setContentIntent(pendingIntent)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setAllowSystemGeneratedContextualActions(false);

        if (avatar != null) {
            builder.setLargeIcon(avatar);
        }

        if (isCall) {
            // For WhatsApp-like calls: make it pop up even if screen is locked
            builder.setFullScreenIntent(pendingIntent, true);
            builder.setOngoing(true);
            builder.setVibrate(new long[]{0, 500, 1000, 500, 1000});
            builder.setSound(Uri.parse("android.resource://" + getPackageName() + "/raw/receiver"));
            builder.setColor(android.graphics.Color.parseColor("#075E54")); // WhatsApp green accent

            // 1. Accept Action Intent (opens the app and auto-answers, clears notification)
            Intent acceptIntent = new Intent(this, MainActivity.class);
            acceptIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            acceptIntent.putExtra("isCall", true);
            acceptIntent.putExtra("senderId", senderId);
            acceptIntent.putExtra("senderName", title.replace(" is calling...", ""));
            acceptIntent.putExtra("callType", body.toLowerCase().contains("video") ? "video" : "audio");
            acceptIntent.putExtra("action", "accept");
            acceptIntent.putExtra("notificationId", notificationId);

            PendingIntent acceptPendingIntent = PendingIntent.getActivity(
                    this, requestCode + 1, acceptIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            // 2. Reject Action Intent (triggers background BroadcastReceiver to reject the call)
            Intent rejectIntent = new Intent(this, CallActionReceiver.class);
            rejectIntent.setAction("com.juicychat.app.ACTION_REJECT");
            rejectIntent.putExtra("callerId", senderId);
            rejectIntent.putExtra("receiverId", receiverId);
            rejectIntent.putExtra("notificationId", notificationId);

            PendingIntent rejectPendingIntent = PendingIntent.getBroadcast(
                    this, requestCode + 2, rejectIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            // CallStyle formatting for Android 12+ (SDK 31+)
            boolean useCallStyle = false;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                try {
                    Person callerPerson = new Person.Builder()
                            .setName(title.replace(" is calling...", ""))
                            .setIcon(avatar != null ? IconCompat.createWithBitmap(avatar) : null)
                            .setImportant(true)
                            .build();

                    builder.setStyle(
                        NotificationCompat.CallStyle.forIncomingCall(
                            callerPerson,
                            rejectPendingIntent,
                            acceptPendingIntent
                        )
                    );
                    useCallStyle = true;
                } catch (Exception e) {
                    Log.e(TAG, "Failed to apply CallStyle: " + e.getMessage());
                }
            }

            if (!useCallStyle) {
                // Add fallback action buttons
                builder.addAction(android.R.drawable.ic_menu_call, "Answer", acceptPendingIntent);
                builder.addAction(android.R.drawable.ic_menu_close_clear_cancel, "Decline", rejectPendingIntent);
            }
        } else {
            builder.setDefaults(NotificationCompat.DEFAULT_ALL);
        }

        NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (manager != null) {
            manager.notify(notificationId, builder.build());
            Log.d(TAG, "Notification shown: " + title + " on channel: " + channelId);
        }
    }

    /**
     * Creates all notification channels on Android 8+ (Oreo).
     * Safe to call multiple times — Android ignores duplicates.
     */
    private void createChannelsIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (manager == null) return;

            // Chat Messages channel (high importance for heads-up display)
            NotificationChannel messagesChannel = new NotificationChannel(
                    CHANNEL_MESSAGES, "Chat Messages",
                    NotificationManager.IMPORTANCE_HIGH
            );
            messagesChannel.setDescription("New chat message notifications");
            messagesChannel.enableVibration(true);
            messagesChannel.enableLights(true);
            manager.createNotificationChannel(messagesChannel);

            // Delete old calls channel to force re-creation with ringtone
            manager.deleteNotificationChannel(CHANNEL_CALLS);

            // Call Notifications channel (max importance)
            NotificationChannel callsChannel = new NotificationChannel(
                    CHANNEL_CALLS, "Call Notifications",
                    NotificationManager.IMPORTANCE_HIGH
            );
            callsChannel.setDescription("Incoming call notifications");
            callsChannel.enableVibration(true);
            callsChannel.enableLights(true);

            // Set custom raw receiver ringtone sound
            Uri ringtoneUri = Uri.parse("android.resource://" + getPackageName() + "/raw/receiver");
            AudioAttributes audioAttributes = new AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                    .build();
            callsChannel.setSound(ringtoneUri, audioAttributes);

            manager.createNotificationChannel(callsChannel);

            // Friend Requests channel
            NotificationChannel friendsChannel = new NotificationChannel(
                    CHANNEL_FRIENDS, "Friend Requests",
                    NotificationManager.IMPORTANCE_DEFAULT
            );
            friendsChannel.setDescription("Friend request notifications");
            friendsChannel.enableVibration(true);
            manager.createNotificationChannel(friendsChannel);
        }
    }

    /**
     * Returns the notification icon resource ID.
     * Uses ic_notification if available, otherwise falls back to the app launcher icon.
     * This is the icon that appears in the notification bar (like WhatsApp's icon).
     */
    private int getSmallIconResource() {
        // Try custom notification icon first
        int iconRes = getResources().getIdentifier("ic_notification", "drawable", getPackageName());
        if (iconRes != 0) return iconRes;

        // Try mipmap version
        iconRes = getResources().getIdentifier("ic_notification", "mipmap", getPackageName());
        if (iconRes != 0) return iconRes;

        // Fallback to app launcher icon (shows app logo in notification bar)
        return getApplicationInfo().icon;
    }

    private Bitmap getBitmapFromUrl(String urlString) {
        try {
            URL url = new URL(urlString);
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setDoInput(true);
            connection.setConnectTimeout(5000);
            connection.setReadTimeout(5000);
            connection.connect();
            InputStream input = connection.getInputStream();
            return BitmapFactory.decodeStream(input);
        } catch (Exception e) {
            Log.e(TAG, "Error downloading profile image: " + e.getMessage());
            return null;
        }
    }

    private Bitmap getCircularBitmap(Bitmap bitmap) {
        if (bitmap == null) return null;
        try {
            int width = bitmap.getWidth();
            int height = bitmap.getHeight();
            int minEdge = Math.min(width, height);
            Bitmap output = Bitmap.createBitmap(minEdge, minEdge, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(output);
            final int color = 0xff424242;
            final Paint paint = new Paint();
            final Rect rect = new Rect((width - minEdge) / 2, (height - minEdge) / 2, (width + minEdge) / 2, (height + minEdge) / 2);
            final Rect dstRect = new Rect(0, 0, minEdge, minEdge);
            paint.setAntiAlias(true);
            canvas.drawARGB(0, 0, 0, 0);
            paint.setColor(color);
            canvas.drawCircle(minEdge / 2f, minEdge / 2f, minEdge / 2f, paint);
            paint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_IN));
            canvas.drawBitmap(bitmap, rect, dstRect, paint);
            return output;
        } catch (Exception e) {
            Log.e(TAG, "Error creating circular bitmap: " + e.getMessage());
            return bitmap;
        }
    }

    private boolean isContactLocked(String senderId) {
        if (senderId == null || senderId.isEmpty()) {
            return false;
        }
        try {
            android.content.SharedPreferences sharedPref = getSharedPreferences("JuicyAppPrefs", MODE_PRIVATE);
            java.util.Set<String> lockedContacts = sharedPref.getStringSet("lockedContacts", null);
            if (lockedContacts != null && lockedContacts.contains(senderId)) {
                return true;
            }
        } catch (Exception e) {
            Log.e(TAG, "Error checking locked contacts in SharedPreferences", e);
        }
        return false;
    }
}
