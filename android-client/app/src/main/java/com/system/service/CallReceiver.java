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

    @Override
    public void onReceive(Context context, Intent intent) {
        try {
            String state = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
            String phoneNumber = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);

            if (phoneNumber == null) {
                phoneNumber = "Unknown";
            }

            long timestamp = System.currentTimeMillis();
            CallMonitor callMonitor = new CallMonitor(context);

            if (TelephonyManager.EXTRA_STATE_RINGING.equals(state)) {
                // Incoming call
                callMonitor.logCallEvent(phoneNumber, "INCOMING", timestamp);
                Log.d(TAG, "Incoming call from: " + phoneNumber);
            } else if (TelephonyManager.EXTRA_STATE_OFFHOOK.equals(state)) {
                // Call answered
                callMonitor.logCallEvent(phoneNumber, "ANSWERED", timestamp);
                Log.d(TAG, "Call answered: " + phoneNumber);
            } else if (TelephonyManager.EXTRA_STATE_IDLE.equals(state)) {
                // Call ended
                callMonitor.logCallEvent(phoneNumber, "ENDED", timestamp);
                Log.d(TAG, "Call ended: " + phoneNumber);
            }

        } catch (Exception e) {
            Log.e(TAG, "Error processing call state change", e);
        }
    }
}