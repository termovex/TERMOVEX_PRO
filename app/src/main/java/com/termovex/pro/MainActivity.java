package com.termovex.pro;

import android.app.Activity;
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
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.os.Environment;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PageRange;
import android.content.ContentValues;
import android.provider.MediaStore;
import java.io.File;
import java.io.FileInputStream;
import java.io.OutputStream;

public class MainActivity extends Activity {
    private WebView webView;
    private ValueCallback<Uri[]> uploadCallback;
    private static final int FILE_CHOOSER = 1001;

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);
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
                runOnUiThread(() -> createAndShareServicePdf(html, phone));
            }
            @JavascriptInterface public void createBackupDocument(String content) {
                runOnUiThread(() -> {
                    try {
                        android.content.ContentValues values = new android.content.ContentValues();
                        values.put(android.provider.MediaStore.Downloads.DISPLAY_NAME, "TERMOVEX-PRO-Yedek.json");
                        values.put(android.provider.MediaStore.Downloads.MIME_TYPE, "application/json");
                        Uri uri = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                        if (uri != null) {
                            try (java.io.OutputStream out = getContentResolver().openOutputStream(uri)) {
                                out.write(content.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                            }
                            Toast.makeText(MainActivity.this, "Yedek İndirilenler klasörüne kaydedildi", Toast.LENGTH_LONG).show();
                        }
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Yedek kaydedilemedi", Toast.LENGTH_LONG).show();
                    }
                });
            }
        }, "TermovexNative");
        webView.loadUrl("file:///android_asset/index.html");
    }


    private void createAndShareServicePdf(String html, String phone) {
        WebView pdfView = new WebView(this);
        pdfView.getSettings().setJavaScriptEnabled(false);
        setContentView(pdfView);
        pdfView.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                PrintDocumentAdapter adapter = pdfView.createPrintDocumentAdapter("TERMOVEX-Teknik-Servis");
                PrintAttributes attributes = new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .setResolution(new PrintAttributes.Resolution("termovex", "TERMOVEX PDF", 300, 300))
                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                        .build();
                adapter.onLayout(null, attributes, new CancellationSignal(), new PrintDocumentAdapter.LayoutResultCallback() {
                    @Override public void onLayoutFinished(PrintDocumentInfo info, boolean changed) {
                        File pdf = new File(getCacheDir(), "TERMOVEX-Teknik-Servis.pdf");
                        try {
                            ParcelFileDescriptor descriptor = ParcelFileDescriptor.open(pdf,
                                    ParcelFileDescriptor.MODE_CREATE | ParcelFileDescriptor.MODE_TRUNCATE | ParcelFileDescriptor.MODE_READ_WRITE);
                            adapter.onWrite(new PageRange[]{PageRange.ALL_PAGES}, descriptor, new CancellationSignal(), new PrintDocumentAdapter.WriteResultCallback() {
                                @Override public void onWriteFinished(PageRange[] pages) {
                                    try { descriptor.close(); shareServicePdfFile(pdf, phone); }
                                    catch (Exception e) { restoreMainWebView(); showToast("PDF paylaşımı başlatılamadı."); }
                                }
                                @Override public void onWriteFailed(CharSequence error) {
                                    try { descriptor.close(); } catch (Exception ignored) {}
                                    restoreMainWebView(); showToast("PDF oluşturulamadı.");
                                }
                            });
                        } catch (Exception e) { restoreMainWebView(); showToast("PDF dosyası oluşturulamadı."); }
                    }
                    @Override public void onLayoutFailed(CharSequence error) {
                        restoreMainWebView(); showToast("Teknik servis formu PDF'e dönüştürülemedi.");
                    }
                }, null);
            }
        });
        pdfView.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null);
    }

    private void shareServicePdfFile(File pdf, String phone) {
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
            send.setPackage("com.whatsapp");
            try { startActivity(send); }
            catch (ActivityNotFoundException e) {
                send.setPackage("com.whatsapp.w4b");
                try { startActivity(send); }
                catch (ActivityNotFoundException ex) { send.setPackage(null); startActivity(Intent.createChooser(send, "Teknik servis PDF formunu paylaş")); }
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
