package com.system.service;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.provider.Telephony;
import android.telephony.SmsMessage;
import android.util.Log;

import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;

import java.util.HashMap;
import java.util.Map;

public class SMSReceiver extends BroadcastReceiver {
    private static final String TAG = "SMSReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (!Telephony.Sms.Intents.SMS_RECEIVED_ACTION.equals(intent.getAction())) {
            return;
        }

        Object[] pdus = (Object[]) intent.getExtras().get("pdus");
        if (pdus != null) {
            for (Object pdu : pdus) {
                SmsMessage sms = SmsMessage.createFromPdu((byte[]) pdu);
                String sender = sms.getOriginatingAddress();
                String message = sms.getMessageBody();
                long timestamp = System.currentTimeMillis();

                Log.d(TAG, "SMS received from: " + sender);

                // Log to Firebase
                logSMSToFirebase(context, sender, "received", message, timestamp);

                // Also log locally
                LogUtils.logSMS(context, sender, "received", message);
            }
        }
    }

    // ✅ Fixed: context is now passed to the method
    private void logSMSToFirebase(Context context, String sender, String type, String message, long timestamp) {
        try {
            DatabaseReference smsRef = FirebaseDatabase.getInstance()
                .getReference("devices")
                .child(DeviceUtils.getDeviceId(context))
                .child("sms_logs")
                .push();

            Map<String, Object> smsData = new HashMap<>();
            smsData.put("sender", sender);
            smsData.put("type", type);
            smsData.put("message", message);
            smsData.put("timestamp", timestamp);

            smsRef.setValue(smsData);
        } catch (Exception e) {
            Log.e(TAG, "Error logging SMS to Firebase", e);
        }
    }
}
