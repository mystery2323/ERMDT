package com.system.service;

import android.content.Context;
import android.util.Log;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import java.util.HashMap;
import java.util.Map;

public class LogUtils {
    private static final String TAG = "LogUtils";

    public static void logToFirebase(Context context, String type, String data) {
        try {
            String deviceId = DeviceUtils.getDeviceId(context);
            DatabaseReference ref = FirebaseDatabase.getInstance().getReference();

            Map<String, Object> logData = new HashMap<>();
            logData.put("type", type);
            logData.put("data", data);
            logData.put("timestamp", System.currentTimeMillis());
            logData.put("deviceId", deviceId);

            ref.child("devices")
               .child(deviceId)
               .child("logs")
               .push()
               .setValue(logData);

            Log.d(TAG, "Log entry created: " + type);
        } catch (Exception e) {
            Log.e(TAG, "Error logging to Firebase", e);
        }
    }

    public static void logSMS(Context context, String phoneNumber, String message) {
        try {
            DatabaseReference ref = FirebaseDatabase.getInstance().getReference()
                    .child("devices")
                    .child(DeviceUtils.getDeviceId(context))
                    .child("sms_logs")
                    .push();

            Map<String, Object> smsData = new HashMap<>();
            smsData.put("phone_number", phoneNumber);
            smsData.put("message", message);
            smsData.put("timestamp", System.currentTimeMillis());
            smsData.put("encrypted", true);

            ref.setValue(smsData);
        } catch (Exception e) {
            Log.e(TAG, "Error logging SMS: " + e.getMessage());
        }
    }

    public static void logSMS(Context context, String phoneNumber, String message, String type) {
        try {
            DatabaseReference ref = FirebaseDatabase.getInstance().getReference()
                    .child("devices")
                    .child(DeviceUtils.getDeviceId(context))
                    .child("sms_logs")
                    .push();

            Map<String, Object> smsData = new HashMap<>();
            smsData.put("phone_number", phoneNumber);
            smsData.put("message", message);
            smsData.put("type", type);
            smsData.put("timestamp", System.currentTimeMillis());
            smsData.put("encrypted", true);

            ref.setValue(smsData);
        } catch (Exception e) {
            Log.e(TAG, "Error logging SMS: " + e.getMessage());
        }
    }

    public static void logCall(Context context, String phoneNumber, String type, long duration) {
        try {
            DatabaseReference ref = FirebaseDatabase.getInstance().getReference()
                    .child("devices")
                    .child(DeviceUtils.getDeviceId(context))
                    .child("call_logs")
                    .push();

            Map<String, Object> callData = new HashMap<>();
            callData.put("phone_number", phoneNumber);
            callData.put("type", type);
            callData.put("duration", duration);
            callData.put("timestamp", System.currentTimeMillis());
            callData.put("encrypted", true);

            ref.setValue(callData);
        } catch (Exception e) {
            Log.e(TAG, "Error logging call: " + e.getMessage());
        }
    }

    public static void logEvent(Context context, String category, String action, String description) {
        try {
            DatabaseReference ref = FirebaseDatabase.getInstance().getReference()
                    .child("devices")
                    .child(DeviceUtils.getDeviceId(context))
                    .child("event_logs")
                    .push();

            Map<String, Object> eventData = new HashMap<>();
            eventData.put("category", category);
            eventData.put("action", action);
            eventData.put("description", description);
            eventData.put("timestamp", System.currentTimeMillis());

            ref.setValue(eventData);
        } catch (Exception e) {
            Log.e(TAG, "Error logging event: " + e.getMessage());
        }
    }
}