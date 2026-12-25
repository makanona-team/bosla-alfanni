package com.feras.bosla;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/** تنزيل التحديث وتثبيته من جوّا التطبيق: يكمّل من حيث انقطع، ويتأكد من بصمة الملف قبل التثبيت. */
final class Updater {
    interface Progress { void on(int pct); }

    private Updater() { }

    static File dir(Context c) { File d = new File(c.getFilesDir(), "updates"); d.mkdirs(); return d; }

    static String sha(File f) throws Exception {
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f)) {
            byte[] b = new byte[65536];
            int n;
            while ((n = in.read(b)) > 0) d.update(b, 0, n);
        }
        StringBuilder s = new StringBuilder();
        for (byte x : d.digest()) s.append(String.format("%02x", x));
        return s.toString();
    }

    static File download(Context c, String url, String sha, Progress p) throws Exception {
        if (!url.startsWith("https://") || !sha.matches("[0-9a-f]{64}")) throw new IOException("رابط التحديث مو صحيح");
        File f = new File(dir(c), sha + ".apk"), part = new File(dir(c), sha + ".part");
        if (f.exists()) { if (sha(f).equals(sha)) return f; f.delete(); }
        File[] old = dir(c).listFiles();
        if (old != null) for (File o : old) if (!o.getName().startsWith(sha)) o.delete();
        long have = part.exists() ? part.length() : 0;
        HttpURLConnection con = (HttpURLConnection) new URL(url).openConnection();
        con.setConnectTimeout(20000);
        con.setReadTimeout(30000);
        con.setRequestProperty("User-Agent", Files.UA);
        if (have > 0) con.setRequestProperty("Range", "bytes=" + have + "-");
        int code = con.getResponseCode();
        if (code == 416) { part.delete(); throw new IOException("انقطع التنزيل، اضغط مرة تانية"); }
        if (code != 200 && code != 206) throw new IOException("HTTP " + code);
        if (code == 200) have = 0;
        long total = con.getContentLengthLong();
        if (total > 0) total += have;
        try (InputStream in = con.getInputStream(); FileOutputStream o = new FileOutputStream(part, code == 206)) {
            byte[] b = new byte[65536];
            long done = have;
            int n, last = -1;
            while ((n = in.read(b)) > 0) {
                o.write(b, 0, n);
                done += n;
                int pct = total > 0 ? (int) (done * 100 / total) : 0;
                if (pct != last) { last = pct; p.on(pct); }
            }
        }
        if (total > 0 && part.length() != total) throw new IOException("انقطع التنزيل، اضغط مرة تانية ليكمّل");
        if (!sha(part).equals(sha)) { part.delete(); throw new IOException("ملف التحديث مو سليم، اضغط مرة تانية"); }
        if (!part.renameTo(f)) throw new IOException("تعذّر حفظ الملف");
        return f;
    }

    static void install(Context c, File f) throws Exception {
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        sp.setAppPackageName(c.getPackageName());
        int id = pi.createSession(sp);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (OutputStream o = s.openWrite("bosla.apk", 0, f.length()); InputStream in = new FileInputStream(f)) {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) o.write(b, 0, n);
                s.fsync(o);
            }
            int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(c, 7, new Intent(c, InstallReceiver.class), fl).getIntentSender());
        }
    }
}
