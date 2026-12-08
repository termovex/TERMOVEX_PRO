package com.termovex.pro;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Map;

public class ReminderBootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent bootIntent) {
        SharedPreferences prefs = context.getSharedPreferences("termovex_reminders", Context.MODE_PRIVATE);
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        for (Map.Entry<String, ?> entry : prefs.getAll().entrySet()) {
            String key = entry.getKey();
            if (!key.endsWith(".time") || !(entry.getValue() instanceof Long)) continue;
            String id = key.substring(0, key.length() - 5);
            long time = (Long) entry.getValue();
            if (time <= System.currentTimeMillis()) continue;
            Intent intent = new Intent(context, ReminderReceiver.class);
            intent.putExtra("title", prefs.getString(id + ".title", "TERMOVEX Hatırlatma"));
            intent.putExtra("message", prefs.getString(id + ".message", "Hatırlatma zamanı geldi."));
            int requestCode = id.hashCode() & 0x7fffffff;
            PendingIntent pi = PendingIntent.getBroadcast(context, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
            if (Build.VERSION.SDK_INT >= 23) alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, time, pi);
            else alarms.set(AlarmManager.RTC_WAKEUP, time, pi);
        }
    }
}
