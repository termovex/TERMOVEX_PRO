package com.termovex.pro;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.os.Build;

public class ReminderAlarmReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        String id = intent.getStringExtra("id");
        String title = intent.getStringExtra("title");
        String message = intent.getStringExtra("message");
        if (title == null) title = "TERMOVEX Hatırlatma";
        ReminderScheduler.createChannel(context);
        Intent open = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        PendingIntent content = open == null ? null : PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(context, "termovex_reminders") : new Notification.Builder(context);
        builder.setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle(title).setContentText(message == null || message.isEmpty() ? "Hatırlatma zamanı geldi." : message).setStyle(new Notification.BigTextStyle().bigText(message == null || message.isEmpty() ? "Hatırlatma zamanı geldi." : message)).setAutoCancel(true).setPriority(Notification.PRIORITY_HIGH);
        if (content != null) builder.setContentIntent(content);
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) manager.notify(id == null ? (int) System.currentTimeMillis() : id.hashCode(), builder.build());
        if (id != null) ReminderScheduler.onFired(context, id);
    }
}
