package com.feras.bosla;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.security.cert.X509Certificate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import javax.net.ssl.HostnameVerifier;
import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSocketFactory;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

/** قراءة إشارة صحن Ubiquiti (airOS 6 و8) مباشرة من الواي فاي أو كبل الشبكة، بلا إنترنت. قراءة بس، وعناوين داخلية بس. كلمة السر ما بتنحفظ. */
final class Airos {

    static final String PRIV = "^(10\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}|192\\.168\\.\\d{1,3}\\.\\d{1,3}|172\\.(1[6-9]|2\\d|3[01])\\.\\d{1,3}\\.\\d{1,3})(:\\d{2,5})?$";
    private static final int MAX = 2 * 1024 * 1024;
    private static final Map<String, Sess> SESS = new HashMap<>();

    /** شبكة الواي فاي أو الكبل اللي عليها الصحن: أندرويد بيتجاهلها عادةً إذا ما فيها إنترنت. */
    private static volatile android.net.Network NET;

    static final class Sess {
        String proto = "http", cookie = "", csrf = "", pw = "";
        int ver = 6;
        long t = 0;
    }

    static final class Res {
        int code;
        String body = "", location = "", csrf = "";
        StringBuilder cookies = new StringBuilder();
    }

    /** يعيد JSON: {v, st (status.cgi), sta (sta.cgi)} أو يرمي استثناء برسالة مفهومة. okPw[0] = كلمة السر التي نجحت. */
    static JSONObject read(String ip, String user, List<String> cands, String[] okPw) throws Exception {
        if (ip == null || !ip.matches(PRIV)) throw new Exception("عنوان غير مسموح");
        Sess s;
        synchronized (SESS) {
            s = SESS.get(ip);
        }
        if (s != null && System.currentTimeMillis() - s.t < 15 * 60_000L) {
            try {
                JSONObject o = fetchAll(ip, s);
                okPw[0] = s.pw;
                return o;
            } catch (Exception relogin) {
                // انتهت الجلسة: دخول جديد
            }
        }
        s = login(ip, user, cands);
        synchronized (SESS) {
            SESS.put(ip, s);
        }
        okPw[0] = s.pw;
        return fetchAll(ip, s);
    }

    static void forget() { synchronized (SESS) { SESS.clear(); } }

    /** الإشارة الحالية: {s: dBm أو 0 إذا ما في ربط, host, mode} */
    static JSONObject signal(android.content.Context c, String ip, String user, String pw) throws Exception {
        android.net.ConnectivityManager cm = (android.net.ConnectivityManager) c.getSystemService(android.content.Context.CONNECTIVITY_SERVICE);
        java.util.ArrayList<android.net.Network> nets = new java.util.ArrayList<>();
        if (NET != null) nets.add(NET);
        for (int t : new int[]{android.net.NetworkCapabilities.TRANSPORT_ETHERNET, android.net.NetworkCapabilities.TRANSPORT_WIFI})
            for (android.net.Network n : cm.getAllNetworks()) {
                android.net.NetworkCapabilities k = cm.getNetworkCapabilities(n);
                if (k != null && k.hasTransport(t) && !nets.contains(n)) nets.add(n);
            }
        nets.add(null);
        Exception err = null;
        for (android.net.Network n : nets) {
            NET = n;
            try {
                JSONObject o = read(ip, user, java.util.Collections.singletonList(pw), new String[1]), st = new JSONObject(o.getString("st")), w = st.optJSONObject("wireless"), h = st.optJSONObject("host");
                JSONArray a = new JSONArray(o.getString("sta"));
                int sig = w == null ? 0 : w.optInt("signal", 0);
                String mode = w == null ? "" : w.optString("mode");
                if (sig >= 0 || mode.startsWith("ap")) {
                    sig = 0;
                    for (int i = 0; i < a.length(); i++) { int x = a.getJSONObject(i).optInt("signal", 0); if (x < 0 && (sig == 0 || x > sig)) sig = x; }
                }
                if (sig <= -96) sig = 0;
                return new JSONObject().put("s", sig).put("host", h == null ? "" : h.optString("hostname")).put("mode", mode);
            } catch (Exception e) { err = e; if (String.valueOf(e.getMessage()).contains("مرفوضة")) throw e; }
        }
        NET = null;
        throw err;
    }

    private static Sess login(String ip, String user, List<String> cands) throws Exception {
        String lastErr = "لا توجد كلمات سر";
        for (String proto : new String[]{"http", "https"}) {
            boolean reached = false;
            for (String pw : cands) {
                Sess s = new Sess();
                s.proto = proto;
                s.pw = pw;
                try {
                    // airOS 8: /api/auth
                    String form = "username=" + URLEncoder.encode(user, "UTF-8") + "&password=" + URLEncoder.encode(pw, "UTF-8");
                    Res a = http(proto + "://" + ip + "/api/auth", "POST", "", "", "application/x-www-form-urlencoded", form.getBytes(StandardCharsets.UTF_8));
                    reached = true;
                    if (a.code == 200 && a.body.trim().startsWith("{")) {
                        s.ver = 8;
                        s.cookie = a.cookies.toString();
                        s.csrf = a.csrf;
                        s.t = System.currentTimeMillis();
                        return s;
                    }
                    if (a.code >= 301 && a.code <= 308 && a.location.startsWith("https")) { reached = false; break; }   // الجهاز بدو https
                    if (a.code == 401 || a.code == 403) {
                        lastErr = "كلمة السر مرفوضة";
                        continue;
                    }
                    // airOS 6: login.cgi متعدد الأجزاء مع AIROS_SESSIONID
                    String sid = rnd32();
                    String bd = "----npa" + rnd32().substring(0, 8);
                    byte[] body = multipart(bd, user, pw);
                    String ck0 = "AIROS_SESSIONID=" + sid;
                    Res l = http(proto + "://" + ip + "/login.cgi", "POST", ck0, "", "multipart/form-data; boundary=" + bd, body);
                    if (l.body.contains("Missing session id")) {
                        lastErr = "airOS 8 رفض الدخول";
                        continue;
                    }
                    String ck = l.cookies.length() > 0 ? ck0 + "; " + l.cookies : ck0;
                    if (l.code == 302 || l.code == 301) {
                        if (l.location.contains("login")) {
                            lastErr = "كلمة السر مرفوضة";
                            continue;
                        }
                        try {
                            http(proto + "://" + ip + "/cookiechecker?uri=/index.cgi", "GET", ck, "", null, null);
                            http(proto + "://" + ip + "/login.cgi", "POST", ck, "", "multipart/form-data; boundary=" + bd, body);
                        } catch (Exception ignored) {
                        }
                        s.ver = 6;
                        s.cookie = ck;
                        s.t = System.currentTimeMillis();
                        return s;
                    }
                    lastErr = "كلمة السر مرفوضة";
                } catch (Exception e) {
                    lastErr = "الموبايل ما عم يوصل للصحن على " + ip;
                    break;   // مشكلة اتصال: لا فائدة من تجربة كلمات أخرى على نفس البروتوكول
                }
            }
            if (reached && lastErr.contains("مرفوضة")) break;   // وصلنا ورُفضت كلمات السر: لا حاجة لـ https
        }
        throw new Exception(lastErr);
    }

    private static JSONObject fetchAll(String ip, Sess s) throws Exception {
        String base = s.proto + "://" + ip;
        Res st = http(base + "/status.cgi", "GET", s.cookie, s.csrf, null, null);
        if (st.code != 200 || !st.body.trim().startsWith("{")) throw new Exception("status " + st.code);
        String sta = "";
        try {
            Res r = http(base + "/sta.cgi", "GET", s.cookie, s.csrf, null, null);
            if (r.code == 200 && r.body.trim().startsWith("[")) sta = r.body;
        } catch (Exception ignored) {
        }
        if (sta.isEmpty()) {
            try {
                JSONObject j = new JSONObject(st.body);
                JSONArray a = j.optJSONObject("wireless") != null ? j.getJSONObject("wireless").optJSONArray("sta") : null;
                if (a != null) sta = a.toString();
            } catch (Exception ignored) {
            }
        }
        s.t = System.currentTimeMillis();
        JSONObject o = new JSONObject();
        o.put("v", s.ver);
        o.put("st", st.body);
        o.put("sta", sta.isEmpty() ? "[]" : sta);
        return o;
    }

    private static byte[] multipart(String bd, String user, String pw) {
        String nl = "\r\n";
        String b = "--" + bd + nl + "Content-Disposition: form-data; name=\"username\"" + nl + nl + user + nl
                + "--" + bd + nl + "Content-Disposition: form-data; name=\"password\"" + nl + nl + pw + nl
                + "--" + bd + nl + "Content-Disposition: form-data; name=\"uri\"" + nl + nl + "/" + nl
                + "--" + bd + "--" + nl;
        return b.getBytes(StandardCharsets.UTF_8);
    }

    private static String rnd32() {
        SecureRandom r = new SecureRandom();
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < 32; i++) b.append("0123456789abcdef".charAt(r.nextInt(16)));
        return b.toString();
    }

    private static Res http(String url, String method, String cookie, String csrf, String ctype, byte[] body) throws Exception {
        HttpURLConnection c = (HttpURLConnection) (NET == null ? new URL(url).openConnection() : NET.openConnection(new URL(url)));
        if (c instanceof HttpsURLConnection) {
            ((HttpsURLConnection) c).setSSLSocketFactory(trustAll());
            ((HttpsURLConnection) c).setHostnameVerifier(ANY_HOST);
        }
        try {
            c.setRequestMethod(method);
            c.setConnectTimeout(2500);
            c.setReadTimeout(5000);
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            if (cookie != null && !cookie.isEmpty()) c.setRequestProperty("Cookie", cookie);
            if (csrf != null && !csrf.isEmpty()) c.setRequestProperty("X-CSRF-ID", csrf);
            c.setRequestProperty("Accept", "application/json, text/plain, */*");
            if (body != null) {
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", ctype);
                c.setFixedLengthStreamingMode(body.length);
                OutputStream os = c.getOutputStream();
                os.write(body);
                os.close();
            }
            Res r = new Res();
            r.code = c.getResponseCode();
            String loc = c.getHeaderField("Location");
            r.location = loc == null ? "" : loc;
            String cs = c.getHeaderField("X-CSRF-ID");
            r.csrf = cs == null ? "" : cs;
            Map<String, List<String>> hf = c.getHeaderFields();
            for (Map.Entry<String, List<String>> e : hf.entrySet()) {
                if (e.getKey() == null || !e.getKey().equalsIgnoreCase("Set-Cookie")) continue;
                for (String v : e.getValue()) {
                    String kv = v.split(";", 2)[0].trim();
                    if (kv.isEmpty() || kv.endsWith("=")) continue;
                    if (r.cookies.length() > 0) r.cookies.append("; ");
                    r.cookies.append(kv);
                }
            }
            InputStream in = r.code >= 400 ? c.getErrorStream() : c.getInputStream();
            if (in != null) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                    if (out.size() > MAX) break;
                }
                in.close();
                r.body = new String(out.toByteArray(), StandardCharsets.UTF_8);
            }
            return r;
        } finally {
            c.disconnect();
        }
    }

    /* شهادات airOS ذاتية التوقيع: نقبلها فقط لأن العنوان خاص وداخل النفق */
    private static SSLSocketFactory TA;
    private static final HostnameVerifier ANY_HOST = (h, sess) -> true;

    private static synchronized SSLSocketFactory trustAll() throws Exception {
        if (TA == null) {
            TrustManager[] tm = new TrustManager[]{new X509TrustManager() {
                public void checkClientTrusted(X509Certificate[] c, String a) {
                }

                public void checkServerTrusted(X509Certificate[] c, String a) {
                }

                public X509Certificate[] getAcceptedIssuers() {
                    return new X509Certificate[0];
                }
            }};
            SSLContext sc = SSLContext.getInstance("TLS");
            sc.init(null, tm, new SecureRandom());
            TA = sc.getSocketFactory();
        }
        return TA;
    }

    private Airos() {
    }
}
