package com.termovex.pro;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.app.PendingIntent;
import android.os.Build;

public class ReminderReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        String title = intent.getStringExtra("title");
        String message = intent.getStringExtra("message");
        if (title == null || title.trim().isEmpty()) title = "TERMOVEX Hatırlatma";
        if (message == null || message.trim().isEmpty()) message = title;
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel("termovex_reminders", "TERMOVEX Hatırlatıcılar", NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("Randevu ve bakım hatırlatmaları");
            manager.createNotificationChannel(channel);
        }
        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? new Notification.Builder(context, "termovex_reminders") : new Notification.Builder(context);
        Intent openApp = new Intent(context, MainActivity.class);
        PendingIntent contentIntent = PendingIntent.getActivity(context, 0, openApp,
            PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
        builder.setSmallIcon(R.drawable.ic_termovex)
            .setContentIntent(contentIntent)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(new Notification.BigTextStyle().bigText(message))
            .setAutoCancel(true)
            .setPriority(Notification.PRIORITY_HIGH);
        try { manager.notify((int) (System.currentTimeMillis() & 0x7fffffff), builder.build()); }
        catch (SecurityException ignored) { /* Bildirim izni verilmemişse uygulama çökmemeli. */ }
    }
}
