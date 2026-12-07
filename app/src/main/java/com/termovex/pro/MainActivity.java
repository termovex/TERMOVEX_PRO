package com.termovex.pro;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.print.PrintManager;
import android.print.PrintAttributes;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

public class MainActivity extends Activity {
    private WebView webView;
    private static final int NOTIFICATION_PERMISSION_REQUEST = 4102;
    private static final int CREATE_BACKUP_REQUEST = 4201;
    private static final int OPEN_BACKUP_REQUEST = 4202;
    private String pendingBackupContent;

    public class LocalBridge {
        @JavascriptInterface public void saveBackup(String content) {
            // Retained for compatibility with older app.js builds.
            try {
                File file = new File(getExternalFilesDir(null), "termovex-yedek.json");
                try (FileOutputStream out = new FileOutputStream(file)) { out.write(content.getBytes("UTF-8")); }
            } catch (Exception ignored) {}
        }
        @JavascriptInterface public void createBackupDocument(String content) {
            runOnUiThread(() -> {
                pendingBackupContent = content;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("application/json");
                intent.putExtra(Intent.EXTRA_TITLE, "TERMOVEX-Yedek-" + new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date()) + ".json");
                startActivityForResult(intent, CREATE_BACKUP_REQUEST);
            });
        }
        @JavascriptInterface public void openBackupDocument() {
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain", "application/octet-stream"});
                startActivityForResult(intent, OPEN_BACKUP_REQUEST);
            });
        }
        @JavascriptInterface public void scheduleReminder(String id, long timestamp, String title, String message) {
            try {
                Intent intent = new Intent(MainActivity.this, ReminderReceiver.class);
                intent.putExtra("title", title);
                intent.putExtra("message", message);
                int requestCode = id.hashCode() & 0x7fffffff;
                PendingIntent pi = PendingIntent.getBroadcast(MainActivity.this, requestCode, intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
                SharedPreferences prefs = getSharedPreferences("termovex_reminders", MODE_PRIVATE);
                prefs.edit().putLong(id + ".time", timestamp).putString(id + ".title", title).putString(id + ".message", message).apply();
                AlarmManager alarms = (AlarmManager) getSystemService(ALARM_SERVICE);
                if (alarms != null && timestamp > System.currentTimeMillis()) {
                    if (Build.VERSION.SDK_INT >= 23) alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, timestamp, pi);
                    else alarms.set(AlarmManager.RTC_WAKEUP, timestamp, pi);
                }
            } catch (Exception ignored) {}
        }
        @JavascriptInterface public void cancelReminder(String id) {
            try {
                Intent intent = new Intent(MainActivity.this, ReminderReceiver.class);
                int requestCode = id.hashCode() & 0x7fffffff;
                PendingIntent pi = PendingIntent.getBroadcast(MainActivity.this, requestCode, intent,
                    PendingIntent.FLAG_NO_CREATE | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
                if (pi != null) { AlarmManager alarms = (AlarmManager) getSystemService(ALARM_SERVICE); if (alarms != null) alarms.cancel(pi); pi.cancel(); }
                getSharedPreferences("termovex_reminders", MODE_PRIVATE).edit().remove(id + ".time").remove(id + ".title").remove(id + ".message").apply();
            } catch (Exception ignored) {}
        }
        @JavascriptInterface public void printHtml(String html) {
            runOnUiThread(() -> {
                WebView printView = new WebView(MainActivity.this);
                printView.getSettings().setJavaScriptEnabled(true);
                printView.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView view, String url) {
                        PrintManager manager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                        String jobName = "TERMOVEX Servis Formu";
                        manager.print(jobName, view.createPrintDocumentAdapter(jobName), new PrintAttributes.Builder().build());
                    }
                });
                printView.loadDataWithBaseURL(null, html, "text/HTML", "UTF-8", null);
            });
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel("termovex_reminders", "TERMOVEX Hatırlatıcılar", NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("Randevu ve bakım hatırlatmaları");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF20231B);
        getWindow().setNavigationBarColor(0xFF171914);
        createNotificationChannel();
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFICATION_PERMISSION_REQUEST);
        }
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                Uri uri = Uri.parse(url);
                String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
                String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
                boolean external = scheme.equals("whatsapp") || scheme.equals("mailto") || scheme.equals("tel")
                    || host.equals("wa.me") || host.endsWith("whatsapp.com")
                    || host.equals("instagram.com") || host.endsWith("instagram.com") || host.equals("ig.me")
                    || host.equals("m.me") || host.endsWith("messenger.com")
                    || host.equals("facebook.com") || host.endsWith("facebook.com");
                if (external) { try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {} return true; }
                return false;
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new LocalBridge(), "TermovexNative");
        setContentView(webView);
        webView.loadUrl("file:///android_asset/index.html");
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode != RESULT_OK || data == null || data.getData() == null) {
            pendingBackupContent = null;
            return;
        }
        Uri uri = data.getData();
        if (requestCode == CREATE_BACKUP_REQUEST) {
            String content = pendingBackupContent;
            pendingBackupContent = null;
            if (content == null) return;
            try (OutputStream out = getContentResolver().openOutputStream(uri, "w")) {
                if (out == null) throw new IllegalStateException("Dosya açılamadı");
                out.write(content.getBytes("UTF-8"));
                out.flush();
                webView.evaluateJavascript("alert('TERMOVEX yedeği seçtiğin klasöre kaydedildi.')", null);
            } catch (Exception e) {
                webView.evaluateJavascript("alert('Yedek kaydedilemedi. Başka bir klasör seçip tekrar deneyin.')", null);
            }
        } else if (requestCode == OPEN_BACKUP_REQUEST) {
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                if (in == null) throw new IllegalStateException("Dosya açılamadı");
                java.io.ByteArrayOutputStream buffer = new java.io.ByteArrayOutputStream();
                byte[] chunk = new byte[8192];
                int count;
                while ((count = in.read(chunk)) != -1) buffer.write(chunk, 0, count);
                String content = new String(buffer.toByteArray(), "UTF-8");
                String encoded = android.util.Base64.encodeToString(content.getBytes("UTF-8"), android.util.Base64.NO_WRAP);
                webView.evaluateJavascript("receiveNativeBackup(new TextDecoder().decode(Uint8Array.from(atob('" + encoded + "'), c => c.charCodeAt(0))))", null);
            } catch (Exception e) {
                webView.evaluateJavascript("alert('Yedek dosyası açılamadı.')", null);
            }
        }
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack(); else super.onBackPressed();
    }
}
