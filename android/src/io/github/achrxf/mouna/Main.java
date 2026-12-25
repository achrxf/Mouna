package io.github.achrxf.mouna;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.Color;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Arrays;

/**
 * Mouna as an Android app: one full screen page, with every file inside the app.
 * The page keeps its web address, so links made here also open in a browser, but nothing is loaded from that site.
 */
public class Main extends Activity {
    private static final String HOST = "achrxf.github.io", PATH = "/Mouna/", HOME = "https://" + HOST + PATH;
    private static final int PICK = 1, SAVE = 2;

    private WebView web;
    private ValueCallback<Uri[]> picking;
    private Uri photo;
    private String saving;

    @Override
    protected void onCreate(Bundle old) {
        super.onCreate(old);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.ground));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Phone(), "MounaAndroid");
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Chooser());
        setContentView(web);
        web.loadUrl(old == null ? wanted(getIntent()) : HOME);
    }

    /** Only Mouna's own address is ever opened in here. */
    private static boolean ours(Uri u) {
        return u != null && "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPath() != null && (u.getPath() + "/").startsWith(PATH);
    }

    private static String wanted(Intent i) {
        Uri u = i == null ? null : i.getData();
        // a profile someone shared, handed over by the browser: mouna://open?l=see-...
        if (u != null && "mouna".equals(u.getScheme()) && u.isHierarchical()) {
            String l = u.getQueryParameter("l");
            return l != null && l.matches("(see|join)-[A-Za-z0-9_-]{86}") ? HOME + "#" + l : HOME;
        }
        if (!ours(u)) return HOME;
        String q = u.getEncodedQuery(), f = u.getEncodedFragment();
        return HOME + (q == null ? "" : "?" + q) + (f == null ? "" : "#" + f);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        Uri u = i.getData();
        if (ours(u) || (u != null && "mouna".equals(u.getScheme()))) web.loadUrl(wanted(i));
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("!!(window.mounaBack && mounaBack())", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String did) {
                if (!"true".equals(did)) moveTaskToBack(true);
            }
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        setContentView(new View(this));
        web.destroy();
        super.onDestroy();
    }

    /** Files come from inside the app. */
    private class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String p = u.getPath();
            if (p != null && p.startsWith(PATH)) {
                p = p.substring(PATH.length());
                if (p.isEmpty()) p = "index.html";
                try {
                    InputStream in = getAssets().open("www/" + p);
                    return new WebResourceResponse(type(p), text(p) ? "utf-8" : null, in);
                } catch (IOException e) {
                    // not one of ours: answered below
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        }

        // overrides the method of Android 7 and later; the library used to compile does not know it yet
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (ours(r.getUrl())) return false;
            start(new Intent(Intent.ACTION_VIEW, r.getUrl()));
            return true;
        }
    }

    private static boolean text(String p) {
        return !p.endsWith(".webp") && !p.endsWith(".png") && !p.endsWith(".woff2") && !p.endsWith(".wasm") && !p.endsWith(".bin");
    }

    private static String type(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".wasm")) return "application/wasm";
        if (p.endsWith(".bin")) return "application/octet-stream";
        return "text/plain";
    }

    private boolean start(Intent i) {
        try {
            startActivity(i);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    /** Choosing a photo or a backup file. */
    private class Chooser extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams p) {
            if (picking != null) picking.onReceiveValue(null);
            picking = done;
            boolean image = false;
            for (String a : p.getAcceptTypes()) image |= a != null && a.startsWith("image");
            Intent pick = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*");
            Intent ask = Intent.createChooser(pick, null);
            Intent camera = image ? camera() : null;
            if (camera != null) ask.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] {camera});
            try {
                startActivityForResult(ask, PICK);
            } catch (RuntimeException e) {
                picked(null);
            }
            return true;
        }
    }

    /** The camera writes into the phone's own pictures, so the app needs no permission. Android 10 and later. */
    private Intent camera() {
        if (Build.VERSION.SDK_INT < 29) return null;
        try {
            ContentValues c = new ContentValues();
            c.put(MediaStore.Images.Media.DISPLAY_NAME, "mouna-" + System.currentTimeMillis() + ".jpg");
            c.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            photo = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c);
            if (photo == null) return null;
            Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo);
            i.setClipData(ClipData.newRawUri("", photo));
            return i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        } catch (RuntimeException e) {
            photo = null;
            return null;
        }
    }

    private void picked(Uri u) {
        if (photo != null && !photo.equals(u)) {
            try {
                getContentResolver().delete(photo, null, null);
            } catch (RuntimeException e) {
                // an empty picture stays behind: nothing depends on it
            }
        }
        photo = null;
        if (picking != null) picking.onReceiveValue(u == null ? null : new Uri[] {u});
        picking = null;
    }

    private boolean taken() {
        if (photo == null) return false;
        try (InputStream in = getContentResolver().openInputStream(photo)) {
            return in != null && in.read() >= 0;
        } catch (IOException | RuntimeException e) {
            return false;
        }
    }

    @Override
    protected void onActivityResult(int what, int result, Intent data) {
        super.onActivityResult(what, result, data);
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (what == PICK) {
            picked(u != null ? u : result == RESULT_OK && taken() ? photo : null);
        } else if (what == SAVE && u != null && saving != null) {
            boolean ok = false;
            try (OutputStream out = getContentResolver().openOutputStream(u)) {
                out.write(saving.getBytes("UTF-8"));
                ok = true;
            } catch (IOException | RuntimeException e) {
                // told below
            }
            web.evaluateJavascript("mounaSaved(" + ok + ")", null);
        }
        if (what == SAVE) saving = null;
    }

    private ShortcutInfo shortcut(String id, String label) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(HOME + "?go=" + id), this, Main.class);
        return new ShortcutInfo.Builder(this, id).setShortLabel(label).setIcon(Icon.createWithResource(this, R.mipmap.ic_launcher)).setIntent(i).build();
    }

    /** What the page may ask of the phone. */
    public class Phone {
        @JavascriptInterface
        public void save(final String name, final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    saving = text;
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, name);
                    try {
                        startActivityForResult(i, SAVE);
                    } catch (RuntimeException e) {
                        saving = null;
                        web.evaluateJavascript("mounaSaved(false)", null);
                    }
                }
            });
        }

        @JavascriptInterface
        public void share(final String name, final String url) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    start(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain")
                        .putExtra(Intent.EXTRA_SUBJECT, name).putExtra(Intent.EXTRA_TEXT, name + "\n" + url), null));
                }
            });
        }

        /** Give a file (the list as a picture or a PDF) to another app. */
        @JavascriptInterface
        public void shareFile(final String name, final String type, final String data) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    boolean ok = false;
                    try {
                        Uri u = Files.keep(Main.this, name, Base64.decode(data, Base64.DEFAULT));
                        Intent i = new Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, u);
                        i.setClipData(ClipData.newRawUri("", u));
                        ok = start(Intent.createChooser(i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), null));
                    } catch (IOException | RuntimeException e) {
                        // told below
                    }
                    if (!ok) web.evaluateJavascript("mounaSaved(false)", null);
                }
            });
        }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Mouna", text));
                }
            });
        }

        /** Hold the app's icon: straight to the day's log or to the list, in the language of the app. */
        @JavascriptInterface
        public void shortcuts(final String quick, final String buy) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        ((ShortcutManager) getSystemService("shortcut")).setDynamicShortcuts(Arrays.asList(shortcut("quick", quick), shortcut("buy", buy)));
                    } catch (RuntimeException e) {
                        // the app works without them
                    }
                }
            });
        }

        @JavascriptInterface
        public void awake(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    int f = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
                    if (on) getWindow().addFlags(f); else getWindow().clearFlags(f);
                }
            });
        }

        @JavascriptInterface
        public void bars(final int r, final int g, final int b) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    int c = Color.rgb(r, g, b), light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 0x10; // 0x10: the same for the bottom bar
                    getWindow().setStatusBarColor(c);
                    getWindow().setNavigationBarColor(c);
                    web.setBackgroundColor(c);
                    View v = getWindow().getDecorView();
                    int now = v.getSystemUiVisibility();
                    v.setSystemUiVisibility(r + g + b > 380 ? now | light : now & ~light);
                }
            });
        }
    }
}
