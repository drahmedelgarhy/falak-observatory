# Abrag (com.abrag.app) — R8 Optimization, Shrinking & Obfuscation Rules
# Preserves Capacitor 8 reflection entry points, WebView JS interfaces,
# AdMob, NativePurchases, and Android components while enabling full DEX obfuscation.

-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# MainActivity & native Home Screen Widget / GA4 Analytics plugins
-keep public class com.abrag.app.MainActivity { *; }
-keep public class com.abrag.app.AbragWidgetPlugin { *; }
-keep public class com.abrag.app.AbragAnalyticsPlugin { *; }
-keep public class com.abrag.app.widget.** { *; }

# Keep WebView @JavascriptInterface callbacks
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Keep Capacitor 8 plugins & annotated methods loaded via PluginManager reflection
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * {
    @com.getcapacitor.annotation.PermissionCallback <methods>;
    @com.getcapacitor.annotation.ActivityCallback <methods>;
    @com.getcapacitor.annotation.Permission <methods>;
    @com.getcapacitor.PluginMethod public <methods>;
}

-keep public class * extends com.getcapacitor.Plugin {
    public <init>();
    @com.getcapacitor.PluginMethod public <methods>;
    @com.getcapacitor.annotation.PermissionCallback <methods>;
    @com.getcapacitor.annotation.ActivityCallback <methods>;
}

-keep @interface com.getcapacitor.annotation.** { *; }
-keep @interface com.getcapacitor.PluginMethod { *; }

# Explicit plugin entry classes listed in capacitor.plugins.json & AdMob Native UI projection
-keep class com.getcapacitor.community.admob.** { *; }
-keep class io.github.webview_native_ui.** { *; }
-keep class ee.forgr.nativepurchases.NativePurchasesPlugin { *; }

# Keep Android BroadcastReceivers and Services (e.g. LocalNotifications)
-keep public class * extends android.content.BroadcastReceiver
-keep public class * extends android.app.Service
