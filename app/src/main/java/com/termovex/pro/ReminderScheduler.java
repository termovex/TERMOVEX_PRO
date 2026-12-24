package com.termovex.pro;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import org.json.JSONObject;
import java.util.Map;

public final class ReminderScheduler {
    private static final String CHANNEL = "termovex_reminders";
    private static final String PREFS = "termovex_reminders";
    private ReminderScheduler() {}

    public static void createChannel(Context context) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(CHANNEL, "TERMOVEX Hatırlatmalar", NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("Takvim ve alarm hatırlatmaları");
            NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (manager != null) manager.createNotificationChannel(channel);
        }
    }

    public static void schedule(Context context, String id, long triggerAt, String title, String message, String repeat) {
        if (id == null || id.trim().isEmpty() || triggerAt <= System.currentTimeMillis()) return;
        createChannel(context);
        try {
            JSONObject data = new JSONObject();
            data.put("id", id); data.put("time", triggerAt); data.put("title", title == null ? "TERMOVEX Hatırlatma" : title);
            data.put("message", message == null ? "" : message); data.put("repeat", repeat == null ? "none" : repeat);
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("r_" + id, data.toString()).apply();
            scheduleAlarm(context, data);
        } catch (Exception ignored) {}
    }

    static void scheduleAlarm(Context context, JSONObject data) {
        try {
            String id = data.getString("id");
            long time = data.getLong("time");
            if (time <= System.currentTimeMillis()) return;
            Intent intent = new Intent(context, ReminderAlarmReceiver.class);
            intent.putExtra("id", id); intent.putExtra("title", data.optString("title", "TERMOVEX Hatırlatma"));
            intent.putExtra("message", data.optString("message", ""));
            PendingIntent pending = PendingIntent.getBroadcast(context, id.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarm != null) alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, time, pending);
        } catch (Exception ignored) {}
    }

    public static void cancel(Context context, String id) {
        if (id == null) return;
        Intent intent = new Intent(context, ReminderAlarmReceiver.class);
        PendingIntent pending = PendingIntent.getBroadcast(context, id.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarm != null) alarm.cancel(pending);
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove("r_" + id).apply();
    }

    public static void restoreAll(Context context) {
        Map<String, ?> all = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getAll();
        for (Object value : all.values()) {
            if (value instanceof String) {
                try { scheduleAlarm(context, new JSONObject((String) value)); } catch (Exception ignored) {}
            }
        }
    }


    public static void onFired(Context context, String id) {
        if (id == null) return;
        android.content.SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String raw = prefs.getString("r_" + id, null);
        if (raw == null) return;
        try {
            JSONObject data = new JSONObject(raw);
            String repeat = data.optString("repeat", "none");
            if ("none".equals(repeat)) { fired(context, id); return; }
            java.util.Calendar next = java.util.Calendar.getInstance();
            next.setTimeInMillis(data.getLong("time"));
            int field = "daily".equals(repeat) ? java.util.Calendar.DAY_OF_MONTH : ("weekly".equals(repeat) ? java.util.Calendar.WEEK_OF_YEAR : ("yearly".equals(repeat) ? java.util.Calendar.YEAR : java.util.Calendar.MONTH));
            next.add(field, 1);
            while (next.getTimeInMillis() <= System.currentTimeMillis()) next.add(field, 1);
            data.put("time", next.getTimeInMillis());
            prefs.edit().putString("r_" + id, data.toString()).apply();
            scheduleAlarm(context, data);
        } catch (Exception e) { fired(context, id); }
    }

    static void fired(Context context, String id) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove("r_" + id).apply();
    }
}
