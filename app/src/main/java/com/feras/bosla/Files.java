package com.feras.bosla;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

final class Files {
    static final String UA = "BoslaAlfanni/" + BuildConfig.VERSION_NAME + " (Android; +https://github.com/makanona-team/bosla-alfanni)";

    private Files() { }

    static byte[] all(InputStream in, int max) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        int n;
        while ((n = in.read(b)) > 0) {
            o.write(b, 0, n);
            if (o.size() > max) throw new IOException("الملف كبير كتير");
        }
        return o.toByteArray();
    }

    static byte[] read(File f) throws IOException {
        try (InputStream in = new FileInputStream(f)) { return all(in, 32 << 20); }
    }

    /** كتابة آمنة: ملف مؤقت ثم استبدال، فلا يضيع القديم إذا انقطع الحفظ. */
    static void write(File f, byte[] d) throws IOException {
        File dir = f.getParentFile();
        if (dir != null) dir.mkdirs();
        File t = File.createTempFile("bosla", ".tmp", dir);
        try {
            try (FileOutputStream o = new FileOutputStream(t)) { o.write(d); o.getFD().sync(); }
            if (!t.renameTo(f)) throw new IOException("تعذّر الحفظ");
        } finally { t.delete(); }
    }

    static byte[] get(String url, int max) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(12000);
        c.setReadTimeout(20000);
        c.setRequestProperty("User-Agent", UA);
        try {
            int code = c.getResponseCode();
            if (code != 200) throw new IOException("HTTP " + code);
            try (InputStream in = c.getInputStream()) { return all(in, max); }
        } finally { c.disconnect(); }
    }

    static long size(File d) {
        long s = 0;
        File[] fs = d.listFiles();
        if (fs != null) for (File f : fs) s += f.isDirectory() ? size(f) : f.length();
        return s;
    }

    static void wipe(File d) {
        File[] fs = d.listFiles();
        if (fs != null) for (File f : fs) { if (f.isDirectory()) wipe(f); f.delete(); }
    }

    /** يبقي حجم مجلد الخرائط ضمن الحد: يحذف الأقدم استعمالاً. */
    static void trim(File d, long max) {
        java.util.ArrayList<File> l = new java.util.ArrayList<>();
        File[] fs = d.listFiles();
        long s = 0;
        if (fs != null) for (File f : fs) if (f.isFile()) { l.add(f); s += f.length(); }
        if (s <= max) return;
        final java.util.HashMap<File, Long> tm = new java.util.HashMap<>();
        for (File f : l) tm.put(f, f.lastModified());
        l.sort((a, b) -> Long.compare(tm.get(a), tm.get(b)));
        for (File f : l) { if (s <= max * 3 / 4) break; s -= f.length(); f.delete(); }
    }
}
