package com.termovex.pro;

import android.app.Activity;
import android.os.Build;
import android.content.pm.PackageManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.JavascriptInterface;
import android.content.Intent;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.content.ActivityNotFoundException;
import android.widget.Toast;
import android.graphics.pdf.PdfDocument;
import android.view.View;
import android.os.Environment;
import android.os.Bundle;
import android.content.ContentValues;
import android.provider.MediaStore;
import java.io.File;
import java.io.FileInputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.security.SecureRandom;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import android.util.Base64;
import java.security.spec.KeySpec;

public class MainActivity extends Activity {
    private WebView webView;
    private ValueCallback<Uri[]> uploadCallback;
    private static final int FILE_CHOOSER = 1001;

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);
        ensureDefaultAppPassword();
        ReminderScheduler.createChannel(this);
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2201); }
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (ActivityNotFoundException ignored) {}
                    return true;
                }
                return false;
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (uploadCallback != null) uploadCallback.onReceiveValue(null);
                uploadCallback = callback;
                Intent intent = params.createIntent();
                try { startActivityForResult(intent, FILE_CHOOSER); }
                catch (ActivityNotFoundException e) { uploadCallback = null; return false; }
                return true;
            }
        });
        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface public void createServicePdf(String html, String phone) {
                runOnUiThread(() -> createAndShareServicePdf(html, phone, "whatsapp"));
            }
            @JavascriptInterface public void createServicePdfForInstagram(String html) {
                runOnUiThread(() -> createAndShareServicePdf(html, "", "instagram"));
            }
            @JavascriptInterface public void createBackupDocument(String content) {
                runOnUiThread(() -> saveBackupInTermovexFolder(content));
            }
            @JavascriptInterface public void scheduleReminder(String id, long triggerAt, String title, String message, String repeat) {
                ReminderScheduler.schedule(MainActivity.this, id, triggerAt, title, message, repeat);
            }
            @JavascriptInterface public void cancelReminder(String id) {
                ReminderScheduler.cancel(MainActivity.this, id);
            }
            @JavascriptInterface public boolean isAppPasswordSet() {
                return getSharedPreferences("termovex_app_lock", MODE_PRIVATE).contains("password_hash");
            }
            @JavascriptInterface public boolean resetAppPassword() {
                return getSharedPreferences("termovex_app_lock", MODE_PRIVATE).edit().clear().commit();
            }
            @JavascriptInterface public boolean setAppPassword(String password) {
                if (password == null || password.length() < 6 || isAppPasswordSet()) return false;
                try {
                    byte[] salt = new byte[16]; new SecureRandom().nextBytes(salt);
                    byte[] hash = derivePasswordHash(password, salt);
                    getSharedPreferences("termovex_app_lock", MODE_PRIVATE).edit()
                        .putString("password_salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                        .putString("password_hash", Base64.encodeToString(hash, Base64.NO_WRAP))
                        .apply();
                    return true;
                } catch (Exception e) { return false; }
            }
            @JavascriptInterface public boolean verifyAppPassword(String password) {
                if (password == null) return false;
                android.content.SharedPreferences prefs = getSharedPreferences("termovex_app_lock", MODE_PRIVATE);
                if (!isAppPasswordSet()) return false;
                try {
                    byte[] salt = Base64.decode(prefs.getString("password_salt", ""), Base64.NO_WRAP);
                    byte[] expected = Base64.decode(prefs.getString("password_hash", ""), Base64.NO_WRAP);
                    byte[] actual = derivePasswordHash(password, salt);
                    return MessageDigest.isEqual(expected, actual);
                } catch (Exception e) { return false; }
            }
            @JavascriptInterface public boolean changeAppPassword(String currentPassword, String newPassword) {
                if (newPassword == null || newPassword.length() < 4 || newPassword.length() > 64) return false;
                if (!verifyPasswordInternal(currentPassword)) return false;
                try {
                    byte[] salt = new byte[16]; new SecureRandom().nextBytes(salt);
                    byte[] hash = derivePasswordHash(newPassword, salt);
                    return getSharedPreferences("termovex_app_lock", MODE_PRIVATE).edit()
                        .putString("password_salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                        .putString("password_hash", Base64.encodeToString(hash, Base64.NO_WRAP))
                        .commit();
                } catch (Exception e) { return false; }
            }
            private boolean verifyPasswordInternal(String password) {
                if (password == null || !isAppPasswordSet()) return false;
                android.content.SharedPreferences prefs = getSharedPreferences("termovex_app_lock", MODE_PRIVATE);
                try {
                    byte[] salt = Base64.decode(prefs.getString("password_salt", ""), Base64.NO_WRAP);
                    byte[] expected = Base64.decode(prefs.getString("password_hash", ""), Base64.NO_WRAP);
                    byte[] actual = derivePasswordHash(password, salt);
                    return MessageDigest.isEqual(expected, actual);
                } catch (Exception e) { return false; }
            }
        }, "TermovexNative");
        webView.loadUrl("file:///android_asset/index.html");
    }



    // 1.2.5: İlk açılışta istenen geçici giriş şifresini Android güvenli tercihlerine kur.
    // Bu işlem yalnızca bir kez yapılır; uygulama veritabanına/localStorage'a dokunmaz.
    private void ensureDefaultAppPassword() {
        android.content.SharedPreferences prefs = getSharedPreferences("termovex_app_lock", MODE_PRIVATE);
        if (prefs.getBoolean("default_pin_125_initialized", false)) return;
        // Mevcut kullanıcıların belirlediği şifreyi güncelleme sırasında ezme.
        if (prefs.contains("password_hash")) {
            prefs.edit().putBoolean("default_pin_125_initialized", true).commit();
            return;
        }
        try {
            byte[] salt = new byte[16]; new SecureRandom().nextBytes(salt);
            byte[] hash = derivePasswordHash("0000", salt);
            prefs.edit()
                .putString("password_salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                .putString("password_hash", Base64.encodeToString(hash, Base64.NO_WRAP))
                .putBoolean("default_pin_bootstrapped", true)
                .putBoolean("default_pin_125_initialized", true)
                .commit();
        } catch (Exception ignored) { }
    }

    private byte[] derivePasswordHash(String password, byte[] salt) throws Exception {
        KeySpec spec = new PBEKeySpec(password.toCharArray(), salt, 120000, 256);
        return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
    }

    // Yedekleri ortak depolamadaki Documents/TERMOVEX klasörüne yazar.
    // MediaStore kullanıldığı için Android 10+ cihazlarda geniş depolama izni gerekmez.
    private void saveBackupInTermovexFolder(String content) {
        Uri uri = null;
        try {
            String stamp = new java.text.SimpleDateFormat("yyyyMMdd-HHmmss", java.util.Locale.US)
                    .format(new java.util.Date());
            if (android.os.Build.VERSION.SDK_INT < 29) {
                File documents = getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS);
                if (documents == null) throw new IllegalStateException("Depolama alanı bulunamadı");
                File folder = new File(documents, "TERMOVEX");
                if (!folder.exists() && !folder.mkdirs()) throw new IllegalStateException("TERMOVEX klasörü oluşturulamadı");
                File backup = new File(folder, "TERMOVEX-Yedek-" + stamp + ".json");
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(backup)) {
                    out.write(content.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    out.flush();
                }
                // Yeni yedek başarıyla yazıldıktan sonra yalnızca eski TERMOVEX yedeklerini temizle.
                File[] previous = folder.listFiles((dir, name) -> name.startsWith("TERMOVEX-Yedek-") && name.endsWith(".json") && !name.equals(backup.getName()));
                if (previous != null) for (File old : previous) { if (old.isFile()) old.delete(); }
                Toast.makeText(this, "Yedek uygulama Belgeler/TERMOVEX klasörüne kaydedildi", Toast.LENGTH_LONG).show();
                return;
            }
            ContentValues values = new ContentValues();
            values.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME,
                    "TERMOVEX-Yedek-" + stamp + ".json");
            values.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "application/json");
            values.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                    Environment.DIRECTORY_DOCUMENTS + "/TERMOVEX/");
            values.put(android.provider.MediaStore.MediaColumns.IS_PENDING, 1);
            uri = getContentResolver().insert(MediaStore.Files.getContentUri("external"), values);
            if (uri == null) throw new IllegalStateException("Yedek dosyası oluşturulamadı");
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                if (out == null) throw new IllegalStateException("Yedek dosyası açılamadı");
                out.write(content.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                out.flush();
            }
            ContentValues ready = new ContentValues();
            ready.put(android.provider.MediaStore.MediaColumns.IS_PENDING, 0);
            getContentResolver().update(uri, ready, null, null);
            // Yeni dosya hazır olduktan sonra önceki TERMOVEX yedeklerini sil; yeni dosyayı koru.
            String[] projection = { MediaStore.MediaColumns._ID };
            String selection = MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + " LIKE ?";
            String[] selectionArgs = { Environment.DIRECTORY_DOCUMENTS + "/TERMOVEX/", "TERMOVEX-Yedek-%.json" };
            java.util.ArrayList<Uri> previousBackupUris = new java.util.ArrayList<>();
            try (android.database.Cursor cursor = getContentResolver().query(
                    MediaStore.Files.getContentUri("external"), projection, selection, selectionArgs, null)) {
                if (cursor != null) while (cursor.moveToNext()) {
                    long oldId = cursor.getLong(0);
                    Uri oldUri = Uri.withAppendedPath(MediaStore.Files.getContentUri("external"), String.valueOf(oldId));
                    if (!oldUri.equals(uri)) previousBackupUris.add(oldUri);
                }
            }
            for (Uri oldUri : previousBackupUris) {
                try { getContentResolver().delete(oldUri, null, null); } catch (Exception ignored) {}
            }
            Toast.makeText(this, "Yedek kaydedildi: Belgeler/TERMOVEX klasörü", Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            if (uri != null) {
                try { getContentResolver().delete(uri, null, null); } catch (Exception ignored) {}
            }
            Toast.makeText(this, "Yedek kaydedilemedi. Depolama alanını kontrol edin.", Toast.LENGTH_LONG).show();
        }
    }

    private void createAndShareServicePdf(String html, String phone, String target) {
        WebView pdfView = new WebView(this);
        pdfView.getSettings().setJavaScriptEnabled(false);
        pdfView.setBackgroundColor(android.graphics.Color.WHITE);
        setContentView(pdfView);
        pdfView.setWebViewClient(new WebViewClient() {
            private boolean handled = false;
            @Override public void onPageFinished(WebView view, String url) {
                if (handled) return;
                handled = true;
                pdfView.postDelayed(() -> {
                    try {
                        final int pageWidth = 794; // yaklaşık A4 CSS piksel genişliği
                        pdfView.measure(
                                View.MeasureSpec.makeMeasureSpec(pageWidth, View.MeasureSpec.EXACTLY),
                                View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
                        int contentHeight = Math.max(pdfView.getMeasuredHeight(),
                                (int) (pdfView.getContentHeight() * getResources().getDisplayMetrics().density));
                        contentHeight = Math.max(contentHeight, 1000);
                        pdfView.layout(0, 0, pageWidth, contentHeight);

                        final int pageHeight = 1122; // A4 CSS piksel yüksekliği
                        final float scale = Math.min(595f / pageWidth, 842f / contentHeight);
                        final float drawnWidth = pageWidth * scale;
                        final float drawnHeight = contentHeight * scale;
                        final float offsetX = (595f - drawnWidth) / 2f;
                        final float offsetY = (842f - drawnHeight) / 2f;
                        PdfDocument document = new PdfDocument();
                        PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(595, 842, 1).create();
                        PdfDocument.Page page = document.startPage(info);
                        android.graphics.Canvas canvas = page.getCanvas();
                        canvas.save();
                        canvas.translate(offsetX, offsetY);
                        canvas.scale(scale, scale);
                        canvas.clipRect(0, 0, pageWidth, contentHeight);
                        pdfView.draw(canvas);
                        canvas.restore();
                        document.finishPage(page);
                        File pdf = new File(getCacheDir(), "TERMOVEX-Teknik-Servis.pdf");
                        try (java.io.FileOutputStream output = new java.io.FileOutputStream(pdf)) {
                            document.writeTo(output);
                        }
                        document.close();
                        shareServicePdfFile(pdf, phone, target);
                    } catch (Exception e) {
                        restoreMainWebView();
                        showToast("PDF oluşturulamadı. Lütfen tekrar deneyin.");
                    }
                }, 350);
            }
        });
        pdfView.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null);
    }

    private void shareServicePdfFile(File pdf, String phone, String target) {
        try {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, "TERMOVEX-Teknik-Servis-" + System.currentTimeMillis() + ".pdf");
            values.put(MediaStore.Downloads.MIME_TYPE, "application/pdf");
            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            values.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) throw new IllegalStateException("PDF kaydedilemedi");
            try (FileInputStream in = new FileInputStream(pdf); OutputStream out = getContentResolver().openOutputStream(uri)) {
                if (out == null) throw new IllegalStateException("PDF hedefi açılamadı");
                byte[] buffer = new byte[8192]; int count;
                while ((count = in.read(buffer)) > 0) out.write(buffer, 0, count);
            }
            ContentValues ready = new ContentValues(); ready.put(MediaStore.Downloads.IS_PENDING, 0);
            getContentResolver().update(uri, ready, null, null);
            restoreMainWebView();
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("application/pdf");
            send.putExtra(Intent.EXTRA_STREAM, uri);
            send.putExtra(Intent.EXTRA_TEXT, "TERMOVEX.PRO teknik servis formu");
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if (phone != null && !phone.trim().isEmpty()) send.putExtra("jid", phone.replaceAll("\\D", "") + "@s.whatsapp.net");
            if ("instagram".equals(target)) {
                send.setPackage("com.instagram.android");
                try { startActivity(send); }
                catch (ActivityNotFoundException e) {
                    send.setPackage(null);
                    startActivity(Intent.createChooser(send, "Teknik servis PDF formunu paylaş"));
                }
            } else {
                send.setPackage("com.whatsapp");
                try { startActivity(send); }
                catch (ActivityNotFoundException e) {
                    send.setPackage("com.whatsapp.w4b");
                    try { startActivity(send); }
                    catch (ActivityNotFoundException ex) { send.setPackage(null); startActivity(Intent.createChooser(send, "Teknik servis PDF formunu paylaş")); }
                }
            }
        } catch (Exception e) {
            restoreMainWebView(); showToast("PDF kaydedilemedi veya paylaşılamadı.");
        }
    }

    private void restoreMainWebView() { runOnUiThread(() -> setContentView(webView)); }
    private void showToast(String message) { runOnUiThread(() -> Toast.makeText(MainActivity.this, message, Toast.LENGTH_LONG).show()); }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER && uploadCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            uploadCallback.onReceiveValue(results);
            uploadCallback = null;
        }
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
