package com.feras.bosla;

import android.content.Context;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;

import java.util.Locale;
import java.util.Set;

/** الصوت العربي من الموبايل نفسه. بيفضّل صوت بيشتغل بلا نت. */
final class Speech {
    private TextToSpeech t;
    private volatile String state = "no";

    void init(Context c) {
        if (t != null && ("ar".equals(state) || "wait".equals(state))) return;
        if (t != null) t.shutdown();
        state = "wait";
        t = new TextToSpeech(c.getApplicationContext(), ok -> {
            if (ok != TextToSpeech.SUCCESS || t == null) { state = "no"; return; }
            try {
                if (t.setLanguage(new Locale("ar")) < TextToSpeech.LANG_AVAILABLE) { state = "no"; return; }
                boolean off = false;
                Set<Voice> vs = t.getVoices();
                if (vs != null) for (Voice v : vs) {
                    if (!"ar".equals(v.getLocale().getLanguage()) || v.isNetworkConnectionRequired()) continue;
                    if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                    t.setVoice(v);
                    off = true;
                    break;
                }
                t.setSpeechRate(1.15f);
                state = off || vs == null || vs.isEmpty() ? "ar" : "net";
            } catch (Throwable e) { state = "no"; }
        });
    }

    String state() { return state; }

    void say(String s) { if (t != null && !"no".equals(state) && !"wait".equals(state)) t.speak(s, TextToSpeech.QUEUE_FLUSH, new Bundle(), "b"); }

    void stop() { if (t != null) t.stop(); }

    void close() { if (t != null) t.shutdown(); t = null; state = "no"; }
}
