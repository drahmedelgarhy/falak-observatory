/**
 * Capacitor Native Wrapper Configuration for Falak (فَلَك)
 * Targets: Google Play (Android AAB), Apple App Store (iOS IPA), Huawei AppGallery (HMS Build)
 */
const config = {
  appId: "day.falak.observatory",
  appName: "فَلَك — الأبراج والأحلام",
  webDir: "out",
  server: {
    // In production mobile apps connected to the live SSR + 100K DB backend:
    url: process.env.CAPACITOR_SERVER_URL || "https://falak.day",
    cleartext: false,
    allowNavigation: ["falak.day", "*.falak.day"],
  },
  ios: {
    contentInset: "automatic",
    preferredContentMode: "mobile",
    backgroundColor: "#090A0C",
    scheme: "falak",
  },
  android: {
    backgroundColor: "#090A0C",
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    // Dual-flavor Gradle builds: `playStore` (Firebase FCM + AdMob) and `appGallery` (Huawei HMS Core + Push Kit + Huawei Ads)
    flavor: process.env.ANDROID_STORE_FLAVOR || "playStore",
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
    SplashScreen: {
      launchShowDuration: 1800,
      backgroundColor: "#090A0C",
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#090A0C",
    },
  },
};

export default config;
