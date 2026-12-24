import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Abrag.net (أبراج نت) — Offline-First Capacitor Native Configuration
 * Domain: https://abrag.net | Package ID: com.abrag.app
 * Royal Sapphire Blue Theme (#040B1A) | 0% Future Predictions
 */
const config: CapacitorConfig = {
  appId: "com.abrag.app",
  appName: "أبراج| حظك اليوم توافق الابراج",
  webDir: "out",
  server: {
    androidScheme: "https",
    cleartext: false,
  },
  ios: {
    contentInset: "automatic",
    preferredContentMode: "mobile",
    backgroundColor: "#061224",
    scheme: "abrag",
  },
  android: {
    backgroundColor: "#040F27",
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
      launchShowDuration: 500,
      launchAutoHide: true,
      backgroundColor: "#040F27",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
    },
    SystemBars: {
      insetsHandling: "css",
      initialViewportFitValueHint: "cover",
      style: "DARK",
      hidden: false,
    },
  },
};

export default config;
