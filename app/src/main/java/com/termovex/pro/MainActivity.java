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
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import android.util.Base64;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import java.security.spec.KeySpec;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.HttpURLConnection;
import java.net.URL;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.BufferedOutputStream;
import java.util.Enumeration;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private WebView webView;
    private ValueCallback<Uri[]> uploadCallback;
    private Uri pendingReceiptCameraUri;
    private static final int FILE_CHOOSER = 1001;
    private static final int FILE_SAVE_TEMPLATE = 1002;
    private static final int FILE_RESTORE_BACKUP = 1003;
    private static final int LOCAL_SYNC_PORT = 18765;
    private volatile ServerSocket localSyncServer;
    private volatile String localSyncPayload = "{}";
    private volatile String localSyncSecret = "";
    private volatile boolean localSyncRunning = false;
    // İlk açılış PIN özeti ana UI iş parçacığında hesaplanmaz.
    private volatile boolean lockPageLoaded = false;
    private volatile Boolean defaultPasswordReady = null;
    private final AtomicBoolean passwordBootstrapRunning = new AtomicBoolean(false);
    private final AtomicBoolean automaticBackupRunning = new AtomicBoolean(false);
    private final AtomicBoolean exitBackupRunning = new AtomicBoolean(false);
    // WebView kaydından anında alınan son doğrulanmış yedek.
    private volatile String latestValidBackupPayload = "";

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        webView = new WebView(this);
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);
        setContentView(webView);
        webView.requestFocus(View.FOCUS_DOWN);
        ReminderScheduler.createChannel(this);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (url != null && (url.startsWith("file:///android_asset/index.html") || url.startsWith("file:///android_asset/index_usta.html"))) {
                    lockPageLoaded = true;
                    notifyPasswordBootstrapResult();
                    // Sayfa ilk açıldığında mevcut kayıtları native yedek önbelleğine al.
                    view.evaluateJavascript("(function(){try{var d=JSON.parse(localStorage.getItem('tvpro_db')||'null');if(d&&window.TermovexNative&&TermovexNative.cacheBackupData){TermovexNative.cacheBackupData(JSON.stringify({app:'TERMOVEX.PRO',version:2,dataVersion:2,createdAt:new Date().toISOString(),data:d}));}}catch(e){}})()", null);
                }
            }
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
                Intent intent = null;
                // capture=environment işaretli fatura/fiş alanında önce doğrudan arka kamerayı aç.
                if (params.isCaptureEnabled() && params.getAcceptTypes() != null) {
                    boolean acceptsImage = false;
                    for (String type : params.getAcceptTypes()) {
                        if (type != null && (type.equals("image/*") || type.startsWith("image/"))) { acceptsImage = true; break; }
                    }
                    if (acceptsImage) {
                        try {
                            ContentValues values = new ContentValues();
                            values.put(MediaStore.Images.Media.DISPLAY_NAME, "TERMOVEX-fatura-" + System.currentTimeMillis() + ".jpg");
                            values.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                            if (Build.VERSION.SDK_INT >= 29) values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/TERMOVEX");
                            pendingReceiptCameraUri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                            if (pendingReceiptCameraUri != null) {
                                intent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                                intent.putExtra(MediaStore.EXTRA_OUTPUT, pendingReceiptCameraUri);
                                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                            }
                        } catch (Exception cameraSetupError) { pendingReceiptCameraUri = null; }
                    }
                }
                if (intent == null) intent = params.createIntent();
                try { startActivityForResult(intent, FILE_CHOOSER); }
                catch (ActivityNotFoundException e) {
                    if (pendingReceiptCameraUri != null) { try { getContentResolver().delete(pendingReceiptCameraUri, null, null); } catch (Exception ignored) {} pendingReceiptCameraUri = null; }
                    uploadCallback = null; return false;
                }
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
            @JavascriptInterface public void createStaffReceivablePdf(String html, String phone, boolean send) {
                runOnUiThread(() -> createAndSharePdf(html, phone, send ? "whatsapp" : "save", "TERMOVEX-Usta-Alacak"));
            }
            @JavascriptInterface public String hashStaffPassword(String password) {
                if (password == null || password.length() < 4 || password.length() > 64) return "";
                try {
                    byte[] salt = new byte[16]; new SecureRandom().nextBytes(salt);
                    byte[] hash = derivePasswordHash(password, salt);
                    return Base64.encodeToString(salt, Base64.NO_WRAP) + "." + Base64.encodeToString(hash, Base64.NO_WRAP);
                } catch (Exception e) { return ""; }
            }
            @JavascriptInterface public boolean verifyStaffPassword(String password, String encoded) {
                if (password == null || encoded == null) return false;
                try {
                    String[] parts = encoded.split("\\.", 2);
                    if (parts.length != 2) return false;
                    byte[] salt = Base64.decode(parts[0], Base64.NO_WRAP);
                    byte[] expected = Base64.decode(parts[1], Base64.NO_WRAP);
                    return MessageDigest.isEqual(expected, derivePasswordHash(password, salt));
                } catch (Exception e) { return false; }
            }
            @JavascriptInterface public void updateLocalSyncData(String json) {
                if (json != null && json.length() <= 20 * 1024 * 1024) {
                    localSyncPayload = json;
                    try { localSyncSecret = new JSONObject(json).optString("pairCode", ""); }
                    catch (Exception ignored) { localSyncSecret = ""; }
                }
            }
            // İnternet senkronizasyonu: erişim anahtarı ve şifreleme anahtarı ayrı tutulur.
            // Sunucu yalnızca erişim anahtarını görür; gerçek işletme verisi AES-GCM ile
            // cihazda şifrelenir ve sunucuya şifreli metin olarak gönderilir.
            @JavascriptInterface public void recognizeReceiptImage(String base64) {
                if (base64 == null || base64.length() > 18 * 1024 * 1024) {
                    runOnUiThread(() -> webView.evaluateJavascript("window.tvxReceiptOcrResult('')", null));
                    return;
                }
                new Thread(() -> {
                    TextRecognizer recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
                    try {
                        byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                        Bitmap bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
                        if (bitmap == null) throw new IllegalArgumentException("Görüntü okunamadı");
                        recognizer.process(InputImage.fromBitmap(bitmap, 0))
                            .addOnSuccessListener(result -> {
                                String text = result.getText();
                                runOnUiThread(() -> webView.evaluateJavascript("window.tvxReceiptOcrResult(" + JSONObject.quote(text) + ")", null));
                                bitmap.recycle(); recognizer.close();
                            })
                            .addOnFailureListener(error -> {
                                runOnUiThread(() -> webView.evaluateJavascript("window.tvxReceiptOcrResult('')", null));
                                bitmap.recycle(); recognizer.close();
                            });
                    } catch (Exception error) {
                        runOnUiThread(() -> webView.evaluateJavascript("window.tvxReceiptOcrResult('')", null));
                        recognizer.close();
                    }
                }).start();
            }
            @JavascriptInterface public String getInternetSyncShareCode() {
                return getOrCreateInternetSyncShareCode();
            }
            @JavascriptInterface public String rotateMainInternetSyncShareCode() {
                if (isStaffBuild()) return "";
                android.content.SharedPreferences prefs = getSharedPreferences("termovex_internet_sync", MODE_PRIVATE);
                if (!prefs.edit().clear().commit()) return "";
                return getOrCreateInternetSyncShareCode();
            }
            @JavascriptInterface public String createStaffInternetSyncShareCode() {
                if (isStaffBuild()) return "";
                return createInternetSyncShareCodeInternal();
            }
            @JavascriptInterface public boolean resetStaffInternetSyncProfileForProvisioning() {
                if (!isStaffBuild()) return false;
                boolean profileCleared = getSharedPreferences("termovex_internet_sync", MODE_PRIVATE).edit().clear().commit();
                boolean validationCleared = getSharedPreferences("termovex_app_lock", MODE_PRIVATE).edit().remove("staff_pairing_validated").commit();
                return profileCleared && validationCleared;
            }
            @JavascriptInterface public String getConfiguredInternetSyncShareCode() {
                android.content.SharedPreferences prefs = getSharedPreferences("termovex_internet_sync", MODE_PRIVATE);
                String room = prefs.getString("room_id", "");
                String access = prefs.getString("access_token", "");
                String key = prefs.getString("encryption_key", "");
                if (room.length() < 20 || access.length() < 40 || key.length() < 40) return "";
                return "TVXNET1|" + room + "|" + access + "|" + key;
            }
            @JavascriptInterface public boolean isStaffBuild() {
                return MainActivity.this.isStaffBuild();
            }
            @JavascriptInterface public boolean isInitialStaffPasswordChangeRequired() {
                if (!isStaffBuild()) return false;
                return getSharedPreferences("termovex_app_lock", MODE_PRIVATE)
                    .getBoolean("staff_initial_password_change_pending", false);
            }
            // Usta APK'sında ilk kurulum, ana tabletin personel odası doğrulandıktan sonra tamamlanır.
            @JavascriptInterface public boolean isStaffInvitationValidated() {
                if (!isStaffBuild()) return false;
                // Davet kodu yalnızca sunucu kaydı başarıyla kontrol edildikten sonra işaretlenir.
                // Sadece telefonda bir bağlantı profili bulunması eşleştirme için yeterli değildir.
                android.content.SharedPreferences lock = getSharedPreferences("termovex_app_lock", MODE_PRIVATE);
                return lock.getBoolean("staff_pairing_validated", false)
                    && hasCompleteInternetSyncProfile();
            }
            @JavascriptInterface public boolean hasStaffPersonalPassword() {
                if (!isStaffBuild()) return false;
                android.content.SharedPreferences lock = getSharedPreferences("termovex_app_lock", MODE_PRIVATE);
                boolean storedPassword = !lock.getString("password_hash", "").isEmpty()
                    && !lock.getString("password_salt", "").isEmpty();
                boolean configured = lock.getBoolean("staff_personal_password_set", false) && storedPassword;
                if (!storedPassword && lock.getBoolean("staff_personal_password_set", false)) {
                    lock.edit().remove("staff_personal_password_set").commit();
                }
                return configured;
            }
            @JavascriptInterface public boolean markStaffInvitationValidated() {
                if (!isStaffBuild() || !hasCompleteInternetSyncProfile()) return false;
                return getSharedPreferences("termovex_app_lock", MODE_PRIVATE).edit()
                    .putBoolean("staff_pairing_validated", true).commit();
            }
            @JavascriptInterface public boolean setStaffPersonalPassword(String newPassword) {
                // Usta kendi şifresini, kişisel bağlantı kodunu girmeden önce oluşturur.
                // Bu fonksiyon yalnızca Usta flavor'ında çalışır; tablet girişine dokunmaz.
                if (!isStaffBuild() || newPassword == null || newPassword.length() < 6 || newPassword.length() > 64) return false;
                if (hasStaffPersonalPassword()) return false;
                try {
                    byte[] salt = new byte[16]; new SecureRandom().nextBytes(salt);
                    byte[] hash = derivePasswordHash(newPassword, salt);
                    return getSharedPreferences("termovex_app_lock", MODE_PRIVATE).edit()
                        .putString("password_salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                        .putString("password_hash", Base64.encodeToString(hash, Base64.NO_WRAP))
                        .putBoolean("staff_personal_password_set", true)
                        .putBoolean("staff_initial_password_change_pending", false)
                        .putBoolean("staff_initial_password_changed", true)
                        .commit();
                } catch (Exception e) { return false; }
            }
            @JavascriptInterface public boolean setInitialStaffPassword(String currentPassword, String newPassword) {
                if (!isStaffBuild() || newPassword == null || newPassword.length() < 6 || newPassword.length() > 64) return false;
                android.content.SharedPreferences prefs = getSharedPreferences("termovex_app_lock", MODE_PRIVATE);
                if (!prefs.getBoolean("staff_initial_password_change_pending", false) || !verifyPasswordInternal(currentPassword)) return false;
                try {
                    byte[] salt = new byte[16]; new SecureRandom().nextBytes(salt);
                    byte[] hash = derivePasswordHash(newPassword, salt);
                    return prefs.edit()
                        .putString("password_salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                        .putString("password_hash", Base64.encodeToString(hash, Base64.NO_WRAP))
                        .putBoolean("staff_initial_password_change_pending", false)
                        .putBoolean("staff_initial_password_changed", true)
                        .commit();
                } catch (Exception e) { return false; }
            }
            @JavascriptInterface public boolean setInternetSyncShareCode(String code) {
                return importInternetSyncShareCode(code);
            }
            @JavascriptInterface public String encryptInternetSyncPayload(String plainText) {
                return encryptInternetSyncPayloadInternal(plainText);
            }
            @JavascriptInterface public String decryptInternetSyncPayload(String encryptedText) {
                return decryptInternetSyncPayloadInternal(encryptedText);
            }
            @JavascriptInterface public String startLocalSyncServer() {
                if (isStaffBuild()) return "Personel cihazında genel yerel senkronizasyon kapalıdır.";
                startLocalSyncServerInternal();
                String ip = findLocalIpv4Address();
                return (ip == null ? "IP bulunamadı" : ip) + ":" + LOCAL_SYNC_PORT;
            }
            @JavascriptInterface public String syncWithDevice(String host, String json) {
                if (isStaffBuild()) return "";
                return syncWithDeviceInternal(host, json);
            }
            @JavascriptInterface public void createBackupDocument(String content) {
                if (isValidBackupPayload(content)) latestValidBackupPayload = content;
                runOnUiThread(() -> saveBackupInTermovexFolder(content));
            }
            @JavascriptInterface public void openBackupPicker() {
                runOnUiThread(() -> openBackupRestorePicker());
            }
            @JavascriptInterface public void cacheBackupData(String content) {
                if (isValidBackupPayload(content)) latestValidBackupPayload = content;
            }
            // İlk kurulumda, yerel veritabanı boşsa son doğrulanmış dosya yedeğini WebView'e sun.
            @JavascriptInterface public String getLatestBackupPayload() {
                if (isStaffBuild()) return "";
                return readLatestBackupPayloadFromStorage();
            }
            // Excel arıza şablonunu Android'in güvenli dosya seçicisiyle kullanıcıya kaydettir.
            @JavascriptInterface public void downloadFaultTemplate() {
                runOnUiThread(() -> promptFaultTemplateSave());
            }
            @JavascriptInterface public void scheduleReminder(String id, long triggerAt, String title, String message, String repeat) {
                ReminderScheduler.schedule(MainActivity.this, id, triggerAt, title, message, repeat);
            }
            @JavascriptInterface public void cancelReminder(String id) {
                ReminderScheduler.cancel(MainActivity.this, id);
            }
            @JavascriptInterface public void openOutlookApp(String email) {
                runOnUiThread(() -> launchOutlookApp(email));
            }
            @JavascriptInterface public void exitAppWithBackup(String content) {
                if (!exitBackupRunning.compareAndSet(false, true)) return;
                runOnUiThread(() -> {
                    if (!isValidBackupPayload(content)) {
                        exitBackupRunning.set(false);
                        Toast.makeText(MainActivity.this, "Güncel veriler doğrulanamadı. Kayıtlar korunarak uygulama açık bırakıldı.", Toast.LENGTH_LONG).show();
                        return;
                    }
                    saveBackupInTermovexFolder(content, true);
                    finishAffinity();
                });
            }
            @JavascriptInterface public void requestNotificationPermission() {
                runOnUiThread(() -> {
                    if (Build.VERSION.SDK_INT < 33 ||
                        checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED) return;
                    android.content.SharedPreferences prefs = getSharedPreferences("termovex_notifications", MODE_PRIVATE);
                    if (prefs.getBoolean("first_prompt_shown", false)) return;
                    prefs.edit().putBoolean("first_prompt_shown", true).apply();
                    if (webView != null) webView.postDelayed(() -> {
                        if (Build.VERSION.SDK_INT >= 33 &&
                            checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2201);
                        }
                    }, 700);
                });
            }
            @JavascriptInterface public boolean ensureAppPasswordReady() {
                return MainActivity.this.ensureDefaultAppPassword();
            }
            @JavascriptInterface public String getPasswordBootstrapStatus() {
                Boolean ready = defaultPasswordReady;
                return ready == null ? "pending" : (ready ? "ready" : "error");
            }
            @JavascriptInterface public void retryPasswordBootstrap() {
                startPasswordBootstrap();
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
                    return getSharedPreferences("termovex_app_lock", MODE_PRIVATE).edit()
                        .putString("password_salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                        .putString("password_hash", Base64.encodeToString(hash, Base64.NO_WRAP))
                        .commit();
                } catch (Exception e) { return false; }
            }
            @JavascriptInterface public boolean verifyAppPassword(String password) {
                if (password == null || !isAppPasswordSet()) return false;
                android.content.SharedPreferences prefs = getSharedPreferences("termovex_app_lock", MODE_PRIVATE);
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
        // PIN hazırlığını WebView yüklemesinden önce başlat. İlk açılışta daima arka planda çalışır.
        startPasswordBootstrap();
        webView.loadUrl(isStaffBuild()
            ? "file:///android_asset/index_usta.html"
            : "file:///android_asset/index.html");
    }

    private void startPasswordBootstrap() {
        if (!passwordBootstrapRunning.compareAndSet(false, true)) return;
        defaultPasswordReady = null;
        new Thread(() -> {
            boolean ready = false;
            try {
                ready = ensureDefaultAppPassword();
            } catch (Exception e) {
                android.util.Log.e("TERMOVEX", "Güvenli giriş başlatılamadı", e);
            } finally {
                defaultPasswordReady = ready;
                passwordBootstrapRunning.set(false);
                runOnUiThread(this::notifyPasswordBootstrapResult);
            }
        }, "termovex-password-bootstrap").start();
    }

    private void notifyPasswordBootstrapResult() {
        final Boolean ready = defaultPasswordReady;
        if (!lockPageLoaded || ready == null || webView == null) return;
        webView.post(() -> {
            if (webView == null) return;
            String script = "if (typeof window.termovexApplyPasswordBootstrap === 'function') { window.termovexApplyPasswordBootstrap(" + ready + "); } " +
                "if (typeof window.termovexOnNativePasswordReady === 'function') { window.termovexOnNativePasswordReady(" + ready + "); }";
            webView.evaluateJavascript(script, null);
        });
    }


    private String getOrCreateInternetSyncShareCode() {
        android.content.SharedPreferences prefs = getSharedPreferences("termovex_internet_sync", MODE_PRIVATE);
        String room = prefs.getString("room_id", "");
        String access = prefs.getString("access_token", "");
        String encryption = prefs.getString("encryption_key", "");
        if (room.matches("[A-Za-z0-9_-]{20,32}") && access.matches("[A-Za-z0-9_-]{40,64}") && encryption.matches("[A-Za-z0-9_-]{40,64}")) {
            return "TVXNET1|" + room + "|" + access + "|" + encryption;
        }
        try {
            SecureRandom random = new SecureRandom();
            byte[] roomBytes = new byte[16], accessBytes = new byte[32], encryptionBytes = new byte[32];
            random.nextBytes(roomBytes); random.nextBytes(accessBytes); random.nextBytes(encryptionBytes);
            room = Base64.encodeToString(roomBytes, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            access = Base64.encodeToString(accessBytes, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            encryption = Base64.encodeToString(encryptionBytes, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            boolean saved = prefs.edit().putString("room_id", room).putString("access_token", access)
                .putString("encryption_key", encryption).commit();
            return saved ? "TVXNET1|" + room + "|" + access + "|" + encryption : "";
        } catch (Exception e) { return ""; }
    }

    // Her personel için ayrı oda, erişim anahtarı ve AES anahtarı üretir.
    // Bu profil ana cihazın genel bağlantı profilini değiştirmez.
    private String createInternetSyncShareCodeInternal() {
        try {
            SecureRandom random = new SecureRandom();
            byte[] roomBytes = new byte[16], accessBytes = new byte[32], encryptionBytes = new byte[32];
            random.nextBytes(roomBytes); random.nextBytes(accessBytes); random.nextBytes(encryptionBytes);
            String room = Base64.encodeToString(roomBytes, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            String access = Base64.encodeToString(accessBytes, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            String encryption = Base64.encodeToString(encryptionBytes, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            return "TVXNET1|" + room + "|" + access + "|" + encryption;
        } catch (Exception e) { return ""; }
    }

    private boolean importInternetSyncShareCode(String code) {
        if (code == null || code.length() > 256) return false;
        String[] parts = code.trim().split("\\|", -1);
        if (parts.length != 4 || !"TVXNET1".equals(parts[0]) ||
            !parts[1].matches("[A-Za-z0-9_-]{20,32}") ||
            !parts[2].matches("[A-Za-z0-9_-]{40,64}") ||
            !parts[3].matches("[A-Za-z0-9_-]{40,64}")) return false;
        android.content.SharedPreferences syncPrefs = getSharedPreferences("termovex_internet_sync", MODE_PRIVATE);
        boolean changed = !parts[1].equals(syncPrefs.getString("room_id", ""))
            || !parts[2].equals(syncPrefs.getString("access_token", ""))
            || !parts[3].equals(syncPrefs.getString("encryption_key", ""));
        boolean saved = syncPrefs.edit().putString("room_id", parts[1])
            .putString("access_token", parts[2]).putString("encryption_key", parts[3]).commit();
        if (saved && changed && isStaffBuild()) {
            getSharedPreferences("termovex_app_lock", MODE_PRIVATE).edit()
                .remove("staff_pairing_validated").commit();
        }
        return saved;
    }

    private byte[] getInternetSyncEncryptionKey() {
        String encoded = getSharedPreferences("termovex_internet_sync", MODE_PRIVATE).getString("encryption_key", "");
        if (encoded == null || encoded.isEmpty()) return null;
        try { return Base64.decode(encoded, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING); }
        catch (Exception e) { return null; }
    }

    private String encryptInternetSyncPayloadInternal(String plainText) {
        if (plainText == null || plainText.length() > 20 * 1024 * 1024) return "";
        byte[] key = getInternetSyncEncryptionKey();
        if (key == null || key.length != 32) return "";
        try {
            // JSON metnini önce sıkıştır; personel cihazlarının büyük kayıtları daha az veriyle aktarılır.
            ByteArrayOutputStream compressed = new ByteArrayOutputStream();
            try (java.util.zip.GZIPOutputStream gzip = new java.util.zip.GZIPOutputStream(compressed)) {
                gzip.write(plainText.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            }
            byte[] iv = new byte[12]; new SecureRandom().nextBytes(iv);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, iv));
            byte[] encrypted = cipher.doFinal(compressed.toByteArray());
            String ivText = Base64.encodeToString(iv, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            String dataText = Base64.encodeToString(encrypted, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            String result = ivText + "." + dataText;
            return result.length() <= 6 * 1024 * 1024 ? result : "";
        } catch (Exception e) { android.util.Log.e("TERMOVEX", "İnternet yedek şifreleme", e); return ""; }
    }

    private String decryptInternetSyncPayloadInternal(String encryptedText) {
        if (encryptedText == null || encryptedText.length() > 12 * 1024 * 1024) return "";
        byte[] key = getInternetSyncEncryptionKey();
        if (key == null || key.length != 32) return "";
        try {
            String[] parts = encryptedText.split("\\.", 2);
            if (parts.length != 2) return "";
            byte[] iv = Base64.decode(parts[0], Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            byte[] cipherText = Base64.decode(parts[1], Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            if (iv.length != 12 || cipherText.length < 16 || cipherText.length > 8 * 1024 * 1024) return "";
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, iv));
            byte[] compressed = cipher.doFinal(cipherText);
            try (java.util.zip.GZIPInputStream gzip = new java.util.zip.GZIPInputStream(new java.io.ByteArrayInputStream(compressed));
                 ByteArrayOutputStream plain = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192]; int count;
                while ((count = gzip.read(buffer)) != -1) {
                    if (plain.size() + count > 20 * 1024 * 1024) return "";
                    plain.write(buffer, 0, count);
                }
                return plain.toString("UTF-8");
            }
        } catch (Exception e) { android.util.Log.w("TERMOVEX", "İnternet verisi çözülemedi", e); return ""; }
    }

    // Sürüm ayrımını hem MainActivity hem de JavaScript arayüzü kullanır.
    // Değer productFlavors içindeki tvx_staff_build kaynak değerinden gelir.
    private boolean isStaffBuild() {
        try { return getResources().getBoolean(R.bool.tvx_staff_build); }
        catch (Exception ignored) { return false; }
    }

    private boolean hasCompleteInternetSyncProfile() {
        android.content.SharedPreferences prefs = getSharedPreferences("termovex_internet_sync", MODE_PRIVATE);
        String room = prefs.getString("room_id", "");
        String access = prefs.getString("access_token", "");
        String key = prefs.getString("encryption_key", "");
        return room.matches("[A-Za-z0-9_-]{20,32}")
            && access.matches("[A-Za-z0-9_-]{40,64}")
            && key.matches("[A-Za-z0-9_-]{40,64}");
    }

    // Ana tabletin giriş sistemi aynen kalır. Usta APK'sında varsayılan 0000 PIN'i oluşturulmaz.
    // Usta önce kişisel davet kodunu doğrular, ardından kendi yerel şifresini belirler.
    // Eski kurulumlarda var olan şifre hash'i silinmez; uyumluluk için korunur.
    // 1.2.5: İlk açılışta istenen geçici giriş şifresini Android güvenli tercihlerine kur.
    // Bu işlem yalnızca bir kez yapılır; uygulama veritabanına/localStorage'a dokunmaz.
    private boolean ensureDefaultAppPassword() {
        if (isStaffBuild()) return true;
        android.content.SharedPreferences prefs = getSharedPreferences("termovex_app_lock", MODE_PRIVATE);
        String existingHash = prefs.getString("password_hash", "");
        String existingSalt = prefs.getString("password_salt", "");
        // Şifre ve tuz mevcutsa kullanıcının belirlediği PIN'e dokunma.
        if (existingHash != null && !existingHash.isEmpty() && existingSalt != null && !existingSalt.isEmpty()) {
            if (!prefs.getBoolean("default_pin_125_initialized", false)) {
                prefs.edit().putBoolean("default_pin_125_initialized", true).commit();
            }
            return true;
        }
        // Eksik/yarım kalmış ilk kurulumda güvenli varsayılan PIN'i senkron biçimde kur.
        try {
            byte[] salt = new byte[16]; new SecureRandom().nextBytes(salt);
            byte[] hash = derivePasswordHash("0000", salt);
            return prefs.edit()
                .putString("password_salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                .putString("password_hash", Base64.encodeToString(hash, Base64.NO_WRAP))
                .putBoolean("default_pin_bootstrapped", true)
                .putBoolean("default_pin_125_initialized", true)
                .putBoolean("staff_initial_password_change_pending", isStaffBuild())
                .commit();
        } catch (Exception ignored) { return false; }
    }

    private byte[] derivePasswordHash(String password, byte[] salt) throws Exception {
        KeySpec spec = new PBEKeySpec(password.toCharArray(), salt, 120000, 256);
        return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
    }

    // XLSX şablonunu Downloads/Belgeler gibi kullanıcının seçtiği konuma kaydeder.
    // Android WebView içinde Blob URL indirmelerine bağımlı kalmamak için SAF kullanılır.
    private void promptFaultTemplateSave() {
        try {
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
            intent.putExtra(Intent.EXTRA_TITLE, "TERMOVEX_Ariza_Kodu_Sablonu.xlsx");
            startActivityForResult(intent, FILE_SAVE_TEMPLATE);
        } catch (ActivityNotFoundException e) {
            showToast("Dosya kaydetme ekranı açılamadı. Cihazınızda bir dosya yöneticisi bulunmalı.");
        } catch (Exception e) {
            showToast("Excel şablonu kaydetme ekranı açılamadı.");
        }
    }

    private void saveFaultTemplateToUri(Uri destination) {
        if (destination == null) {
            showToast("Excel şablonu için kayıt konumu seçilmedi.");
            return;
        }
        try (InputStream in = getAssets().open("TERMOVEX_Ariza_Kodu_Sablonu.xlsx");
             OutputStream out = getContentResolver().openOutputStream(destination, "w")) {
            if (out == null) throw new IllegalStateException("Seçilen konuma yazılamadı.");
            byte[] buffer = new byte[8192];
            int read;
            while ((read = in.read(buffer)) != -1) out.write(buffer, 0, read);
            out.flush();
            showToast("Excel şablonu kaydedildi. Dosyalar uygulamasından açabilirsiniz.");
        } catch (Exception e) {
            showToast("Excel şablonu kaydedilemedi: " + (e.getMessage() == null ? "bilinmeyen hata" : e.getMessage()));
        }
    }

    // Yüklü Microsoft Outlook uygulamasını aç; yüklü değilse Play Store sayfasını göster.
    private void launchOutlookApp(String email) {
        final String packageName = "com.microsoft.office.outlook";
        try {
            Intent launch = getPackageManager().getLaunchIntentForPackage(packageName);
            if (launch != null) {
                launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(launch);
                return;
            }
            Uri storeUri = Uri.parse("market://details?id=" + packageName);
            try { startActivity(new Intent(Intent.ACTION_VIEW, storeUri)); }
            catch (ActivityNotFoundException noStore) {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + packageName)));
            }
            Toast.makeText(this, "Outlook yüklü değil. Microsoft Outlook'u yükleyin.", Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            Toast.makeText(this, "Outlook açılamadı. Uygulamanın yüklü olduğunu kontrol edin.", Toast.LENGTH_LONG).show();
            android.util.Log.e("TERMOVEX", "Outlook başlatılamadı", e);
        }
    }

    // Veriler her kayıt işleminde native tarafa önceden aktarılır.
    // Kapanış sırasında WebView evaluateJavascript callback süresine bağlı kalınmaz.
    private boolean isValidBackupPayload(String content) {
        try {
            if (content == null || content.trim().isEmpty() || content.length() > 20 * 1024 * 1024) return false;
            JSONObject root = new JSONObject(content);
            if (!"TERMOVEX.PRO".equals(root.optString("app"))) return false;
            JSONObject data = root.optJSONObject("data");
            if (data == null || !data.has("customers") || !data.has("services")) return false;
            // Boş bir işletme veritabanı da geçerli bir anlık görüntüdür; tüm bölümler korunur.
            if (!(data.opt("customers") instanceof org.json.JSONArray) || !(data.opt("services") instanceof org.json.JSONArray)) return false;
            return true;
        } catch (Exception e) { return false; }
    }

    private void createAutomaticBackup() {
        String payload = latestValidBackupPayload;
        if (isValidBackupPayload(payload) && automaticBackupRunning.compareAndSet(false, true)) {
            try { saveBackupInTermovexFolder(payload, true); }
            finally { automaticBackupRunning.set(false); }
        } else {
            android.util.Log.w("TERMOVEX", "Otomatik yedek atlandı: doğrulanmış dolu veri bulunamadı; eski yedekler korundu.");
        }
    }

    // Belgeler/TERMOVEX/Yedek klasöründe tarihli yedek tutar; en yeni 3 normal yedek korunur.
    private void saveBackupInTermovexFolder(String content) { saveBackupInTermovexFolder(content, false); }

    private void saveBackupInTermovexFolder(String content, boolean automatic) {
        Uri uri = null;
        if (!isValidBackupPayload(content)) {
            android.util.Log.w("TERMOVEX", "Boş veya geçersiz yedek kaydedilmedi; mevcut yedekler korundu.");
            if (!automatic) Toast.makeText(this, "Boş yedek kaydedilmedi. Önce verilerin kaydedildiğini kontrol edin.", Toast.LENGTH_LONG).show();
            return;
        }
        try {
            String stamp = new java.text.SimpleDateFormat("yyyyMMdd-HHmmss-SSS", java.util.Locale.US)
                    .format(new java.util.Date());
            if (android.os.Build.VERSION.SDK_INT < 29) {
                File documents = getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS);
                if (documents == null) throw new IllegalStateException("Depolama alanı bulunamadı");
                File folder = new File(new File(documents, "TERMOVEX"), "Yedek");
                if (!folder.exists() && !folder.mkdirs()) throw new IllegalStateException("Yedek klasörü oluşturulamadı");
                clearLatestBackupMarker(folder);
                File backup = new File(folder, "🔴 EN SON YEDEK - TERMOVEX-Yedek-" + stamp + ".json");
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(backup, false)) {
                    out.write(content.getBytes(java.nio.charset.StandardCharsets.UTF_8)); out.flush(); out.getFD().sync();
                }
                pruneOldBackupsFile(folder);
                if (!automatic) Toast.makeText(this, "Yedek kaydedildi: Belgeler/TERMOVEX/Yedek", Toast.LENGTH_LONG).show();
                return;
            }
            String relativePath = Environment.DIRECTORY_DOCUMENTS + "/TERMOVEX/Yedek/";
            clearLatestBackupMarkerMediaStore(relativePath);
            String backupName = "🔴 EN SON YEDEK - TERMOVEX-Yedek-" + stamp + ".json";
            String[] projection = { MediaStore.MediaColumns._ID };
            String selection = MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + "=?";
            try (android.database.Cursor c = getContentResolver().query(MediaStore.Files.getContentUri("external"), projection, selection, new String[]{relativePath, backupName}, null)) {
                if (c != null && c.moveToFirst()) uri = Uri.withAppendedPath(MediaStore.Files.getContentUri("external"), String.valueOf(c.getLong(0)));
            }
            ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME, backupName);
            values.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
            values.put(MediaStore.MediaColumns.RELATIVE_PATH, relativePath);
            values.put(MediaStore.MediaColumns.IS_PENDING, 1);
            if (uri == null) uri = getContentResolver().insert(MediaStore.Files.getContentUri("external"), values);
            else getContentResolver().update(uri, values, null, null);
            if (uri == null) throw new IllegalStateException("Yedek dosyası oluşturulamadı");
            try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IllegalStateException("Yedek dosyası açılamadı");
                out.write(content.getBytes(java.nio.charset.StandardCharsets.UTF_8)); out.flush();
            }
            ContentValues ready = new ContentValues(); ready.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContentResolver().update(uri, ready, null, null);
            pruneOldBackups(uri);
            if (!automatic) Toast.makeText(this, "Yedek kaydedildi: Belgeler/TERMOVEX/Yedek", Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            if (uri != null) try { getContentResolver().delete(uri, null, null); } catch (Exception ignored) {}
            if (!automatic) Toast.makeText(this, "Yedek kaydedilemedi. Depolama alanını kontrol edin.", Toast.LENGTH_LONG).show();
            android.util.Log.e("TERMOVEX", "Yedek kaydedilemedi", e);
        }
    }

    // Dosya seçicide son yedeği kırmızı daire işareti ve belirgin adla ayırt et.
    private void clearLatestBackupMarker(File folder) {
        File[] files = folder.listFiles((dir, name) -> name.startsWith("🔴 EN SON YEDEK - TERMOVEX-Yedek-") && name.endsWith(".json"));
        if (files == null) return;
        for (File file : files) file.renameTo(new File(folder, file.getName().replaceFirst("^🔴 EN SON YEDEK - ", "")));
    }

    private void clearLatestBackupMarkerMediaStore(String relativePath) {
        String[] projection = { MediaStore.MediaColumns._ID, MediaStore.MediaColumns.DISPLAY_NAME };
        String selection = MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + " LIKE ?";
        try (android.database.Cursor c = getContentResolver().query(MediaStore.Files.getContentUri("external"), projection, selection,
                new String[]{relativePath, "🔴 EN SON YEDEK - TERMOVEX-Yedek-%.json"}, null)) {
            if (c != null) while (c.moveToNext()) {
                Uri old = Uri.withAppendedPath(MediaStore.Files.getContentUri("external"), String.valueOf(c.getLong(0)));
                String name = c.getString(1);
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, name.replaceFirst("^🔴 EN SON YEDEK - ", ""));
                getContentResolver().update(old, values, null, null);
            }
        } catch (Exception e) { android.util.Log.w("TERMOVEX", "Önceki son yedek işareti güncellenemedi", e); }
    }

    private void pruneOldBackupsFile(File folder) {
        File[] files = folder.listFiles((dir, name) -> (name.startsWith("TERMOVEX-Yedek-") || name.startsWith("🔴 EN SON YEDEK - TERMOVEX-Yedek-")) && name.endsWith(".json") && !name.startsWith("TERMOVEX-Yedek-Guncelleme-"));
        if (files == null) return;
        java.util.Arrays.sort(files, (a, b) -> Long.compare(b.lastModified(), a.lastModified()));
        for (int i = 3; i < files.length; i++) if (files[i].isFile()) files[i].delete();
    }

    private void pruneOldBackups(Uri newestUri) {
        String[] projection = { MediaStore.MediaColumns._ID, MediaStore.MediaColumns.DISPLAY_NAME };
        String selection = MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + " LIKE ? AND " + MediaStore.MediaColumns.DISPLAY_NAME + " NOT LIKE ?";
        String[] args = { Environment.DIRECTORY_DOCUMENTS + "/TERMOVEX/Yedek/", "%TERMOVEX-Yedek-%.json", "%TERMOVEX-Yedek-Guncelleme-%" };
        java.util.ArrayList<Uri> all = new java.util.ArrayList<>();
        try (android.database.Cursor c = getContentResolver().query(MediaStore.Files.getContentUri("external"), projection, selection, args, MediaStore.MediaColumns.DATE_ADDED + " DESC")) {
            if (c != null) while (c.moveToNext()) all.add(Uri.withAppendedPath(MediaStore.Files.getContentUri("external"), String.valueOf(c.getLong(0))));
        }
        for (int i = 3; i < all.size(); i++) {
            Uri old = all.get(i);
            if (!old.equals(newestUri)) try { getContentResolver().delete(old, null, null); } catch (Exception ignored) {}
        }
    }

    private void captureLatestWebViewBackupThenWrite() {
        if (webView == null) { createAutomaticBackup(); return; }
        try {
            webView.evaluateJavascript("(function(){try{return localStorage.getItem('tvpro_db')||'';}catch(e){return '';}})()", value -> {
                try {
                    Object raw = new org.json.JSONTokener(value == null ? "\"\"" : value).nextValue();
                    if (raw instanceof String && !((String) raw).isEmpty()) {
                        JSONObject snapshot = new JSONObject((String) raw);
                        JSONObject envelope = new JSONObject();
                        envelope.put("app", "TERMOVEX.PRO");
                        envelope.put("version", 2);
                        envelope.put("dataVersion", 2);
                        envelope.put("createdAt", new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSSXXX", java.util.Locale.US).format(new java.util.Date()));
                        envelope.put("data", snapshot);
                        String payload = envelope.toString();
                        if (isValidBackupPayload(payload)) latestValidBackupPayload = payload;
                    }
                } catch (Exception e) { android.util.Log.w("TERMOVEX", "Son WebView verisi yedeklenemedi", e); }
                createAutomaticBackup();
            });
        } catch (Exception e) {
            android.util.Log.w("TERMOVEX", "WebView yedek görüntüsü alınamadı", e);
            createAutomaticBackup();
        }
    }

    private synchronized void startLocalSyncServerInternal() {
        if (localSyncServer != null && !localSyncServer.isClosed()) return;
        try {
            ServerSocket server = new ServerSocket(LOCAL_SYNC_PORT);
            server.setReuseAddress(true);
            localSyncServer = server;
            localSyncRunning = true;
            Thread listener = new Thread(() -> {
                while (localSyncRunning && !server.isClosed()) {
                    try {
                        Socket client = server.accept();
                        client.setSoTimeout(12000);
                        new Thread(() -> handleLocalSyncClient(client), "TermovexSyncClient").start();
                    } catch (Exception e) {
                        if (!server.isClosed()) android.util.Log.w("TERMOVEX", "Yerel senkronizasyon bağlantısı", e);
                    }
                }
            }, "TermovexLocalSyncServer");
            listener.setDaemon(true);
            listener.start();
        } catch (Exception e) {
            android.util.Log.e("TERMOVEX", "Yerel senkronizasyon sunucusu başlatılamadı", e);
        }
    }

    private void handleLocalSyncClient(Socket socket) {
        try (Socket client = socket;
             InputStream input = new BufferedInputStream(client.getInputStream());
             java.io.OutputStream output = new BufferedOutputStream(client.getOutputStream())) {
            ByteArrayOutputStream headerBytes = new ByteArrayOutputStream();
            int state = 0, value;
            while ((value = input.read()) != -1 && headerBytes.size() < 65536) {
                headerBytes.write(value);
                if (state == 0 && value == '\r') state = 1;
                else if (state == 1 && value == '\n') state = 2;
                else if (state == 2 && value == '\r') state = 3;
                else if (state == 3 && value == '\n') break;
                else state = value == '\r' ? 1 : 0;
            }
            String headers = headerBytes.toString("ISO-8859-1");
            int contentLength = 0;
            for (String line : headers.split("\\r\\n")) {
                if (line.toLowerCase(java.util.Locale.ROOT).startsWith("content-length:")) {
                    try { contentLength = Integer.parseInt(line.substring(line.indexOf(':') + 1).trim()); }
                    catch (Exception ignored) {}
                }
            }
            if (contentLength < 0 || contentLength > 20 * 1024 * 1024) {
                byte[] error = "{\"error\":\"invalid_size\"}".getBytes(java.nio.charset.StandardCharsets.UTF_8);
                String h = "HTTP/1.1 413 Payload Too Large\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: " + error.length + "\r\nConnection: close\r\n\r\n";
                output.write(h.getBytes(java.nio.charset.StandardCharsets.US_ASCII)); output.write(error); output.flush(); return;
            }
            ByteArrayOutputStream bodyBytes = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            while (bodyBytes.size() < contentLength) {
                int n = input.read(buffer, 0, Math.min(buffer.length, contentLength - bodyBytes.size()));
                if (n < 0) break;
                bodyBytes.write(buffer, 0, n);
            }
            String requestLine = headers.split("\\r\\n", 2)[0];
            String body = bodyBytes.toString("UTF-8");
            if (!requestLine.startsWith("POST /sync ") || body.isEmpty()) {
                byte[] error = "{\"error\":\"method_not_allowed\"}".getBytes(java.nio.charset.StandardCharsets.UTF_8);
                String h = "HTTP/1.1 405 Method Not Allowed\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: " + error.length + "\r\nConnection: close\r\n\r\n";
                output.write(h.getBytes(java.nio.charset.StandardCharsets.US_ASCII)); output.write(error); output.flush(); return;
            }
            {
                try {
                    JSONObject json = new JSONObject(body);
                    if (!"TERMOVEX.PRO".equals(json.optString("app"))) throw new IllegalArgumentException("Uygulama tanınmadı");
                    String suppliedCode = json.optString("pairCode", "");
                    if (localSyncSecret.length() < 6 || !MessageDigest.isEqual(
                            localSyncSecret.getBytes(java.nio.charset.StandardCharsets.UTF_8),
                            suppliedCode.getBytes(java.nio.charset.StandardCharsets.UTF_8))) {
                        byte[] denied = "{\"error\":\"pair_code_invalid\"}".getBytes(java.nio.charset.StandardCharsets.UTF_8);
                        String denyHeaders = "HTTP/1.1 403 Forbidden\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: " + denied.length + "\r\nConnection: close\r\n\r\n";
                        output.write(denyHeaders.getBytes(java.nio.charset.StandardCharsets.US_ASCII)); output.write(denied); output.flush(); return;
                    }
                    String inbound = body;
                    // Uzak veriyi WebView veritabanında birleştir ve yanıtı ancak birleştirme
                    // tamamlandıktan sonra üret. Böylece karşı cihaz eski/stale payload almaz.
                    CountDownLatch mergeLatch = new CountDownLatch(1);
                    AtomicBoolean mergeOk = new AtomicBoolean(false);
                    runOnUiThread(() -> {
                        try {
                            if (webView != null) {
                                webView.evaluateJavascript(
                                    "window.receiveLocalSync && window.receiveLocalSync(" + JSONObject.quote(inbound) + ")",
                                    result -> {
                                        mergeOk.set("true".equals(result));
                                        mergeLatch.countDown();
                                    });
                            } else {
                                mergeLatch.countDown();
                            }
                        } catch (Exception ignored) {
                            mergeLatch.countDown();
                        }
                    });
                    if (!mergeLatch.await(8, TimeUnit.SECONDS) || !mergeOk.get()) {
                        byte[] error = "{\"error\":\"sync_merge_failed\"}".getBytes(java.nio.charset.StandardCharsets.UTF_8);
                        String h = "HTTP/1.1 409 Conflict\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: " + error.length + "\r\nConnection: close\r\n\r\n";
                        output.write(h.getBytes(java.nio.charset.StandardCharsets.US_ASCII)); output.write(error); output.flush(); return;
                    }
                } catch (Exception e) {
                    byte[] error = "{\"error\":\"invalid_payload\"}".getBytes(java.nio.charset.StandardCharsets.UTF_8);
                    String h = "HTTP/1.1 400 Bad Request\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: " + error.length + "\r\nConnection: close\r\n\r\n";
                    output.write(h.getBytes(java.nio.charset.StandardCharsets.US_ASCII)); output.write(error); output.flush(); return;
                }
            }
            byte[] response = localSyncPayload.getBytes(java.nio.charset.StandardCharsets.UTF_8);
            String responseHeaders = "HTTP/1.1 200 OK\r\nContent-Type: application/json; charset=utf-8\r\nAccess-Control-Allow-Origin: *\r\nContent-Length: " + response.length + "\r\nConnection: close\r\n\r\n";
            output.write(responseHeaders.getBytes(java.nio.charset.StandardCharsets.US_ASCII));
            output.write(response); output.flush();
        } catch (Exception e) {
            android.util.Log.w("TERMOVEX", "Yerel veri aktarımı", e);
        }
    }

    private String syncWithDeviceInternal(String host, String json) {
        HttpURLConnection connection = null;
        try {
            if (host == null || json == null || json.length() > 20 * 1024 * 1024) return "";
            String clean = host.trim().replaceFirst("^https?://", "").replaceAll("/.*$", "");
            if (clean.isEmpty()) return "";
            String address = clean.contains(":") ? clean : clean + ":" + LOCAL_SYNC_PORT;
            URL url = new URL("http://" + address + "/sync");
            connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("POST"); connection.setDoOutput(true);
            connection.setConnectTimeout(7000); connection.setReadTimeout(12000);
            connection.setRequestProperty("Content-Type", "application/json; charset=utf-8");
            connection.setRequestProperty("Connection", "close");
            byte[] bytes = json.getBytes(java.nio.charset.StandardCharsets.UTF_8);
            connection.setFixedLengthStreamingMode(bytes.length);
            try (java.io.OutputStream out = connection.getOutputStream()) { out.write(bytes); out.flush(); }
            int code = connection.getResponseCode();
            InputStream stream = code >= 200 && code < 300 ? connection.getInputStream() : connection.getErrorStream();
            if (stream == null) return "";
            ByteArrayOutputStream result = new ByteArrayOutputStream();
            try (InputStream in = stream) { byte[] b = new byte[8192]; int n; while ((n = in.read(b)) != -1) result.write(b, 0, n); }
            return code >= 200 && code < 300 ? result.toString("UTF-8") : "";
        } catch (Exception e) {
            android.util.Log.w("TERMOVEX", "Diğer cihaza bağlanılamadı", e);
            return "";
        } finally { if (connection != null) connection.disconnect(); }
    }

    private String findLocalIpv4Address() {
        try {
            Enumeration<NetworkInterface> interfaces = NetworkInterface.getNetworkInterfaces();
            java.util.ArrayList<String> fallback = new java.util.ArrayList<>();
            while (interfaces != null && interfaces.hasMoreElements()) {
                NetworkInterface network = interfaces.nextElement();
                if (!network.isUp() || network.isLoopback()) continue;
                Enumeration<InetAddress> addresses = network.getInetAddresses();
                while (addresses.hasMoreElements()) {
                    InetAddress address = addresses.nextElement();
                    if (!address.isLoopbackAddress() && address instanceof java.net.Inet4Address) {
                        String ip = address.getHostAddress();
                        if (ip == null || ip.startsWith("169.254.")) continue;
                        String name = network.getName().toLowerCase(java.util.Locale.ROOT);
                        if (name.contains("wlan") || name.contains("wifi") || name.contains("ap")) return ip;
                        fallback.add(ip);
                    }
                }
            }
            if (!fallback.isEmpty()) return fallback.get(0);
        } catch (Exception ignored) {}
        return null;
    }

    @Override protected void onDestroy() {
        // Yedek yalnızca üstteki OFF düğmesinin açıkça çağırdığı exitAppWithBackup() içinde alınır.
        localSyncRunning = false;
        if (localSyncServer != null) { try { localSyncServer.close(); } catch (Exception ignored) {} }
        super.onDestroy();
    }

    private void createAndShareServicePdf(String html, String phone, String target) {
        createAndSharePdf(html, phone, target, "TERMOVEX-Teknik-Servis");
    }

    private void createAndSharePdf(String html, String phone, String target, String filePrefix) {
        WebView pdfView = new WebView(this);
        pdfView.getSettings().setJavaScriptEnabled(false);
        pdfView.getSettings().setUseWideViewPort(true);
        pdfView.getSettings().setLoadWithOverviewMode(false);
        pdfView.getSettings().setTextZoom(100);
        pdfView.setBackgroundColor(android.graphics.Color.WHITE);
        setContentView(pdfView);
        pdfView.setWebViewClient(new WebViewClient() {
            private boolean handled = false;
            @Override public void onPageFinished(WebView view, String url) {
                if (handled) return;
                handled = true;
                pdfView.postDelayed(() -> {
                    try {
                        final float density = getResources().getDisplayMetrics().density;
                        final int pageWidth = Math.round(794f * density); // 794 CSS px = A4 genişliği
                        pdfView.measure(
                                View.MeasureSpec.makeMeasureSpec(pageWidth, View.MeasureSpec.EXACTLY),
                                View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
                        int contentHeight = Math.max(pdfView.getMeasuredHeight(),
                                (int) (pdfView.getContentHeight() * density));
                        contentHeight = Math.max(contentHeight, Math.round(1123f * density));
                        pdfView.layout(0, 0, pageWidth, contentHeight);

                        final float scale = 595f / pageWidth;
                        final int cssPageHeight = (int) Math.floor(842f / scale);
                        final int pageCount = Math.max(1, (int) Math.ceil(contentHeight / (double) cssPageHeight));
                        PdfDocument document = new PdfDocument();
                        for (int pageNumber = 0; pageNumber < pageCount; pageNumber++) {
                            PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(595, 842, pageNumber + 1).create();
                            PdfDocument.Page page = document.startPage(info);
                            android.graphics.Canvas canvas = page.getCanvas();
                            canvas.save();
                            canvas.scale(scale, scale);
                            int top = pageNumber * cssPageHeight;
                            canvas.clipRect(0, top, pageWidth, top + cssPageHeight);
                            canvas.translate(0, -top);
                            pdfView.draw(canvas);
                            canvas.restore();
                            document.finishPage(page);
                        }
                        File pdf = new File(getCacheDir(), filePrefix + ".pdf");
                        try (java.io.FileOutputStream output = new java.io.FileOutputStream(pdf)) {
                            document.writeTo(output);
                        }
                        document.close();
                        shareServicePdfFile(pdf, phone, target);
                    } catch (Exception e) {
                        restoreMainWebView();
                        showToast("PDF oluşturulamadı. Lütfen tekrar deneyin.");
                    }
                }, 550);
            }
        });
        pdfView.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null);
    }

    private void shareServicePdfFile(File pdf, String phone, String target) {
        try {
            ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME, pdf.getName().replace(".pdf", "-" + System.currentTimeMillis() + ".pdf"));
            values.put(MediaStore.MediaColumns.MIME_TYPE, "application/pdf");
            values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOCUMENTS + "/TERMOVEX/PDF/");
            values.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri uri = getContentResolver().insert(MediaStore.Files.getContentUri("external"), values);
            if (uri == null) throw new IllegalStateException("PDF kaydedilemedi");
            try (FileInputStream in = new FileInputStream(pdf); OutputStream out = getContentResolver().openOutputStream(uri)) {
                if (out == null) throw new IllegalStateException("PDF hedefi açılamadı");
                byte[] buffer = new byte[8192]; int count;
                while ((count = in.read(buffer)) > 0) out.write(buffer, 0, count);
            }
            ContentValues ready = new ContentValues(); ready.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContentResolver().update(uri, ready, null, null);
            restoreMainWebView();
            if ("save".equals(target)) {
                showToast("PDF kaydedildi: Belgeler/TERMOVEX/PDF");
                return;
            }
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("application/pdf");
            send.putExtra(Intent.EXTRA_STREAM, uri);
            send.putExtra(Intent.EXTRA_TEXT, pdf.getName().startsWith("TERMOVEX-Usta-Alacak") ? "TERMOVEX PRO bekleyen tahsilat bildirimi ektedir." : "TERMOVEX.PRO teknik servis formu");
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


    private String readLatestBackupPayloadFromStorage() {
        try {
            Uri collection = android.provider.MediaStore.Files.getContentUri("external");
            String relativePath = Environment.DIRECTORY_DOCUMENTS + "/TERMOVEX/Yedek/";
            String[] projection = { android.provider.MediaStore.MediaColumns._ID, android.provider.MediaStore.MediaColumns.DISPLAY_NAME };
            String selection = android.provider.MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + android.provider.MediaStore.MediaColumns.DISPLAY_NAME + " LIKE ? AND " + android.provider.MediaStore.MediaColumns.DISPLAY_NAME + " NOT LIKE ?";
            String[] args = { relativePath, "%TERMOVEX-Yedek-%.json", "%TERMOVEX-Yedek-Guncelleme-%" };
            try (android.database.Cursor cursor = getContentResolver().query(collection, projection, selection, args, android.provider.MediaStore.MediaColumns.DATE_MODIFIED + " DESC")) {
                if (cursor != null) while (cursor.moveToNext()) {
                    Uri candidate = Uri.withAppendedPath(collection, String.valueOf(cursor.getLong(0)));
                    try (InputStream in = getContentResolver().openInputStream(candidate); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                        if (in == null) continue;
                        byte[] buffer = new byte[8192]; int n;
                        while ((n = in.read(buffer)) != -1) { if (out.size() + n > 20 * 1024 * 1024) throw new IllegalStateException("Yedek çok büyük"); out.write(buffer, 0, n); }
                        String content = new String(out.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
                        if (isValidBackupPayload(content)) return content;
                    } catch (Exception fileError) { android.util.Log.w("TERMOVEX", "Son yedek okunamadı; önceki yedek deneniyor", fileError); }
                }
            }
        } catch (Exception e) { android.util.Log.w("TERMOVEX", "Son yedek otomatik bulunamadı", e); }
        // Android'in eski sürümlerinde daha önce oluşturulmuş uygulama klasörü yedeklerini tara.
        try {
            File documents = getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS);
            File folder = documents == null ? null : new File(new File(documents, "TERMOVEX"), "Yedek");
            File[] files = folder == null ? null : folder.listFiles((dir, name) -> name.endsWith(".json") && name.contains("TERMOVEX-Yedek-") && !name.contains("Guncelleme"));
            if (files != null) {
                java.util.Arrays.sort(files, (a, b) -> Long.compare(b.lastModified(), a.lastModified()));
                for (File file : files) if (file.isFile() && file.length() <= 20L * 1024 * 1024) {
                    try (InputStream in = new java.io.FileInputStream(file); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                        byte[] buffer = new byte[8192]; int n; while ((n = in.read(buffer)) != -1) out.write(buffer, 0, n);
                        String content = new String(out.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
                        if (isValidBackupPayload(content)) return content;
                    } catch (Exception ignored) { }
                }
            }
        } catch (Exception e) { android.util.Log.w("TERMOVEX", "Uygulama klasöründeki son yedek okunamadı", e); }
        return "";
    }

    // Yedek geri yükleme seçicisini doğrudan uygulamanın yedek klasöründe aç.
    private void openBackupRestorePicker() {
        try {
            Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("application/json");
            intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/json", "application/octet-stream"});
            if (Build.VERSION.SDK_INT >= 26) {
                Uri initialFolder = android.provider.DocumentsContract.buildDocumentUri(
                        "com.android.externalstorage.documents",
                        "primary:Documents/TERMOVEX/Yedek");
                intent.putExtra("android.provider.extra.INITIAL_URI", initialFolder);
            }
            startActivityForResult(intent, FILE_RESTORE_BACKUP);
        } catch (Exception e) {
            android.util.Log.e("TERMOVEX", "Yedek klasörü açılamadı", e);
            showToast("Yedek klasörü açılamadı. Dosya yöneticisinden Belgeler/TERMOVEX/Yedek klasörünü seçin.");
        }
    }

    private void readAndRestoreBackup(Uri uri) {
        if (uri == null) return;
        try (InputStream in = getContentResolver().openInputStream(uri);
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            if (in == null) throw new IllegalStateException("Dosya okunamadı");
            byte[] buffer = new byte[8192];
            int n;
            while ((n = in.read(buffer)) != -1) {
                if (out.size() + n > 20 * 1024 * 1024) throw new IllegalStateException("Yedek dosyası çok büyük");
                out.write(buffer, 0, n);
            }
            String content = new String(out.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
            runOnUiThread(() -> {
                if (webView != null) webView.evaluateJavascript(
                        "if(window.receiveNativeBackup){window.receiveNativeBackup(" + JSONObject.quote(content) + ");}", null);
            });
        } catch (Exception e) {
            android.util.Log.e("TERMOVEX", "Yedek dosyası okunamadı", e);
            showToast("Yedek dosyası okunamadı. Lütfen geçerli TERMOVEX JSON yedeğini seçin.");
        }
    }

    private void restoreMainWebView() { runOnUiThread(() -> setContentView(webView)); }
    private void showToast(String message) { runOnUiThread(() -> Toast.makeText(MainActivity.this, message, Toast.LENGTH_LONG).show()); }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_SAVE_TEMPLATE) {
            if (resultCode == RESULT_OK && data != null) {
                saveFaultTemplateToUri(data.getData());
            } else {
                showToast("Excel şablonu indirme işlemi iptal edildi.");
            }
            return;
        }
        if (requestCode == FILE_RESTORE_BACKUP) {
            if (resultCode == RESULT_OK && data != null) readAndRestoreBackup(data.getData());
            return;
        }
        if (requestCode == FILE_CHOOSER && uploadCallback != null) {
            Uri[] results;
            if (pendingReceiptCameraUri != null) {
                if (resultCode == RESULT_OK) results = new Uri[]{pendingReceiptCameraUri};
                else { try { getContentResolver().delete(pendingReceiptCameraUri, null, null); } catch (Exception ignored) {} results = null; }
                pendingReceiptCameraUri = null;
            } else results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            uploadCallback.onReceiveValue(results);
            uploadCallback = null;
        }
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
