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
import android.graphics.pdf.PdfDocument;
import android.view.View;
import android.os.Environment;
import android.os.Bundle;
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
                runOnUiThread(() -> createAndShareServicePdf(html, phone, "whatsapp"));
            }
            @JavascriptInterface public void createServicePdfForInstagram(String html) {
                runOnUiThread(() -> createAndShareServicePdf(html, "", "instagram"));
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

                        final int pageHeight = 1122; // A4 oranı, aynı ölçekle sayfalara bölünür
                        final float scale = 595f / pageWidth;
                        int pageCount = Math.max(1, (int) Math.ceil(contentHeight / (double) pageHeight));
                        PdfDocument document = new PdfDocument();
                        for (int pageNumber = 0; pageNumber < pageCount; pageNumber++) {
                            PdfDocument.PageInfo info = new PdfDocument.PageInfo.Builder(595, 842, pageNumber + 1).create();
                            PdfDocument.Page page = document.startPage(info);
                            android.graphics.Canvas canvas = page.getCanvas();
                            canvas.save();
                            canvas.scale(scale, scale);
                            canvas.clipRect(0, 0, pageWidth, pageHeight);
                            canvas.translate(0, -pageNumber * pageHeight);
                            pdfView.draw(canvas);
                            canvas.restore();
                            document.finishPage(page);
                        }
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
