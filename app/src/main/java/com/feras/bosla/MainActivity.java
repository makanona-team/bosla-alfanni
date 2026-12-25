package com.feras.bosla;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.util.Log;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/** غلاف خفيف: الواجهة صفحة مضمّنة داخل التطبيق، وهون بس اللي ما بيقدر عليه المتصفح. */
public class MainActivity extends Activity implements Compass.Out {
    static final String HOST = "appassets.androidplatform.net", BASE = "https://" + HOST + "/";
    static final int RQ_GPS = 1, RQ_OPEN = 2, RQ_SAVE = 3;
    static final String OSM = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
    private static final Pattern DEM = Pattern.compile("/dem/(\\d{1,4})/(\\d{1,4})\\.png"), MAP = Pattern.compile("/map/(\\d{1,2})/(\\d{1,7})/(\\d{1,7})\\.png"), SAT = Pattern.compile("/sat/(\\d{1,2})/(\\d{1,7})/(\\d{1,7})\\.jpg"),
            LAB = Pattern.compile("/lab/(\\d{1,2})/(\\d{1,7})/(\\d{1,7})\\.png"), POI = Pattern.compile("/poi/(\\d{1,5})/(\\d{1,5})\\.json");
    // نفس خرائط «مكاننا» المجانية
    static final String ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/", IMG = ESRI + "World_Imagery/MapServer/tile/{z}/{y}/{x}", NAMES = ESRI + "Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";

    private WebView web;
    private Compass compass;
    private boolean ready, want, resumed;
    private final ArrayList<String> queue = new ArrayList<>();
    private final ExecutorService ex = Executors.newCachedThreadPool();
    private byte[] saveData;
    private volatile String mapUrl = OSM, satUrl = IMG;
    private volatile boolean updating;
    private final Speech speech = new Speech();

    @Override
    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        compass = new Compass(this, this);
        mapUrl = getSharedPreferences("n", 0).getString("map", OSM);
        satUrl = getSharedPreferences("n", 0).getString("sat", IMG);
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        build();
        intent(getIntent());
        ex.execute(() -> Files.trim(new File(getCacheDir(), "map"), 80L << 20));
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void build() {
        ready = false;
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0F172A"));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web.addJavascriptInterface(new Bridge(), "N");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) Log.e("BOSLA_JS", m.message() + " @" + m.lineNumber());
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                return HOST.equals(u.getHost()) ? serve(u.getPath()) : null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                browse(u.toString());
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                v.destroy();
                build();
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(BASE);
        web.postDelayed(this::stuck, 25000);
    }

    /** إذا الواجهة ما اشتغلت (WebView قديم كتير) نعطي حل بدل شاشة فاضية. */
    private void stuck() {
        if (ready || isFinishing() || isDestroyed()) return;
        android.content.pm.PackageInfo p = WebView.getCurrentWebViewPackage();
        String id = p == null ? "com.google.android.webview" : p.packageName;
        new android.app.AlertDialog.Builder(this).setTitle("التطبيق ما فتح؟")
                .setMessage("غالباً «Android System WebView» بموبايلك قديم. حدّثه من المتجر وارجع افتح التطبيق.")
                .setPositiveButton("حدّثه", (d, w) -> {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + id))); }
                    catch (ActivityNotFoundException e) { browse("https://play.google.com/store/apps/details?id=" + id); }
                }).setNegativeButton("استنى", (d, w) -> { if (web != null) web.postDelayed(this::stuck, 25000); }).show();
    }

    // ===== ملفات الواجهة والبلاطات =====
    private static WebResourceResponse resp(int code, String mime, byte[] d) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        return new WebResourceResponse(mime, mime.startsWith("text") || mime.contains("javascript") ? "utf-8" : null, code, code == 200 ? "OK" : "Error", h, new ByteArrayInputStream(d));
    }

    private WebResourceResponse serve(String p) {
        try {
            if (p == null || p.equals("/") || p.isEmpty()) p = "/index.html";
            Matcher m = DEM.matcher(p);
            if (m.matches()) return resp(200, "image/png", dem(m.group(1), m.group(2)));
            m = MAP.matcher(p);
            if (m.matches()) return resp(200, "image/png", map(m.group(1), m.group(2), m.group(3)));
            m = SAT.matcher(p);
            if (m.matches()) return resp(200, "image/jpeg", sat(m.group(1), m.group(2), m.group(3)));
            m = LAB.matcher(p);
            if (m.matches()) return resp(200, "image/png", Files.get(NAMES.replace("{z}", m.group(1)).replace("{x}", m.group(2)).replace("{y}", m.group(3)), 1 << 20));
            m = POI.matcher(p);
            if (m.matches()) return resp(200, "text/json", poi(Integer.parseInt(m.group(1)), Integer.parseInt(m.group(2))));
            if (!p.matches("/[a-zA-Z0-9_.-]+")) return resp(404, "text/plain", new byte[0]);
            String t = p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".html") ? "text/html" : "application/octet-stream";
            try (InputStream in = getAssets().open("www" + p)) { return resp(200, t, Files.all(in, 8 << 20)); }
        } catch (Throwable e) { return resp(404, "text/plain", new byte[0]); }
    }

    private static boolean png(byte[] b) { return b.length > 100 && (b[0] & 255) == 0x89 && b[1] == 'P'; }

    /** خريطة الارتفاعات: محفوظة بالموبايل، وإلا من AWS، وإلا من خادم التطبيق. */
    private byte[] dem(String x, String y) throws Exception {
        File f = new File(getFilesDir(), "dem/" + x + "_" + y + ".png");
        if (f.exists()) { byte[] b = Files.read(f); if (png(b)) return b; }
        byte[] b;
        try { b = Files.get("https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/" + x + "/" + y + ".png", 1 << 20); }
        catch (Exception e) {
            if (BuildConfig.API_URL.isEmpty()) throw e;
            b = Files.get(BuildConfig.API_URL + "/dem?x=" + x + "&y=" + y, 1 << 20);
        }
        if (!png(b)) throw new Exception("png");
        Files.write(f, b);
        return b;
    }

    /** خريطة الأرض: تُحفظ بعد أول مشاهدة لتظهر بلا نت، وتتجدد كل شهر. */
    private byte[] map(String z, String x, String y) throws Exception {
        String u = mapUrl.replace("{z}", z).replace("{x}", x).replace("{y}", y);
        File f = new File(getCacheDir(), "map/" + Integer.toHexString(mapUrl.hashCode()) + "_" + z + "_" + x + "_" + y);
        boolean has = f.exists();
        if (has && System.currentTimeMillis() - f.lastModified() < 30L * 86400000) return Files.read(f);
        try { byte[] b = Files.get(u, 2 << 20); Files.write(f, b); return b; }
        catch (Exception e) { if (has) return Files.read(f); throw e; }
    }

    /** صور القمر الصناعي: بلا حفظ بالموبايل. المكبّرة الصغيرة كتير = «ما في صورة هون»، فالواجهة بتكبّر الأبعد. */
    private byte[] sat(String z, String x, String y) throws Exception {
        byte[] b = Files.get(satUrl.replace("{z}", z).replace("{x}", x).replace("{y}", y), 2 << 20);
        boolean img = png(b) || (b.length > 100 && (b[0] & 255) == 0xFF && (b[1] & 255) == 0xD8);
        if (!img || (Integer.parseInt(z) > 17 && b.length < 3000)) throw new Exception("sat");
        return b;
    }

    private long poiAt;

    /** أسماء المعالم من OpenStreetMap لمربع تكبير 14. بتنحفظ 3 أشهر، وبتشتغل بلا نت. */
    private synchronized byte[] poi(int x, int y) throws Exception {
        if (x > 16383 || y > 16383) throw new Exception("poi");
        File f = new File(getFilesDir(), "poi/" + x + "_" + y + ".json");
        boolean has = f.exists();
        if (has && System.currentTimeMillis() - f.lastModified() < 90L * 86400000) return Files.read(f);
        try {
            long w = poiAt + 1200 - System.currentTimeMillis();
            if (w > 0) Thread.sleep(w);
            String q = String.format(java.util.Locale.US, "[out:json][timeout:20][bbox:%.6f,%.6f,%.6f,%.6f];nwr[name][~\"^(amenity|shop|tourism|leisure|historic|office|man_made|healthcare|building)$\"~\".\"];out center tags 400;", lat(y + 1), lon(x), lat(y), lon(x + 1));
            byte[] b = Files.get("https://overpass-api.de/api/interpreter?data=" + java.net.URLEncoder.encode(q, "UTF-8"), 4 << 20);
            JSONObject j = new JSONObject(new String(b, StandardCharsets.UTF_8));
            if (j.has("remark")) throw new Exception("busy");
            org.json.JSONArray a = j.getJSONArray("elements"), o = new org.json.JSONArray();
            for (int i = 0; i < a.length(); i++) {
                JSONObject e = a.getJSONObject(i), t = e.optJSONObject("tags"), c = e.has("lat") ? e : e.optJSONObject("center");
                if (t == null || c == null) continue;
                String n = t.optString("name:ar", t.optString("name")), k = "";
                for (String s : new String[]{"amenity", "healthcare", "man_made", "tourism", "historic", "leisure", "office", "shop", "building"}) if (t.has(s)) { k = "shop".equals(s) || "office".equals(s) ? s : t.optString(s); break; }
                if (!n.isEmpty()) o.put(new org.json.JSONArray().put(n.length() > 40 ? n.substring(0, 40) : n).put(c.getDouble("lat")).put(c.getDouble("lon")).put(k));
            }
            byte[] r = o.toString().getBytes(StandardCharsets.UTF_8);
            Files.write(f, r);
            return r;
        } catch (Exception e) { if (has) return Files.read(f); throw e; }
        finally { poiAt = System.currentTimeMillis(); }
    }

    private static double lon(int x) { return x / 16384.0 * 360 - 180; }

    private static double lat(int y) { return Math.toDegrees(Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 16384.0)))); }

    // ===== تواصل مع الصفحة =====
    @Override
    public void js(String s) {
        runOnUiThread(() -> {
            if (!ready) { if (!s.startsWith("S(")) queue.add(s); return; }
            web.evaluateJavascript(s, null);
        });
    }

    @Override
    @SuppressWarnings("deprecation")
    public int rotation() { return getWindowManager().getDefaultDisplay().getRotation(); }

    private void cb(String fn, Object... a) {
        StringBuilder s = new StringBuilder(fn).append('(');
        for (int i = 0; i < a.length; i++) {
            if (i > 0) s.append(',');
            s.append(a[i] == null ? "null" : a[i] instanceof String ? JSONObject.quote((String) a[i]) : String.valueOf(a[i]));
        }
        js(s.append(')').toString().replace("\u2028", " ").replace("\u2029", " "));
    }

    private void browse(String u) {
        if (!u.matches("(?i)(https?|geo|tel|mailto):.*")) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
        catch (ActivityNotFoundException e) { cb("toast", "ما في تطبيق بيفتح هالرابط"); }
    }

    private void intent(Intent i) {
        if (i == null || i.getBooleanExtra("done", false)) return;
        String t = null;
        if (Intent.ACTION_VIEW.equals(i.getAction()) && i.getData() != null) t = i.getDataString();
        else if (Intent.ACTION_SEND.equals(i.getAction())) t = i.getStringExtra(Intent.EXTRA_TEXT);
        i.putExtra("done", true);
        if (t != null) cb("gotPlace", t.length() > 2000 ? t.substring(0, 2000) : t);
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); intent(i); }

    @Override
    protected void onResume() {
        super.onResume();
        resumed = true;
        web.onResume();
        if (want) compass.start();
        js("if(window.onShow)onShow()");
    }

    @Override protected void onPause() { resumed = false; speech.stop(); compass.stop(); web.onPause(); super.onPause(); }

    @Override protected void onDestroy() { compass.stop(); speech.close(); ex.shutdown(); web.destroy(); super.onDestroy(); }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (!ready) { super.onBackPressed(); return; }
        web.evaluateJavascript("goBack()", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    @Override
    public void onRequestPermissionsResult(int q, String[] p, int[] r) {
        if (q == RQ_GPS && want && resumed) compass.gps();
        if (q == RQ_GPS && !compass.coarse()) cb("GE", shouldShowRequestPermissionRationale(Manifest.permission.ACCESS_FINE_LOCATION) ? "perm" : "never");
    }

    @Override
    protected void onActivityResult(int q, int res, Intent d) {
        if (res != RESULT_OK || d == null || d.getData() == null) { if (q == RQ_OPEN || q == RQ_SAVE) cb("fileDone", "", null, null); saveData = null; return; }
        Uri u = d.getData();
        if (q == RQ_SAVE) {
            byte[] b = saveData;
            saveData = null;
            ex.execute(() -> {
                try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(b); o.flush(); cb("fileDone", "saved", null, null); }
                catch (Throwable e) { cb("fileDone", "err", "تعذّر حفظ الملف", null); }
            });
        } else if (q == RQ_OPEN) {
            ex.execute(() -> {
                try (InputStream in = getContentResolver().openInputStream(u)) {
                    byte[] b = Files.all(in, 10 << 20);
                    if (b.length > 3 && b[0] == 'P' && b[1] == 'K') b = kmz(b);
                    cb("fileDone", "open", new String(b, StandardCharsets.UTF_8), null);
                } catch (Throwable e) { cb("fileDone", "err", "ما قدرت أقرأ الملف. الأنواع المدعومة: KML وKMZ وCSV ونسخة التطبيق", null); }
            });
        }
    }

    private static byte[] kmz(byte[] b) throws Exception {
        try (ZipInputStream z = new ZipInputStream(new ByteArrayInputStream(b))) {
            ZipEntry e;
            while ((e = z.getNextEntry()) != null) if (e.getName().toLowerCase().endsWith(".kml")) return Files.all(z, 20 << 20);
        }
        throw new Exception("kml");
    }

    /** ما تناديه الصفحة. الصفحة من داخل التطبيق فقط، ولا يُفتح أي موقع خارجي هون. */
    final class Bridge {
        @JavascriptInterface
        public String info() {
            try {
                android.content.SharedPreferences p = getSharedPreferences("n", 0);
                String id = p.getString("id", "");
                if (id.isEmpty()) { id = UUID.randomUUID().toString().replace("-", ""); p.edit().putString("id", id).apply(); }
                return new JSONObject().put("ver", BuildConfig.VERSION_NAME).put("code", BuildConfig.VERSION_CODE).put("api", BuildConfig.API_URL)
                        .put("id", id).put("brand", Build.BRAND).put("model", Build.MODEL).put("sdk", Build.VERSION.SDK_INT).put("mag", compass.hasCompass()).toString();
            } catch (Exception e) { return "{}"; }
        }

        @JavascriptInterface
        public void ready() {
            runOnUiThread(() -> { ready = true; for (String s : queue) web.evaluateJavascript(s, null); queue.clear(); });
        }

        @JavascriptInterface
        public void start() {
            runOnUiThread(() -> {
                want = true;
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                if (resumed) compass.start();
                if (!compass.fine()) requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, RQ_GPS);
            });
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> { want = false; compass.stop(); getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }

        @JavascriptInterface
        public void settings(String w) {
            runOnUiThread(() -> {
                try {
                    if ("gps".equals(w)) startActivity(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS));
                    else if ("tts".equals(w)) startActivity(new Intent(android.speech.tts.TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA));
                    else if ("install".equals(w)) startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
                    else startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                } catch (ActivityNotFoundException e) { cb("toast", "افتح الإعدادات من الموبايل"); }
            });
        }

        @JavascriptInterface
        public String load(String n) {
            if (!n.matches("[a-z]{1,12}")) return "";
            try { return new String(Files.read(new File(getFilesDir(), "data/" + n + ".json")), StandardCharsets.UTF_8); } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public synchronized boolean save(String n, String s) {
            if (!n.matches("[a-z]{1,12}")) return false;
            try { Files.write(new File(getFilesDir(), "data/" + n + ".json"), s.getBytes(StandardCharsets.UTF_8)); return true; } catch (Exception e) { return false; }
        }

        @JavascriptInterface
        public String crash() {
            File f = new File(getFilesDir(), "crash.txt");
            try { String s = new String(Files.read(f), StandardCharsets.UTF_8); f.delete(); return s; } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public boolean online() {
            ConnectivityManager m = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkCapabilities c = m.getNetworkCapabilities(m.getActiveNetwork());
            return c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        }

        @JavascriptInterface
        public boolean hasDem(int x, int y) { return new File(getFilesDir(), "dem/" + x + "_" + y + ".png").exists(); }

        @JavascriptInterface
        public long used() { return Files.size(new File(getFilesDir(), "poi")) + Files.size(new File(getFilesDir(), "dem")) + Files.size(new File(getCacheDir(), "map")); }

        @JavascriptInterface
        public void wipeMaps() { Files.wipe(new File(getFilesDir(), "poi")); Files.wipe(new File(getFilesDir(), "dem")); Files.wipe(new File(getCacheDir(), "map")); }

        @JavascriptInterface
        public void map(String u) {
            if (u == null || u.isEmpty()) u = OSM;
            if (!u.matches("https://[a-zA-Z0-9.-]+/\\S*") || !u.contains("{z}") || !u.contains("{x}") || !u.contains("{y}")) return;
            mapUrl = u;
            getSharedPreferences("n", 0).edit().putString("map", u).apply();
        }

        @JavascriptInterface
        public void sat(String u) {
            if (u == null || u.isEmpty()) u = IMG;
            if (!u.matches("https://[a-zA-Z0-9.-]+/\\S*") || !u.contains("{z}") || !u.contains("{x}") || !u.contains("{y}")) return;
            satUrl = u;
            getSharedPreferences("n", 0).edit().putString("sat", u).apply();
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createOneShot(Math.max(10, Math.min(400, ms)), VibrationEffect.DEFAULT_AMPLITUDE));
        }

        @JavascriptInterface
        public void share(String t) {
            runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "شارك")));
        }

        @JavascriptInterface
        public void copy(String t) {
            runOnUiThread(() -> ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("bosla", t)));
        }

        @JavascriptInterface
        public String voice(boolean start) { if (start) runOnUiThread(() -> speech.init(MainActivity.this)); return speech.state(); }

        @JavascriptInterface
        public void say(String s) { if (s != null && s.length() < 200) speech.say(s); }

        /** إشارة الصحن من شبكته المحلية. الجواب: twSigIn(خطأ, json) */
        @JavascriptInterface
        public void sig(String ip, String user, String pw) {
            ex.execute(() -> {
                try { cb("twSigIn", "", Airos.signal(getApplicationContext(), ip, user, pw).toString()); }
                catch (Throwable e) { String m = e.getMessage(); cb("twSigIn", m == null || !m.matches(".*[\\u0600-\\u06FF].*") ? "ما قدرت أقرا الإشارة" : m, ""); }
            });
        }

        @JavascriptInterface
        public void sigForget() { Airos.forget(); }

        @JavascriptInterface
        public void open(String u) { runOnUiThread(() -> browse(u)); }

        @JavascriptInterface
        public void exportFile(String name, String mime, String text) {
            runOnUiThread(() -> {
                saveData = text.getBytes(StandardCharsets.UTF_8);
                try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, name), RQ_SAVE); }
                catch (ActivityNotFoundException e) { saveData = null; cb("fileDone", "err", "الموبايل ما فيه مدير ملفات", null); }
            });
        }

        @JavascriptInterface
        public void importFile() {
            runOnUiThread(() -> {
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), RQ_OPEN); }
                catch (ActivityNotFoundException e) { cb("fileDone", "err", "الموبايل ما فيه مدير ملفات", null); }
            });
        }

        /** رابط مختصر من خرائط غوغل ← الرابط الكامل اللي فيه الإحداثيات. */
        @JavascriptInterface
        public void resolve(String u) {
            ex.execute(() -> {
                String r = "";
                try {
                    String cur = u;
                    for (int i = 0; i < 6; i++) {
                        URL x = new URL(cur);
                        String h = x.getHost().toLowerCase();
                        if (!x.getProtocol().equals("https") || !(h.equals("maps.app.goo.gl") || h.equals("goo.gl") || h.equals("g.co") || h.matches("([a-z0-9-]+\\.)*google\\.[a-z.]{2,6}"))) break;
                        HttpURLConnection c = (HttpURLConnection) x.openConnection();
                        c.setInstanceFollowRedirects(false);
                        c.setConnectTimeout(10000);
                        c.setReadTimeout(10000);
                        c.setRequestProperty("User-Agent", "Mozilla/5.0");
                        int k = c.getResponseCode();
                        String l = c.getHeaderField("Location");
                        c.disconnect();
                        r = cur;
                        if (k < 300 || k >= 400 || l == null) break;
                        cur = new URL(x, l).toString();
                        r = cur;
                    }
                } catch (Throwable ignored) { }
                cb("gotLink", r);
            });
        }

        @JavascriptInterface
        public void bars(String color, boolean light) {
            if (!color.matches("#[0-9a-fA-F]{6}")) return;
            runOnUiThread(() -> {
                int c = Color.parseColor(color);
                getWindow().setStatusBarColor(c);
                getWindow().setNavigationBarColor(c);
                web.setBackgroundColor(c);
                getWindow().getDecorView().setSystemUiVisibility(light ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
            });
        }

        @JavascriptInterface
        public boolean dark() { return (getResources().getConfiguration().uiMode & 0x30) == 0x20; }

        @JavascriptInterface
        public void update(String url, String sha) {
            if (updating) return;
            if (!getPackageManager().canRequestPackageInstalls()) { cb("updDone", "perm", ""); return; }
            updating = true;
            ex.execute(() -> {
                try {
                    File f = Updater.download(MainActivity.this, url, sha, p -> cb("updPct", p));
                    cb("updDone", "install", "");
                    Updater.install(MainActivity.this, f);
                } catch (Throwable e) { cb("updDone", "err", e.getMessage() == null ? "تعذّر التنزيل" : e.getMessage()); }
                finally { updating = false; }
            });
        }
    }
}
