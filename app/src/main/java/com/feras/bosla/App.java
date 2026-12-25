package com.feras.bosla;

import android.app.Application;
import android.os.Build;

import java.io.File;
import java.io.FileOutputStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.nio.charset.StandardCharsets;

/** يحفظ أي عطل في ملف، والواجهة ترسله عند الفتح التالي. */
public class App extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Thread.UncaughtExceptionHandler old = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
            try {
                StringWriter w = new StringWriter();
                e.printStackTrace(new PrintWriter(w));
                String s = w.toString();
                if (s.length() > 6000) s = s.substring(0, 6000);
                try (FileOutputStream o = new FileOutputStream(new File(getFilesDir(), "crash.txt"))) {
                    o.write((BuildConfig.VERSION_NAME + " | Android " + Build.VERSION.SDK_INT + "\n" + s).getBytes(StandardCharsets.UTF_8));
                }
            } catch (Throwable ignored) { }
            if (old != null) old.uncaughtException(t, e);
        });
    }
}
