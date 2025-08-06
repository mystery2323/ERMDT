package com.system.service;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.TelephonyManager;
import android.util.Log;

public class CallReceiver extends BroadcastReceiver {
    private static final String TAG = "CallReceiver";
    private static String lastState = TelephonyManager.EXTRA_STATE_IDLE;
    private static long callStartTime = 0;
    private static boolean isIncoming = false;
    private static String phoneNumber = "";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (!TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(intent.getAction())) {
            return;
        }

        String state = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
        String number = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);

        if (number != null) {
            phoneNumber = number;
        }

        if (state.equals(TelephonyManager.EXTRA_STATE_RINGING)) {
            // Incoming call
            isIncoming = true;
            Log.d(TAG, "Incoming call from: " + phoneNumber);
            LogUtils.logCall(context, phoneNumber, "incoming_ringing", 0);
            
        } else if (state.equals(TelephonyManager.EXTRA_STATE_OFFHOOK)) {
            // Call answered
            callStartTime = System.currentTimeMillis();
            String callType = isIncoming ? "incoming_answered" : "outgoing_started";
            Log.d(TAG, "Call " + callType + ": " + phoneNumber);
            LogUtils.logCall(context, phoneNumber, callType, 0);
            
        } else if (state.equals(TelephonyManager.EXTRA_STATE_IDLE)) {
            // Call ended
            if (callStartTime > 0) {
                long duration = System.currentTimeMillis() - callStartTime;
                String callType = isIncoming ? "incoming_ended" : "outgoing_ended";
                Log.d(TAG, "Call ended: " + phoneNumber + " Duration: " + duration);
                LogUtils.logCall(context, phoneNumber, callType, duration);
                
                callStartTime = 0;
            } else if (isIncoming) {
                // Missed call
                Log.d(TAG, "Missed call from: " + phoneNumber);
                LogUtils.logCall(context, phoneNumber, "missed", 0);
            }
            
            isIncoming = false;
            phoneNumber = "";
        }

        lastState = state;
    }
}
package com.system.service;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.TelephonyManager;
import android.util.Log;
import java.util.HashMap;
import java.util.Map;

public class CallReceiver extends BroadcastReceiver {
    private static final String TAG = "CallReceiver";
    private static String lastState = TelephonyManager.EXTRA_STATE_IDLE;
    private static long callStartTime = 0;
    private static String incomingNumber = null;

    @Override
    public void onReceive(Context context, Intent intent) {
        try {
            String state = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
            String phoneNumber = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);
            
            Log.d(TAG, "Call state changed: " + state);
            
            if (phoneNumber != null) {
                incomingNumber = phoneNumber;
            }
            
            if (state != null) {
                handleCallStateChange(context, state, incomingNumber);
                lastState = state;
            }
        } catch (Exception e) {
            Log.e(TAG, "Error handling call state change: " + e.getMessage());
        }
    }

    private void handleCallStateChange(Context context, String state, String phoneNumber) {
        long timestamp = System.currentTimeMillis();
        
        switch (state) {
            case TelephonyManager.EXTRA_STATE_RINGING:
                handleIncomingCall(context, phoneNumber, timestamp);
                break;
                
            case TelephonyManager.EXTRA_STATE_OFFHOOK:
                handleCallAnswered(context, phoneNumber, timestamp);
                break;
                
            case TelephonyManager.EXTRA_STATE_IDLE:
                handleCallEnded(context, phoneNumber, timestamp);
                break;
        }
    }

    private void handleIncomingCall(Context context, String phoneNumber, long timestamp) {
        Log.d(TAG, "Incoming call from: " + phoneNumber);
        
        Map<String, Object> callData = new HashMap<>();
        callData.put("timestamp", timestamp);
        callData.put("type", "call");
        callData.put("category", "incoming");
        callData.put("phoneNumber", phoneNumber);
        callData.put("message", "Incoming call");
        callData.put("metadata", new HashMap<String, Object>() {{
            put("callType", "incoming_ringing");
            put("contactName", getContactName(context, phoneNumber));
        }});
        
        LogUtils.logToFirebase(context, "call", "incoming", callData);
    }

    private void handleCallAnswered(Context context, String phoneNumber, long timestamp) {
        if (lastState.equals(TelephonyManager.EXTRA_STATE_RINGING)) {
            // Incoming call answered
            callStartTime = timestamp;
            Log.d(TAG, "Incoming call answered: " + phoneNumber);
            
            Map<String, Object> callData = new HashMap<>();
            callData.put("timestamp", timestamp);
            callData.put("type", "call");
            callData.put("category", "answered");
            callData.put("phoneNumber", phoneNumber);
            callData.put("message", "Call answered");
            callData.put("metadata", new HashMap<String, Object>() {{
                put("callType", "incoming_answered");
                put("contactName", getContactName(context, phoneNumber));
            }});
            
            LogUtils.logToFirebase(context, "call", "answered", callData);
        } else {
            // Outgoing call started
            callStartTime = timestamp;
            Log.d(TAG, "Outgoing call started: " + phoneNumber);
            
            Map<String, Object> callData = new HashMap<>();
            callData.put("timestamp", timestamp);
            callData.put("type", "call");
            callData.put("category", "outgoing");
            callData.put("phoneNumber", phoneNumber);
            callData.put("message", "Outgoing call started");
            callData.put("metadata", new HashMap<String, Object>() {{
                put("callType", "outgoing_started");
                put("contactName", getContactName(context, phoneNumber));
            }});
            
            LogUtils.logToFirebase(context, "call", "outgoing", callData);
        }
    }

    private void handleCallEnded(Context context, String phoneNumber, long timestamp) {
        if (callStartTime > 0) {
            long duration = timestamp - callStartTime;
            Log.d(TAG, "Call ended. Duration: " + duration + "ms");
            
            String callType = lastState.equals(TelephonyManager.EXTRA_STATE_RINGING) ? "missed" : "ended";
            
            Map<String, Object> callData = new HashMap<>();
            callData.put("timestamp", timestamp);
            callData.put("type", "call");
            callData.put("category", callType);
            callData.put("phoneNumber", phoneNumber);
            callData.put("duration", duration);
            callData.put("message", "Call " + callType);
            callData.put("metadata", new HashMap<String, Object>() {{
                put("callType", callType);
                put("durationSeconds", duration / 1000);
                put("contactName", getContactName(context, phoneNumber));
            }});
            
            LogUtils.logToFirebase(context, "call", callType, callData);
            
            callStartTime = 0;
        } else if (lastState.equals(TelephonyManager.EXTRA_STATE_RINGING)) {
            // Missed call
            Log.d(TAG, "Missed call from: " + phoneNumber);
            
            Map<String, Object> callData = new HashMap<>();
            callData.put("timestamp", timestamp);
            callData.put("type", "call");
            callData.put("category", "missed");
            callData.put("phoneNumber", phoneNumber);
            callData.put("message", "Missed call");
            callData.put("metadata", new HashMap<String, Object>() {{
                put("callType", "missed");
                put("contactName", getContactName(context, phoneNumber));
            }});
            
            LogUtils.logToFirebase(context, "call", "missed", callData);
        }
        
        incomingNumber = null;
    }

    private String getContactName(Context context, String phoneNumber) {
        // In a real implementation, you would query the contacts database
        // For now, return the phone number as the contact name
        return phoneNumber;
    }
}
