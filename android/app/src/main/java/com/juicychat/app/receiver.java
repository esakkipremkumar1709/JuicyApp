package com.juicychat.app;

import android.content.Context;
import android.content.ContentResolver;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.util.Log;

/**
 * Helper class to manage playing the device's default ringtone for incoming calls
 * natively instead of playing reciver.mp3 through the WebView audio element.
 */
public class receiver {

    private static final String TAG = "ReceiverRingtone";

    private static MediaPlayer ringtonePlayer = null;
    private static Ringtone systemRingtone = null;
    private static AudioFocusRequest focusRequest = null;
    private static AudioManager.OnAudioFocusChangeListener audioFocusChangeListener = null;
    private static Context applicationContext = null;

    private static android.os.Handler timeoutHandler = new android.os.Handler(android.os.Looper.getMainLooper());
    private static Runnable timeoutRunnable = null;

    /**
     * Start playing phone's incoming call ringtone natively (reciver.mp3 by default).
     */
    public static synchronized void start(Context context) {
        start(context, null);
    }

    /**
     * Start playing incoming call ringtone natively with optional custom ringtone path.
     */
    public static synchronized void start(Context context, String customRingtonePath) {
        if (context == null) return;
        final Context appContext = context.getApplicationContext();
        applicationContext = appContext;

        try {
            if (timeoutRunnable != null) {
                timeoutHandler.removeCallbacks(timeoutRunnable);
            }
            timeoutRunnable = () -> stop(appContext);
            timeoutHandler.postDelayed(timeoutRunnable, 45000); // 45-second safety timeout

            playRingtoneNatively(appContext, customRingtonePath);
        } catch (Exception e) {
            Log.e(TAG, "Error starting receiver ringtone", e);
        }
    }

    /**
     * Stop and release native MediaPlayer / Ringtone and abandon audio focus.
     */
    public static synchronized void stop(Context context) {
        try {
            if (timeoutRunnable != null) {
                timeoutHandler.removeCallbacks(timeoutRunnable);
                timeoutRunnable = null;
            }
            stopRingtoneNatively();
            Context ctx = (context != null) ? context.getApplicationContext() : applicationContext;
            if (ctx != null) {
                AudioManager audioManager = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
                if (audioManager != null) {
                    abandonAudioFocus(audioManager);
                }
            }
            Log.d(TAG, "[CALL-AUDIO] Receiver ringtone stopped and audio focus abandoned");
        } catch (Exception e) {
            Log.e(TAG, "Error stopping receiver ringtone", e);
        }
    }

    /**
     * Start native ringtone playback.
     * Priority 1: Custom ringtone file path if provided
     * Priority 2: reciver.mp3 (Default Juicy incoming call ringtone)
     * Priority 3: Fallback to system ringtone
     */
    private static void playRingtoneNatively(Context context, String customRingtonePath) {
        stopRingtoneNatively();
        try {
            AudioManager audioManager = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
            if (audioManager != null) {
                if (audioManager.getRingerMode() == AudioManager.RINGER_MODE_SILENT) {
                    Log.d(TAG, "Device in silent mode — suppressing ringtone audio");
                    return;
                }
                requestAudioFocus(audioManager);
            }

            AudioAttributes attributes = null;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                attributes = new AudioAttributes.Builder()
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                        .setFlags(AudioAttributes.FLAG_AUDIBILITY_ENFORCED)
                        .build();
            }

            boolean started = false;

            // Strategy 1: Custom ringtone from device storage if specified
            if (customRingtonePath != null && !customRingtonePath.trim().isEmpty()) {
                try {
                    ringtonePlayer = new MediaPlayer();
                    if (attributes != null) {
                        ringtonePlayer.setAudioAttributes(attributes);
                    } else {
                        ringtonePlayer.setAudioStreamType(AudioManager.STREAM_RING);
                    }

                    if (customRingtonePath.startsWith("content://") || customRingtonePath.startsWith("file://")) {
                        ringtonePlayer.setDataSource(context, Uri.parse(customRingtonePath));
                    } else {
                        ringtonePlayer.setDataSource(customRingtonePath);
                    }
                    ringtonePlayer.prepare();
                    ringtonePlayer.setLooping(true);
                    ringtonePlayer.setVolume(1.0f, 1.0f);
                    ringtonePlayer.start();
                    started = true;
                    Log.d(TAG, "Native MediaPlayer playing custom ringtone: " + customRingtonePath);
                } catch (Exception e) {
                    Log.w(TAG, "MediaPlayer failed on custom path (" + e.getMessage() + "), falling back to default reciver.mp3...");
                    if (ringtonePlayer != null) {
                        try { ringtonePlayer.reset(); ringtonePlayer.release(); } catch (Exception ignored) {}
                        ringtonePlayer = null;
                    }
                }
            }

            // Strategy 2: Default ringtone — reciver.mp3 from raw resources
            if (!started) {
                // Method A: Standard MediaPlayer.create(context, R.raw.reciver)
                try {
                    ringtonePlayer = MediaPlayer.create(context, R.raw.reciver);
                    if (ringtonePlayer == null) {
                        ringtonePlayer = MediaPlayer.create(context, R.raw.receiver);
                    }

                    if (ringtonePlayer != null) {
                        if (attributes != null) {
                            ringtonePlayer.setAudioAttributes(attributes);
                        } else {
                            ringtonePlayer.setAudioStreamType(AudioManager.STREAM_RING);
                        }
                        ringtonePlayer.setLooping(true);
                        ringtonePlayer.setVolume(1.0f, 1.0f);
                        ringtonePlayer.start();
                        started = true;
                        Log.d(TAG, "Native MediaPlayer.create() successfully playing default reciver.mp3");
                    }
                } catch (Exception e1) {
                    Log.w(TAG, "MediaPlayer.create failed (" + e1.getMessage() + "), trying AssetFileDescriptor...");
                    if (ringtonePlayer != null) {
                        try { ringtonePlayer.reset(); ringtonePlayer.release(); } catch (Exception ignored) {}
                        ringtonePlayer = null;
                    }
                }

                // Method B: AssetFileDescriptor with afd.close() AFTER prepare()!
                if (!started) {
                    AssetFileDescriptor afd = null;
                    try {
                        try {
                            afd = context.getResources().openRawResourceFd(R.raw.reciver);
                        } catch (Exception ignored) {
                            try {
                                afd = context.getResources().openRawResourceFd(R.raw.receiver);
                            } catch (Exception ignored2) {}
                        }

                        if (afd != null) {
                            ringtonePlayer = new MediaPlayer();
                            if (attributes != null) {
                                ringtonePlayer.setAudioAttributes(attributes);
                            } else {
                                ringtonePlayer.setAudioStreamType(AudioManager.STREAM_RING);
                            }
                            ringtonePlayer.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                            ringtonePlayer.prepare(); // Prepare MUST run before closing afd!
                            try { afd.close(); } catch (Exception ignored) {}
                            ringtonePlayer.setLooping(true);
                            ringtonePlayer.setVolume(1.0f, 1.0f);
                            ringtonePlayer.start();
                            started = true;
                            Log.d(TAG, "Native MediaPlayer playing default reciver.mp3 from raw resource fd");
                        }
                    } catch (Exception e2) {
                        if (afd != null) { try { afd.close(); } catch (Exception ignored) {} }
                        Log.w(TAG, "MediaPlayer failed on raw afd (" + e2.getMessage() + "), trying URI...");
                        if (ringtonePlayer != null) {
                            try { ringtonePlayer.reset(); ringtonePlayer.release(); } catch (Exception ignored) {}
                            ringtonePlayer = null;
                        }
                    }
                }

                // Method C: Uri data source using canonical android.resource://[package]/raw/reciver
                if (!started) {
                    try {
                        Uri rawUri = Uri.parse("android.resource://" + context.getPackageName() + "/raw/reciver");
                        ringtonePlayer = new MediaPlayer();
                        if (attributes != null) {
                            ringtonePlayer.setAudioAttributes(attributes);
                        } else {
                            ringtonePlayer.setAudioStreamType(AudioManager.STREAM_RING);
                        }
                        ringtonePlayer.setDataSource(context, rawUri);
                        ringtonePlayer.prepare();
                        ringtonePlayer.setLooping(true);
                        ringtonePlayer.setVolume(1.0f, 1.0f);
                        ringtonePlayer.start();
                        started = true;
                        Log.d(TAG, "Native MediaPlayer playing default reciver.mp3 via URI");
                    } catch (Exception e3) {
                        Log.w(TAG, "MediaPlayer failed on URI (" + e3.getMessage() + "), falling back to system ringtone...");
                        if (ringtonePlayer != null) {
                            try { ringtonePlayer.reset(); ringtonePlayer.release(); } catch (Exception ignored) {}
                            ringtonePlayer = null;
                        }
                    }
                }
            }

            // Strategy 3: Fallback to phone's system ringtone URI
            Uri ringtoneUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
            Uri actualUri = RingtoneManager.getActualDefaultRingtoneUri(context, RingtoneManager.TYPE_RINGTONE);

            if (!started && actualUri != null) {
                try {
                    ringtonePlayer = new MediaPlayer();
                    if (attributes != null) {
                        ringtonePlayer.setAudioAttributes(attributes);
                    } else {
                        ringtonePlayer.setAudioStreamType(AudioManager.STREAM_RING);
                    }
                    ringtonePlayer.setDataSource(context, actualUri);
                    ringtonePlayer.prepare();
                    ringtonePlayer.setLooping(true);
                    ringtonePlayer.setVolume(1.0f, 1.0f);
                    ringtonePlayer.start();
                    started = true;
                    Log.d(TAG, "Native MediaPlayer fallback playing actual ringtone: " + actualUri);
                } catch (Exception e) {
                    Log.w(TAG, "MediaPlayer failed on actualUri (" + e.getMessage() + "), trying defaultUri...");
                    if (ringtonePlayer != null) {
                        try { ringtonePlayer.reset(); ringtonePlayer.release(); } catch (Exception ignored) {}
                        ringtonePlayer = null;
                    }
                }
            }

            if (!started && ringtoneUri != null) {
                try {
                    ringtonePlayer = new MediaPlayer();
                    if (attributes != null) {
                        ringtonePlayer.setAudioAttributes(attributes);
                    } else {
                        ringtonePlayer.setAudioStreamType(AudioManager.STREAM_RING);
                    }
                    ringtonePlayer.setDataSource(context, ringtoneUri);
                    ringtonePlayer.prepare();
                    ringtonePlayer.setLooping(true);
                    ringtonePlayer.setVolume(1.0f, 1.0f);
                    ringtonePlayer.start();
                    started = true;
                    Log.d(TAG, "Native MediaPlayer fallback playing default ringtone: " + ringtoneUri);
                } catch (Exception e) {
                    Log.w(TAG, "MediaPlayer failed on defaultUri (" + e.getMessage() + "), falling back to Ringtone class...");
                    if (ringtonePlayer != null) {
                        try { ringtonePlayer.reset(); ringtonePlayer.release(); } catch (Exception ignored) {}
                        ringtonePlayer = null;
                    }
                }
            }

            // Strategy 3: Android Ringtone class (works universally without storage permissions)
            if (!started) {
                Uri targetUri = (actualUri != null) ? actualUri : ringtoneUri;
                systemRingtone = RingtoneManager.getRingtone(context, targetUri);
                if (systemRingtone == null && ringtoneUri != null) {
                    systemRingtone = RingtoneManager.getRingtone(context, ringtoneUri);
                }
                if (systemRingtone != null) {
                    if (attributes != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                        systemRingtone.setAudioAttributes(attributes);
                    } else {
                        systemRingtone.setStreamType(AudioManager.STREAM_RING);
                    }
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                        systemRingtone.setLooping(true);
                    }
                    systemRingtone.play();
                    started = true;
                    Log.d(TAG, "android.media.Ringtone playing phone ringtone successfully.");
                } else {
                    Log.e(TAG, "Failed to resolve system ringtone via RingtoneManager");
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Failed to start native receiver ringtone player", e);
        }
    }

    /**
     * Stop and release native MediaPlayer and Ringtone.
     */
    private static void stopRingtoneNatively() {
        if (ringtonePlayer != null) {
            try {
                if (ringtonePlayer.isPlaying()) {
                    ringtonePlayer.stop();
                }
                ringtonePlayer.reset();
                ringtonePlayer.release();
                Log.d(TAG, "Native receiver ringtone player stopped and released.");
            } catch (Exception e) {
                Log.e(TAG, "Error releasing native receiver ringtone player", e);
            }
            ringtonePlayer = null;
        }

        if (systemRingtone != null) {
            try {
                if (systemRingtone.isPlaying()) {
                    systemRingtone.stop();
                }
                Log.d(TAG, "System ringtone stopped.");
            } catch (Exception e) {
                Log.e(TAG, "Error stopping system ringtone", e);
            }
            systemRingtone = null;
        }
    }

    private static void requestAudioFocus(AudioManager audioManager) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                        .setAudioAttributes(new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                                .build())
                        .setAcceptsDelayedFocusGain(false)
                        .setOnAudioFocusChangeListener(focusChange -> Log.d(TAG, "AudioFocus change: " + focusChange))
                        .build();
                audioManager.requestAudioFocus(focusRequest);
            } else {
                audioFocusChangeListener = focusChange -> Log.d(TAG, "AudioFocus change: " + focusChange);
                audioManager.requestAudioFocus(
                        audioFocusChangeListener,
                        AudioManager.STREAM_RING,
                        AudioManager.AUDIOFOCUS_GAIN_TRANSIENT
                );
            }
        } catch (Exception e) {
            Log.e(TAG, "Error requesting audio focus", e);
        }
    }

    private static void abandonAudioFocus(AudioManager audioManager) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusRequest != null) {
                audioManager.abandonAudioFocusRequest(focusRequest);
                focusRequest = null;
            } else if (audioManager != null && audioFocusChangeListener != null) {
                audioManager.abandonAudioFocus(audioFocusChangeListener);
                audioFocusChangeListener = null;
            }
        } catch (Exception e) {
            Log.e(TAG, "Error abandoning audio focus", e);
        }
    }
}
