package com.juicychat.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.util.Log;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

/**
 * ✅ [WhatsApp-style Background Calling]
 *
 * Keeps the WebRTC call alive when:
 *   1. User presses Home (app backgrounded)
 *   2. User presses Back during a call
 *   3. User SWIPES the app from Recents — android:stopWithTask="false" in AndroidManifest
 *      keeps this service alive, and onTaskRemoved() re-schedules it for extra safety.
 *
 * Key upgrades:
 *   - PRIORITY_MAX notification (was PRIORITY_LOW) — Android treats as real phone call
 *   - IMPORTANCE_HIGH channel with DND bypass
 *   - onTaskRemoved() reschedules service immediately on recents swipe
 *   - microphone FGS type for Android 14+ audio capture in background
 *   - START_STICKY so Android restarts if OOM-killed
 */
public class CallForegroundService extends Service {
    private static final String TAG = "CallForegroundService";
    private static final String CHANNEL_ID = "call_service_channel";
    private static final int NOTIFICATION_ID = 123456;

    private PowerManager.WakeLock wakeLock;
    private WifiManager.WifiLock wifiLock;

    // Cache last intent extras so onTaskRemoved() can reschedule with same content
    private String lastTitle   = null;
    private String lastContent = null;
    private String lastType    = "call";

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
        acquireLocks();
    }

    private void acquireLocks() {
        try {
            PowerManager powerManager = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (powerManager != null) {
                wakeLock = powerManager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Juicy::BackgroundLock");
                wakeLock.setReferenceCounted(false);
                if (!wakeLock.isHeld()) {
                    wakeLock.acquire();
                    Log.d(TAG, "WakeLock acquired");
                }
            }

            WifiManager wifiManager = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wifiManager != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    wifiLock = wifiManager.createWifiLock(WifiManager.WIFI_MODE_FULL_LOW_LATENCY, "Juicy::WifiLock");
                } else {
                    wifiLock = wifiManager.createWifiLock(WifiManager.WIFI_MODE_FULL, "Juicy::WifiLock");
                }
                wifiLock.setReferenceCounted(false);
                if (!wifiLock.isHeld()) {
                    wifiLock.acquire();
                    Log.d(TAG, "WifiLock acquired");
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Error acquiring locks: " + e.getMessage());
        }
    }

    private void releaseLocks() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
                Log.d(TAG, "WakeLock released");
            }
            if (wifiLock != null && wifiLock.isHeld()) {
                wifiLock.release();
                Log.d(TAG, "WifiLock released");
            }
        } catch (Exception e) {
            Log.e(TAG, "Error releasing locks: " + e.getMessage());
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String type = intent != null ? intent.getStringExtra("type") : "call";
        boolean isBackgroundMode = "background".equals(type);

        // FCM handles push notifications directly — background-mode stub is a no-op
        if (isBackgroundMode) {
            Log.d(TAG, "Background connection mode — stopping service (FCM handles this).");
            stopSelf();
            return START_NOT_STICKY;
        }

        String title   = intent != null ? intent.getStringExtra("title")   : null;
        String content = intent != null ? intent.getStringExtra("content") : null;

        if (title   == null) title   = "Juicy Call in Progress";
        if (content == null) content = "Tap to return to call";

        // Cache for onTaskRemoved() reschedule
        lastTitle   = title;
        lastContent = content;
        lastType    = (type != null) ? type : "call";

        // Tapping the notification returns user to the active call screen
        Intent notificationIntent = new Intent(this, MainActivity.class);
        notificationIntent.putExtra("returnToCall", true);
        notificationIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                this, 0, notificationIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        // ✅ PRIORITY_MAX — Android treats this as a high-priority call notification
        //    CATEGORY_CALL — ensures system treats this like a phone call (keeps screen on etc.)
        //    setOngoing(true) — user cannot swipe-dismiss this notification
        Notification notification = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setContentTitle(title)
                .setContentText(content)
                .setSmallIcon(getApplicationInfo().icon)
                .setContentIntent(pendingIntent)
                .setOngoing(true)
                .setSilent(true)
                .setSound(null)
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setCategory(NotificationCompat.CATEGORY_CALL)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
                .build();

        // Start as foreground service with the correct type for this Android version
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                int serviceType = ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL;

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                    // Android 14+ — phoneCall | microphone covers active WebRTC audio capture
                    serviceType = ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL
                            | ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
                            | ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE;
                }

                try {
                    startForeground(NOTIFICATION_ID, notification, serviceType);
                    Log.d(TAG, "Foreground service started with type=" + serviceType);
                } catch (Exception e) {
                    Log.e(TAG, "Typed startForeground failed: " + e.getMessage() + " — trying untyped fallback");
                    startForeground(NOTIFICATION_ID, notification);
                }
            } else {
                startForeground(NOTIFICATION_ID, notification);
            }
        } catch (Exception e) {
            Log.e(TAG, "startForeground failed completely: " + e.getMessage());
        }

        return START_STICKY;
    }

    /**
     * ✅ [WhatsApp-style] Called when user swipes the app from Recents.
     *
     * android:stopWithTask="false" keeps this service alive after task removal,
     * but we also reschedule ourselves here as an extra safety net. This ensures
     * the WebRTC PeerConnection (which lives in the same WebView process) is kept
     * alive, so the call audio/video continues uninterrupted.
     */
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        super.onTaskRemoved(rootIntent);
        Log.d(TAG, "onTaskRemoved: App swiped from recents — rescheduling service to keep call alive");

        try {
            Intent restartIntent = new Intent(getApplicationContext(), CallForegroundService.class);
            restartIntent.putExtra("type",    lastType);
            if (lastTitle   != null) restartIntent.putExtra("title",   lastTitle);
            if (lastContent != null) restartIntent.putExtra("content", lastContent);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getApplicationContext().startForegroundService(restartIntent);
            } else {
                getApplicationContext().startService(restartIntent);
            }
            Log.d(TAG, "onTaskRemoved: Service rescheduled — call should remain alive");
        } catch (Exception e) {
            Log.e(TAG, "onTaskRemoved: Failed to reschedule service: " + e.getMessage());
        }
    }

    @Override
    public void onDestroy() {
        releaseLocks();
        super.onDestroy();
        Log.d(TAG, "CallForegroundService destroyed");
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // ✅ IMPORTANCE_HIGH — required for PRIORITY_MAX notification to display properly
            NotificationChannel serviceChannel = new NotificationChannel(
                    CHANNEL_ID,
                    "Active Call",
                    NotificationManager.IMPORTANCE_HIGH
            );
            serviceChannel.setDescription("Shown while a Juicy call is in progress");
            serviceChannel.setSound(null, null);
            serviceChannel.enableVibration(false);
            serviceChannel.setShowBadge(false);
            serviceChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            serviceChannel.setBypassDnd(true); // Calls bypass Do-Not-Disturb like WhatsApp
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(serviceChannel);
            }
        }
    }
}
