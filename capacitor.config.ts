import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Abrag (أبراج) — Offline-First Capacitor Native Configuration
 * Package ID: com.abrag.app
 * Targets: Google Play (Android AAB/APK), Huawei AppGallery (HMS Flavor), Apple App Store (iOS)
 */
const config: CapacitorConfig = {
  appId: "com.abrag.app",
  appName: "أبراج — Abrag",
  webDir: "out",
  server: {
    androidScheme: "https",
    cleartext: false,
  },
  ios: {
    contentInset: "automatic",
    preferredContentMode: "mobile",
    backgroundColor: "#090A0C",
    scheme: "abrag",
  },
  android: {
    backgroundColor: "#090A0C",
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    LocalNotifications: {
      smallIcon: "ic_stat_abrag",
      iconColor: "#D4AF6A",
      sound: "default",
    },
    SplashScreen: {
      launchShowDuration: 1600,
      launchAutoHide: true,
      backgroundColor: "#090A0C",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#090A0C",
    },
  },
};

export default config;
