package com.system.service;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import java.util.HashMap;
import java.util.Map;

public class DeviceMonitorService extends Service {
    private static final String TAG = "DeviceMonitorService";
    private static final String CHANNEL_ID = "ERMDT_SERVICE_CHANNEL";
    private static final int NOTIFICATION_ID = 1;
    private static final long UPDATE_INTERVAL = 60000; // 1 minute

    private Handler handler;
    private Runnable updateRunnable;

    @Override
    public void onCreate() {
        super.onCreate();
        Log.d(TAG, "Service created");

        createNotificationChannel();

        handler = new Handler();
        updateRunnable = new Runnable() {
            @Override
            public void run() {
                updateDeviceStatus();
                handler.postDelayed(this, UPDATE_INTERVAL);
            }
        };
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Log.d(TAG, "Service started");

        // Start foreground service
        startForeground(NOTIFICATION_ID, createNotification());

        // Start periodic updates
        handler.post(updateRunnable);

        // Initialize monitors
        initializeMonitors();

        return START_STICKY; // Restart if killed
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        Log.d(TAG, "Service destroyed");
        if (handler != null && updateRunnable != null) {
            handler.removeCallbacks(updateRunnable);
        }
        updateDeviceStatus("offline");
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "ERMDT Service",
                NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("ERMDT Background Service");

            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    private Notification createNotification() {
        return new NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("ERMDT Service")
            .setContentText("Device monitoring active")
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setOngoing(true)
            .build();
    }

    private void updateDeviceStatus() {
        updateDeviceStatus("online");
    }

    private void updateDeviceStatus(String status) {
        try {
            FirebaseDatabase database = FirebaseDatabase.getInstance();
            DatabaseReference devicesRef = database.getReference("devices");

            String deviceId = DeviceUtils.getDeviceId(this);

            Map<String, Object> updates = new HashMap<>();
            updates.put("lastSeen", System.currentTimeMillis());
            updates.put("batteryLevel", DeviceUtils.getBatteryLevel(this));
            updates.put("status", status);

            devicesRef.child(deviceId).updateChildren(updates)
                .addOnSuccessListener(aVoid -> Log.d(TAG, "Device status updated"))
                .addOnFailureListener(e -> Log.e(TAG, "Failed to update device status", e));

        } catch (Exception e) {
            Log.e(TAG, "Error updating device status", e);
        }
    }

    private void initializeMonitors() {
        // Initialize monitors
        LogUtils.logEvent(this, "system", "Service Started", "ERMDT service started successfully");
    }
}