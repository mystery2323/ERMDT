package com.system.service;

import android.content.Context;
import android.util.Log;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import java.util.HashMap;
import java.util.Map;

public class CallMonitor {
    private static final String TAG = "CallMonitor";
    private Context context;
    private DatabaseReference databaseRef;

    public CallMonitor(Context context) {
        this.context = context;
        this.databaseRef = FirebaseDatabase.getInstance().getReference();
    }

    public void logCallEvent(String phoneNumber, String callType, long timestamp) {
        try {
            String deviceId = DeviceUtils.getDeviceId(context);

            Map<String, Object> callData = new HashMap<>();
            callData.put("phoneNumber", phoneNumber);
            callData.put("callType", callType);
            callData.put("timestamp", timestamp);
            callData.put("deviceId", deviceId);

            databaseRef.child("devices")
                    .child(deviceId)
                    .child("call_logs")
                    .push()
                    .setValue(callData);

            Log.d(TAG, "Call event logged: " + callType + " - " + phoneNumber);
        } catch (Exception e) {
            Log.e(TAG, "Error logging call event", e);
        }
    }

    public void startMonitoring() {
        Log.d(TAG, "Call monitoring started");
        // Additional monitoring logic can be added here
    }

    public void stopMonitoring() {
        Log.d(TAG, "Call monitoring stopped");
        // Cleanup logic can be added here
    }
}