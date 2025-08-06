package com.system.service;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.database.Cursor;
import android.provider.CallLog;
import android.telephony.TelephonyManager;
import android.util.Log;

public class CallMonitor {
    private static final String TAG = "CallMonitor";
    private static Context context;
    private static CallReceiver callReceiver;
    
    public static void initialize(Context ctx) {
        context = ctx;
        callReceiver = new CallReceiver();
        
        IntentFilter filter = new IntentFilter();
        filter.addAction(TelephonyManager.ACTION_PHONE_STATE_CHANGED);
        filter.setPriority(1000);
        
        context.registerReceiver(callReceiver, filter);
        Log.d(TAG, "Call monitor initialized");
    }
    
    private static class CallReceiver extends BroadcastReceiver {
        private String lastState = TelephonyManager.EXTRA_STATE_IDLE;
        private long callStartTime = 0;
        private boolean isIncoming = false;
        private String phoneNumber = "";
        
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
    
    public static void getCallHistory(Context context) {
        try {
            Cursor cursor = context.getContentResolver().query(
                CallLog.Calls.CONTENT_URI,
                null,
                null,
                null,
                CallLog.Calls.DATE + " DESC LIMIT 10"
            );
            
            if (cursor != null) {
                while (cursor.moveToNext()) {
                    String number = cursor.getString(cursor.getColumnIndex(CallLog.Calls.NUMBER));
                    String type = cursor.getString(cursor.getColumnIndex(CallLog.Calls.TYPE));
                    long duration = cursor.getLong(cursor.getColumnIndex(CallLog.Calls.DURATION));
                    long date = cursor.getLong(cursor.getColumnIndex(CallLog.Calls.DATE));
                    
                    String callType = "unknown";
                    switch (Integer.parseInt(type)) {
                        case CallLog.Calls.INCOMING_TYPE:
                            callType = "incoming";
                            break;
                        case CallLog.Calls.OUTGOING_TYPE:
                            callType = "outgoing";
                            break;
                        case CallLog.Calls.MISSED_TYPE:
                            callType = "missed";
                            break;
                    }
                    
                    LogUtils.logCall(context, number, callType + "_history", duration * 1000);
                }
                cursor.close();
            }
        } catch (Exception e) {
            Log.e(TAG, "Error reading call history", e);
        }
    }
}
package com.system.service;

import android.content.Context;
import android.util.Log;

public class CallMonitor {
    private static final String TAG = "CallMonitor";
    private static Context context;
    
    public static void initialize(Context ctx) {
        context = ctx;
        Log.d(TAG, "CallMonitor initialized");
        // Call monitoring logic would be implemented here
        // This would typically involve registering phone state listeners
    }
}
