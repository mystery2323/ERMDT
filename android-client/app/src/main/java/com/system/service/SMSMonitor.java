package com.system.service;

import android.content.ContentResolver;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

public class SMSMonitor {
    private static final String TAG = "SMSMonitor";
    private static final int CHECK_INTERVAL = 5000; // 5 seconds
    
    private Context context;
    private Handler handler;
    private Runnable smsCheckRunnable;
    private boolean isMonitoring = false;
    private long lastCheckedTime;
    
    public SMSMonitor(Context context) {
        this.context = context;
        this.handler = new Handler(Looper.getMainLooper());
        this.lastCheckedTime = System.currentTimeMillis();
    }
    
    public void startMonitoring() {
        if (isMonitoring) {
            Log.d(TAG, "SMS monitoring already started");
            return;
        }
        
        isMonitoring = true;
        Log.d(TAG, "Starting SMS monitoring");
        
        smsCheckRunnable = new Runnable() {
            @Override
            public void run() {
                if (isMonitoring) {
                    checkForNewSMS();
                    handler.postDelayed(this, CHECK_INTERVAL);
                }
            }
        };
        
        handler.post(smsCheckRunnable);
    }
    
    public void stopMonitoring() {
        isMonitoring = false;
        if (smsCheckRunnable != null) {
            handler.removeCallbacks(smsCheckRunnable);
        }
        Log.d(TAG, "SMS monitoring stopped");
    }
    
    private void checkForNewSMS() {
        try {
            ContentResolver contentResolver = context.getContentResolver();
            Uri smsUri = Uri.parse("content://sms/");
            
            String[] projection = {"_id", "address", "body", "date", "type"};
            String selection = "date > ?";
            String[] selectionArgs = {String.valueOf(lastCheckedTime)};
            String sortOrder = "date DESC";
            
            Cursor cursor = contentResolver.query(smsUri, projection, selection, selectionArgs, sortOrder);
            
            if (cursor != null && cursor.moveToFirst()) {
                do {
                    String address = cursor.getString(cursor.getColumnIndexOrThrow("address"));
                    String body = cursor.getString(cursor.getColumnIndexOrThrow("body"));
                    long date = cursor.getLong(cursor.getColumnIndexOrThrow("date"));
                    int type = cursor.getInt(cursor.getColumnIndexOrThrow("type"));
                    
                    String smsType = (type == 1) ? "received" : "sent";
                    
                    // Log the SMS
                    LogUtils.logSMS(context, address, body, smsType);
                    
                    Log.d(TAG, "New SMS detected: " + smsType + " from " + address);
                    
                } while (cursor.moveToNext());
                
                cursor.close();
            }
            
            lastCheckedTime = System.currentTimeMillis();
            
        } catch (Exception e) {
            Log.e(TAG, "Error checking for new SMS", e);
        }
    }
    
    public boolean isMonitoring() {
        return isMonitoring;
    }
}
