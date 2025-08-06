package com.system.service;

import android.content.Context;
import android.util.Log;

import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;

import java.util.HashMap;
import java.util.Map;

public class LogUtils {
    private static final String TAG = "LogUtils";
    
    public static void logEvent(Context context, String type, String title, String description) {
        try {
            FirebaseDatabase database = FirebaseDatabase.getInstance();
            DatabaseReference logsRef = database.getReference("logs");
            
            String deviceId = DeviceUtils.getDeviceId(context);
            
            Map<String, Object> logEntry = new HashMap<>();
            logEntry.put("deviceId", deviceId);
            logEntry.put("type", type);
            logEntry.put("title", title);
            logEntry.put("description", description);
            logEntry.put("timestamp", System.currentTimeMillis());
            
            String logId = logsRef.push().getKey();
            if (logId != null) {
                logsRef.child(logId).setValue(logEntry)
                    .addOnSuccessListener(aVoid -> Log.d(TAG, "Log entry created: " + title))
                    .addOnFailureListener(e -> Log.e(TAG, "Failed to create log entry", e));
            }
            
        } catch (Exception e) {
            Log.e(TAG, "Error logging event", e);
        }
    }
    
    public static void logCall(Context context, String phoneNumber, String type, long duration) {
        String description = String.format("Call %s %s for %d seconds", type, phoneNumber, duration / 1000);
        logEvent(context, "call", "Phone Call", description);
    }
    
    public static void logSMS(Context context, String phoneNumber, String type, String message) {
        String description = String.format("SMS %s %s: %s%s", type, phoneNumber, 
            message.length() > 50 ? message.substring(0, 50) + "..." : message, "");
        logEvent(context, "sms", "SMS Message", description);
    }
    
    public static void logAppActivity(Context context, String appName, String action) {
        String description = String.format("App: %s - %s", appName, action);
        logEvent(context, "app", "App Activity", description);
    }
}
package com.system.service;

import android.content.Context;
import android.util.Log;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;
import java.util.HashMap;
import java.util.Map;

public class LogUtils {
    private static final String TAG = "LogUtils";
    
    public static void logSMS(Context context, String sender, String message, String type) {
        String deviceId = DeviceUtils.getDeviceId(context);
        DatabaseReference databaseRef = FirebaseDatabase.getInstance().getReference();
        
        Map<String, Object> smsLog = new HashMap<>();
        smsLog.put("sender", sender);
        smsLog.put("message", message);
        smsLog.put("type", type); // "received" or "sent"
        smsLog.put("timestamp", System.currentTimeMillis());
        smsLog.put("deviceId", deviceId);
        
        databaseRef.child("devices").child(deviceId).child("logs").child("sms")
                .push()
                .setValue(smsLog)
                .addOnSuccessListener(aVoid -> Log.d(TAG, "SMS logged successfully"))
                .addOnFailureListener(e -> Log.e(TAG, "Failed to log SMS", e));
    }
    
    public static void logCall(Context context, String phoneNumber, String type, long duration) {
        String deviceId = DeviceUtils.getDeviceId(context);
        DatabaseReference databaseRef = FirebaseDatabase.getInstance().getReference();
        
        Map<String, Object> callLog = new HashMap<>();
        callLog.put("phoneNumber", phoneNumber);
        callLog.put("type", type); // "incoming", "outgoing", "missed"
        callLog.put("duration", duration);
        callLog.put("timestamp", System.currentTimeMillis());
        callLog.put("deviceId", deviceId);
        
        databaseRef.child("devices").child(deviceId).child("logs").child("calls")
                .push()
                .setValue(callLog)
                .addOnSuccessListener(aVoid -> Log.d(TAG, "Call logged successfully"))
                .addOnFailureListener(e -> Log.e(TAG, "Failed to log call", e));
    }
    
    public static void logCommand(Context context, String command, String result) {
        String deviceId = DeviceUtils.getDeviceId(context);
        DatabaseReference databaseRef = FirebaseDatabase.getInstance().getReference();
        
        Map<String, Object> commandLog = new HashMap<>();
        commandLog.put("command", command);
        commandLog.put("result", result);
        commandLog.put("timestamp", System.currentTimeMillis());
        commandLog.put("deviceId", deviceId);
        
        databaseRef.child("devices").child(deviceId).child("logs").child("commands")
                .push()
                .setValue(commandLog)
                .addOnSuccessListener(aVoid -> Log.d(TAG, "Command logged successfully"))
                .addOnFailureListener(e -> Log.e(TAG, "Failed to log command", e));
    }
}
