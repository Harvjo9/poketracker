package app.poketrack.livingdex;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.webkit.ValueCallback;
import java.io.OutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Comparator;
import java.nio.charset.StandardCharsets;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

public class MainActivity extends Activity {
    private static final String APP_URL = "https://appassets.androidplatform.net/assets/www/index.html";
    private static final int REQUEST_BACKUP_SAVE = 501;
    private static final int REQUEST_BACKUP_IMPORT = 502;
    private static final int REQUEST_REPORT_SAVE = 503;
    private WebView webView;
    private ValueCallback<Uri[]> importCallback;
    private String pendingBackup;
    private String pendingReport;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        webView = new WebView(this);
        setContentView(webView);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // Needed for Android system document picker.
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);

        WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
            .build();
        webView.setWebViewClient(new WebViewClientCompat() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                WebResourceResponse local = assetLoader.shouldInterceptRequest(request.getUrl());
                if (local != null) return local;
                return cachedArtwork(request);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("appassets.androidplatform.net".equalsIgnoreCase(uri.getHost())) return false;
                if ("http".equalsIgnoreCase(uri.getScheme()) || "https".equalsIgnoreCase(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (Exception e) { Toast.makeText(MainActivity.this, "No browser found for that link", Toast.LENGTH_SHORT).show(); }
                }
                return true;
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> filePathCallback, WebChromeClient.FileChooserParams fileChooserParams) {
                if (importCallback != null) importCallback.onReceiveValue(null);
                importCallback = filePathCallback;
                try {
                    Intent intent = fileChooserParams.createIntent();
                    startActivityForResult(intent, REQUEST_BACKUP_IMPORT);
                    return true;
                } catch (Exception ex) {
                    importCallback = null;
                    filePathCallback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "Could not open file picker", Toast.LENGTH_LONG).show();
                    return false;
                }
            }
        });
        webView.addJavascriptInterface(new NativeBridge(), "PokeAndroid");
        webView.loadUrl(APP_URL);
    }

    // Public sprite files only; never intercept sign-in or Supabase requests.
    private static final long ART_CACHE_LIMIT = 32L * 1024 * 1024;
    private static final int ART_FILE_LIMIT = 2 * 1024 * 1024;
    private final Object artworkLock = new Object();

    private WebResourceResponse cachedArtwork(WebResourceRequest request) {
        Uri uri = request.getUrl();
        String path = uri.getPath();
        if (!"GET".equals(request.getMethod()) || !"https".equals(uri.getScheme())
            || !"raw.githubusercontent.com".equalsIgnoreCase(uri.getHost())
            || path == null || !path.startsWith("/PokeAPI/sprites/master/sprites/")
            || !path.matches("/PokeAPI/sprites/master/sprites/[A-Za-z0-9_./-]+[.]png")
            || path.contains("..") || uri.getQuery() != null) return null;
        HttpURLConnection connection = null;
        File temporary = null;
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(uri.toString().getBytes(StandardCharsets.UTF_8));
            StringBuilder name = new StringBuilder();
            for (byte b : hash) name.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
            File directory = new File(getCacheDir(), "poketrack-public-art");
            if (!directory.isDirectory() && !directory.mkdirs()) return null;
            File file = new File(directory, name + ".png");
            synchronized (artworkLock) {
                if (file.isFile()) { file.setLastModified(System.currentTimeMillis()); return new WebResourceResponse("image/png", null, new FileInputStream(file)); }
            }
            connection = (HttpURLConnection) new URL(uri.toString()).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(4000); connection.setReadTimeout(6000);
            if (connection.getResponseCode() != 200 || connection.getContentLengthLong() > ART_FILE_LIMIT) return null;
            temporary = File.createTempFile("art-", ".tmp", directory);
            try (InputStream in = connection.getInputStream(); FileOutputStream out = new FileOutputStream(temporary)) {
                byte[] header = new byte[8];
                int n = 0; while (n < header.length) { int count = in.read(header, n, header.length - n); if (count < 0) break; n += count; }
                if (n != 8 || !Arrays.equals(header, new byte[]{(byte)137,80,78,71,13,10,26,10})) return null;
                out.write(header);
                byte[] buffer = new byte[8192]; int size = 8, count;
                while ((count = in.read(buffer)) != -1) { size += count; if (size > ART_FILE_LIMIT) return null; out.write(buffer, 0, count); }
            }
            synchronized (artworkLock) {
                if (!file.isFile() && !temporary.renameTo(file)) return null;
                file.setLastModified(System.currentTimeMillis());
                File[] entries = directory.listFiles((dir, filename) -> filename.endsWith(".png"));
                if (entries != null) {
                    Arrays.sort(entries, Comparator.comparingLong(File::lastModified));
                    long total = 0; for (File entry : entries) total += entry.length();
                    for (File entry : entries) { if (total <= ART_CACHE_LIMIT) break; if (entry.equals(file)) continue; long size = entry.length(); if (entry.delete()) total -= size; }
                }
                return new WebResourceResponse("image/png", null, new FileInputStream(file));
            }
        } catch (Exception ignored) { return null; }
        finally { if (connection != null) connection.disconnect(); if (temporary != null) temporary.delete(); }
    }

    private class NativeBridge {
        @JavascriptInterface public void saveReport(String content, String filename, String mime) {
            if (content == null || content.length() > 8_000_000) return;
            if (!java.util.Arrays.asList("text/csv", "text/plain", "text/html", "application/json").contains(mime)) return;
            runOnUiThread(() -> {
                if (pendingReport != null) { Toast.makeText(MainActivity.this, "Finish the current report export first", Toast.LENGTH_SHORT).show(); return; }
                pendingReport = content;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(mime);
                intent.putExtra(Intent.EXTRA_TITLE, filename == null ? "poke-track-report.txt" : filename.replaceAll("[^A-Za-z0-9_.-]", "-"));
                try { startActivityForResult(intent, REQUEST_REPORT_SAVE); }
                catch (Exception e) { pendingReport = null; Toast.makeText(MainActivity.this, "No save location available", Toast.LENGTH_LONG).show(); }
            });
        }
        @JavascriptInterface public void saveBackup(String json, String filename) {
            if (json == null || json.length() > 8_000_000) return;
            runOnUiThread(() -> {
                pendingBackup = json;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("application/json");
                String safeName = filename == null ? "poke-track-backup.json" : filename.replaceAll("[^A-Za-z0-9_.-]", "-");
                intent.putExtra(Intent.EXTRA_TITLE, safeName);
                try { startActivityForResult(intent, REQUEST_BACKUP_SAVE); }
                catch (Exception e) { Toast.makeText(MainActivity.this, "No save location available", Toast.LENGTH_LONG).show(); }
            });
        }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_BACKUP_IMPORT) {
            if (importCallback != null) {
                importCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
                importCallback = null;
            }
            return;
        }
        if (requestCode == REQUEST_REPORT_SAVE) {
            try {
                if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingReport != null) {
                    try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
                        if (out == null) throw new Exception("No output stream");
                        out.write(pendingReport.getBytes(StandardCharsets.UTF_8));
                    }
                    Toast.makeText(this, "Report saved", Toast.LENGTH_SHORT).show();
                }
            } catch (Exception ex) { Toast.makeText(this, "Could not save report", Toast.LENGTH_LONG).show(); }
            finally { pendingReport = null; }
            return;
        }
        if (requestCode == REQUEST_BACKUP_SAVE) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingBackup != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
                    if (out == null) throw new Exception("No output stream");
                    out.write(pendingBackup.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this, "Backup saved", Toast.LENGTH_SHORT).show();
                    notifyBackupResult(true);
                } catch (Exception ex) { Toast.makeText(this, "Could not save backup", Toast.LENGTH_LONG).show(); notifyBackupResult(false); }
            }
            if (resultCode != RESULT_OK || data == null || data.getData() == null) notifyBackupResult(false);
            pendingBackup = null;
        }
    }

    private void notifyBackupResult(boolean saved) {
        if (webView != null) {
            webView.evaluateJavascript("if (window.PokeTrackBackupResult) window.PokeTrackBackupResult(" + (saved ? "true" : "false") + ");", null);
        }
    }

    @Override public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript("window.PokeTrackBack ? window.PokeTrackBack() : false", handled -> { if ("false".equals(handled)) finish(); });
        } else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (webView != null) { webView.destroy(); webView = null; }
        super.onDestroy();
    }
}
