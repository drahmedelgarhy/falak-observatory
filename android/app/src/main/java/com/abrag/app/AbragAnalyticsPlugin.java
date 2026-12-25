package com.abrag.app;

import android.os.Bundle;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.firebase.analytics.FirebaseAnalytics;
import java.util.Iterator;
import org.json.JSONException;

/**
 * Native Firebase Analytics -> Google Analytics 4 (GA4) Bridge for Abrag Android App (com.abrag.app).
 * Streams live screen_view, custom user interactions, and user properties directly to GA4 Realtime.
 */
@CapacitorPlugin(name = "AbragAnalytics")
public class AbragAnalyticsPlugin extends Plugin {

    private FirebaseAnalytics analytics() {
        return FirebaseAnalytics.getInstance(getContext());
    }

    private static String safeKey(String raw) {
        if (raw == null) return "param";
        String clean = raw.replaceAll("[^a-zA-Z0-9_]", "_");
        if (clean.isEmpty() || !Character.isLetter(clean.charAt(0))) {
            clean = "p_" + clean;
        }
        return clean.length() > 40 ? clean.substring(0, 40) : clean;
    }

    private static String safeVal(String raw) {
        if (raw == null) return "";
        return raw.length() > 100 ? raw.substring(0, 100) : raw;
    }

    @PluginMethod
    public void logScreenView(PluginCall call) {
        String screenName = safeVal(call.getString("screenName", "الرئيسية · أبراج"));
        String screenClass = safeVal(call.getString("screenClass", "AbragAndroidApp"));
        String pagePath = safeVal(call.getString("pagePath", "/"));

        Bundle bundle = new Bundle();
        bundle.putString(FirebaseAnalytics.Param.SCREEN_NAME, screenName);
        bundle.putString(FirebaseAnalytics.Param.SCREEN_CLASS, screenClass);
        bundle.putString("page_path", pagePath);
        bundle.putString("app_platform", "android_native");

        analytics().logEvent(FirebaseAnalytics.Event.SCREEN_VIEW, bundle);

        JSObject ret = new JSObject();
        ret.put("ok", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void logEvent(PluginCall call) {
        String rawName = call.getString("name");
        if (rawName == null || rawName.trim().isEmpty()) {
            call.reject("Missing event name");
            return;
        }
        String eventName = safeKey(rawName.trim());
        JSObject params = call.getObject("params");
        Bundle bundle = new Bundle();
        bundle.putString("app_platform", "android_native");

        if (params != null) {
            Iterator<String> keys = params.keys();
            while (keys.hasNext()) {
                String k = keys.next();
                String cleanKey = safeKey(k);
                try {
                    Object val = params.get(k);
                    if (val instanceof Integer) {
                        bundle.putLong(cleanKey, ((Integer) val).longValue());
                    } else if (val instanceof Long) {
                        bundle.putLong(cleanKey, (Long) val);
                    } else if (val instanceof Double) {
                        bundle.putDouble(cleanKey, (Double) val);
                    } else if (val instanceof Boolean) {
                        bundle.putString(cleanKey, ((Boolean) val) ? "true" : "false");
                    } else if (val != null) {
                        bundle.putString(cleanKey, safeVal(String.valueOf(val)));
                    }
                } catch (JSONException ignored) {
                    // skip malformed param
                }
            }
        }

        analytics().logEvent(eventName, bundle);

        JSObject ret = new JSObject();
        ret.put("ok", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void setUserProperty(PluginCall call) {
        String name = call.getString("name");
        String value = call.getString("value");
        if (name != null && !name.trim().isEmpty()) {
            String key = safeKey(name.trim());
            if (key.length() > 24) key = key.substring(0, 24);
            String val = value == null ? null : (value.length() > 36 ? value.substring(0, 36) : value);
            analytics().setUserProperty(key, val);
        }
        JSObject ret = new JSObject();
        ret.put("ok", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void setUserId(PluginCall call) {
        String userId = call.getString("userId");
        analytics().setUserId(userId != null && !userId.trim().isEmpty() ? userId.trim() : null);
        JSObject ret = new JSObject();
        ret.put("ok", true);
        call.resolve(ret);
    }
}
