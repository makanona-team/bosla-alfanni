package com.feras.bosla;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Surface;

import java.util.Locale;

/** الحساسات والـ GPS. يعطي متجه رأس الموبايل ومتجه ضهره بالنسبة للشرق والشمال المغناطيسي والأعلى. */
final class Compass implements SensorEventListener, LocationListener {
    interface Out { void js(String s); int rotation(); }

    private final Context c;
    private final Out out;
    private final SensorManager sm;
    private final LocationManager lm;
    private final Sensor rot, mag, acc, game;
    private boolean on;
    private final float[] R = new float[9], M = new float[9];
    private float[] a, m;
    private float field = -1;
    private int accuracy = -1;
    private long sent, gpsAt;

    Compass(Context c, Out out) {
        this.c = c;
        this.out = out;
        sm = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
        lm = (LocationManager) c.getSystemService(Context.LOCATION_SERVICE);
        Sensor r = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        if (r == null) r = sm.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
        mag = sm.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        acc = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        rot = mag == null ? null : r;
        game = mag != null && sm.getDefaultSensor(Sensor.TYPE_GYROSCOPE) != null ? sm.getDefaultSensor(Sensor.TYPE_GAME_ROTATION_VECTOR) : null;
    }

    boolean hasCompass() { return mag != null && (rot != null || acc != null); }

    void start() {
        if (!on) {
            on = true;
            out.js("GR()");   // إطار حساس الدوران بيبلّش من جديد
            if (game != null) sm.registerListener(this, game, SensorManager.SENSOR_DELAY_GAME);
            else if (rot != null) sm.registerListener(this, rot, SensorManager.SENSOR_DELAY_GAME);
            else if (acc != null) sm.registerListener(this, acc, SensorManager.SENSOR_DELAY_GAME);
            if (mag != null) sm.registerListener(this, mag, game != null ? SensorManager.SENSOR_DELAY_GAME : SensorManager.SENSOR_DELAY_UI);
        }
        gps();
    }

    boolean fine() { return c.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED; }

    boolean coarse() { return c.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED; }

    void gps() {
        if (!on) return;
        lm.removeUpdates(this);
        if (!fine()) { out.js("GE('" + (coarse() ? "coarse" : "perm") + "')"); if (!coarse()) return; }
        boolean any = false;
        for (String p : new String[]{LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER}) {
            if (p.equals(LocationManager.GPS_PROVIDER) && !fine()) continue;
            try {
                if (!lm.getAllProviders().contains(p)) continue;
                any |= lm.isProviderEnabled(p);
                lm.requestLocationUpdates(p, 1000, 0, this);
                Location l = lm.getLastKnownLocation(p);
                if (l != null && SystemClock.elapsedRealtimeNanos() - l.getElapsedRealtimeNanos() < 20_000_000_000L) onLocationChanged(l);
            } catch (SecurityException | IllegalArgumentException ignored) { }
        }
        if (!any) out.js("GE('off')");
    }

    void stop() {
        on = false;
        gpsAt = 0;
        sm.unregisterListener(this);
        lm.removeUpdates(this);
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        int t = e.sensor.getType();
        if (t == Sensor.TYPE_MAGNETIC_FIELD) {
            float f = (float) Math.sqrt(e.values[0] * e.values[0] + e.values[1] * e.values[1] + e.values[2] * e.values[2]);
            field = field < 0 ? f : field + (f - field) * .15f;
            if (m == null || game == null) m = e.values.clone();
            else for (int i = 0; i < 3; i++) m[i] += (e.values[i] - m[i]) * .35f;
            accuracy = e.accuracy;
            return;
        }
        if (t == Sensor.TYPE_ACCELEROMETER) {
            if (a == null) a = e.values.clone();
            else for (int i = 0; i < 3; i++) a[i] += (e.values[i] - a[i]) * .2f;
            if (m == null || !SensorManager.getRotationMatrix(M, null, a, m)) return;
        } else {
            try { SensorManager.getRotationMatrixFromVector(M, e.values); }
            catch (IllegalArgumentException x) { float[] v = new float[4]; System.arraycopy(e.values, 0, v, 0, 4); SensorManager.getRotationMatrixFromVector(M, v); }
        }
        long now = SystemClock.elapsedRealtime();
        if (now - sent < 38) return;
        sent = now;
        int ax = SensorManager.AXIS_X, ay = SensorManager.AXIS_Y;
        switch (out.rotation()) {
            case Surface.ROTATION_90: ax = SensorManager.AXIS_Y; ay = SensorManager.AXIS_MINUS_X; break;
            case Surface.ROTATION_180: ax = SensorManager.AXIS_MINUS_X; ay = SensorManager.AXIS_MINUS_Y; break;
            case Surface.ROTATION_270: ax = SensorManager.AXIS_MINUS_Y; ay = SensorManager.AXIS_X; break;
            default: break;
        }
        SensorManager.remapCoordinateSystem(M, ax, ay, R);
        if (t == Sensor.TYPE_GAME_ROTATION_VECTOR) {
            if (m == null) return;
            float bx = M[0] * m[0] + M[1] * m[1] + M[2] * m[2], by = M[3] * m[0] + M[4] * m[1] + M[5] * m[2], bz = M[6] * m[0] + M[7] * m[1] + M[8] * m[2];
            out.js(String.format(Locale.US, "S2(%.5f,%.5f,%.5f,%.5f,%.5f,%.5f,%d,%.2f,%.2f,%.2f)", R[1], R[4], R[7], -R[2], -R[5], -R[8], accuracy, bx, by, bz));
            return;
        }
        out.js(String.format(Locale.US, "S(%.5f,%.5f,%.5f,%.5f,%.5f,%.5f,%d,%.1f)", R[1], R[4], R[7], -R[2], -R[5], -R[8], accuracy, field));
    }

    @Override public void onAccuracyChanged(Sensor s, int x) { if (s.getType() == Sensor.TYPE_MAGNETIC_FIELD) accuracy = x; }

    @Override
    public void onLocationChanged(Location l) {
        long now = SystemClock.elapsedRealtime();
        if (LocationManager.GPS_PROVIDER.equals(l.getProvider())) gpsAt = now;
        else if (gpsAt > 0 && now - gpsAt < 15000) return;   // موقع الشبكة تقريبي، فلا يخرّب موقع الـ GPS
        out.js(String.format(Locale.US, "G(%.7f,%.7f,%.1f,%b)", l.getLatitude(), l.getLongitude(), l.hasAccuracy() ? l.getAccuracy() : 50f, l.isFromMockProvider()));
    }

    @Override public void onProviderDisabled(String p) { if (LocationManager.GPS_PROVIDER.equals(p)) out.js("GE('off')"); }

    @Override public void onProviderEnabled(String p) { out.js("GE('')"); }

    @Override public void onStatusChanged(String p, int s, Bundle b) { }
}
