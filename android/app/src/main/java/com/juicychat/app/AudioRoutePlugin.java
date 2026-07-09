package com.juicychat.app;

import android.content.Context;
import android.media.AudioManager;
import android.app.NotificationManager;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.List;
import java.util.Set;
import java.util.HashSet;
import android.content.SharedPreferences;

import android.content.ContentValues;
import android.content.ContentResolver;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

import android.app.NotificationChannel;
import android.app.PendingIntent;
import android.content.Intent;
import androidx.core.app.NotificationCompat;
import androidx.core.content.FileProvider;

@CapacitorPlugin(name = "AudioRoute")
public class AudioRoutePlugin extends Plugin {

    @PluginMethod
    public void setSpeakerphoneOn(PluginCall call) {
        Boolean playOnSpeaker = call.getBoolean("playOnSpeaker", true);
        if (playOnSpeaker == null) {
            playOnSpeaker = true;
        }
        Context context = getContext();
        AudioManager audioManager = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
        if (audioManager != null) {
            try {
                if (playOnSpeaker) {
                    audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
                    audioManager.setSpeakerphoneOn(true);
                } else {
                    audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
                    audioManager.setSpeakerphoneOn(false);
                }
                JSObject ret = new JSObject();
                ret.put("success", true);
                ret.put("mode", playOnSpeaker ? "speaker" : "earpiece");
                call.resolve(ret);
            } catch (Exception e) {
                call.reject(e.getMessage());
            }
        } else {
            call.reject("AudioManager not available");
        }
    }

    @PluginMethod
    public void getSpeakerphoneStatus(PluginCall call) {
        Context context = getContext();
        AudioManager audioManager = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
        if (audioManager != null) {
            JSObject ret = new JSObject();
            ret.put("isSpeakerphoneOn", audioManager.isSpeakerphoneOn());
            ret.put("mode", audioManager.getMode());
            call.resolve(ret);
        } else {
            call.reject("AudioManager not available");
        }
    }

    @PluginMethod
    public void getCallLaunchIntent(PluginCall call) {
        JSObject intentData = MainActivity.getLastCallIntent();
        if (intentData != null) {
            call.resolve(intentData);
        } else {
            JSObject ret = new JSObject();
            ret.put("isCall", false);
            call.resolve(ret);
        }
    }

    @PluginMethod
    public void dismissNotification(PluginCall call) {
        String idStr = call.getString("id");
        Context context = getContext();
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) {
            try {
                if (idStr != null) {
                    int notificationId = Integer.parseInt(idStr);
                    manager.cancel(notificationId);
                    Log.d("AudioRoute", "Cancelled notification: " + notificationId);
                } else {
                    manager.cancelAll();
                    Log.d("AudioRoute", "Cancelled all notifications");
                }
                JSObject ret = new JSObject();
                ret.put("success", true);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject(e.getMessage());
            }
        } else {
            call.reject("NotificationManager not available");
        }
    }

    @PluginMethod
    public void saveFileToDownloads(PluginCall call) {
        String base64Data = call.getString("base64Data");
        String fileName = call.getString("fileName");
        String mimeType = call.getString("mimeType");

        if (base64Data == null || fileName == null) {
            call.reject("base64Data and fileName are required");
            return;
        }

        try {
            if (base64Data.contains(";base64,")) {
                base64Data = base64Data.split(";base64,")[1];
            }
            byte[] fileBytes = Base64.decode(base64Data, Base64.DEFAULT);

            Context context = getContext();
            Uri fileUri = null;

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
                values.put(MediaStore.Downloads.MIME_TYPE, mimeType != null ? mimeType : "application/octet-stream");
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);

                ContentResolver resolver = context.getContentResolver();
                Uri collection = MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
                fileUri = resolver.insert(collection, values);

                if (fileUri != null) {
                    try (OutputStream os = resolver.openOutputStream(fileUri)) {
                        if (os != null) {
                            os.write(fileBytes);
                            os.flush();
                        }
                    }
                }
            } else {
                File downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!downloadsDir.exists()) {
                    downloadsDir.mkdirs();
                }
                File file = new File(downloadsDir, fileName);
                try (FileOutputStream fos = new FileOutputStream(file)) {
                    fos.write(fileBytes);
                    fos.flush();
                }
                try {
                    fileUri = FileProvider.getUriForFile(context, context.getPackageName() + ".fileprovider", file);
                } catch (Exception e) {
                    fileUri = Uri.fromFile(file);
                }
            }

            if (fileUri != null) {
                // Send download completed notification
                sendDownloadNotification(context, fileName, fileUri, mimeType);

                JSObject ret = new JSObject();
                ret.put("success", true);
                ret.put("uri", fileUri.toString());
                call.resolve(ret);
            } else {
                call.reject("Could not create file URI");
            }
        } catch (Exception e) {
            Log.e("AudioRoute", "Failed to save file to Downloads", e);
            call.reject(e.getMessage());
        }
    }

    private void sendDownloadNotification(Context context, String fileName, Uri fileUri, String mimeType) {
        String channelId = "downloads_channel";
        String channelName = "File Downloads";
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);

        if (manager != null) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                NotificationChannel channel = new NotificationChannel(
                        channelId, channelName,
                        NotificationManager.IMPORTANCE_DEFAULT
                );
                channel.setDescription("Notifications for file downloads");
                manager.createNotificationChannel(channel);
            }

            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(fileUri, mimeType != null ? mimeType : "*/*");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

            PendingIntent pendingIntent;
            int requestCode = (int) System.currentTimeMillis();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                pendingIntent = PendingIntent.getActivity(
                        context, requestCode, intent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                );
            } else {
                pendingIntent = PendingIntent.getActivity(
                        context, requestCode, intent,
                        PendingIntent.FLAG_UPDATE_CURRENT
                );
            }

            NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
                    .setSmallIcon(android.R.drawable.stat_sys_download_done)
                    .setContentTitle("Download Complete")
                    .setContentText(fileName)
                    .setAutoCancel(true)
                    .setContentIntent(pendingIntent)
                    .setPriority(NotificationCompat.PRIORITY_DEFAULT);

            manager.notify((int) (System.currentTimeMillis() % Integer.MAX_VALUE), builder.build());
        }
    }

    @PluginMethod
    public void setLockedContacts(PluginCall call) {
        JSArray contacts = call.getArray("contacts");
        if (contacts == null) {
            call.reject("contacts array is required");
            return;
        }
        try {
            List<String> list = contacts.toList();
            Context context = getContext();
            SharedPreferences sharedPref = context.getSharedPreferences("JuicyAppPrefs", Context.MODE_PRIVATE);
            SharedPreferences.Editor editor = sharedPref.edit();
            Set<String> set = new HashSet<>(list);
            editor.putStringSet("lockedContacts", set);
            editor.apply();

            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
            Log.d("AudioRoute", "Updated locked contacts in SharedPreferences: " + set.toString());
        } catch (Exception e) {
            Log.e("AudioRoute", "Error updating locked contacts", e);
            call.reject(e.getMessage());
        }
    }
}
