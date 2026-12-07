import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Abrag.net (أبراج نت) — Offline-First Capacitor Native Configuration
 * Domain: https://abrag.net | Package ID: com.abrag.app
 * Royal Sapphire Blue Theme (#040B1A) | 0% Future Predictions
 */
const config: CapacitorConfig = {
  appId: "com.abrag.app",
  appName: "أبراج نت — Abrag.net",
  webDir: "out",
  server: {
    androidScheme: "https",
    cleartext: false,
  },
  ios: {
    contentInset: "automatic",
    preferredContentMode: "mobile",
    backgroundColor: "#040B1A",
    scheme: "abrag",
  },
  android: {
    backgroundColor: "#040B1A",
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    LocalNotifications: {
      smallIcon: "ic_stat_abrag",
      iconColor: "#38BDF8",
      sound: "default",
    },
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: "#040B1A",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#040B1A",
    },
  },
};

export default config;
