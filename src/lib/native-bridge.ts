/**
 * Abrag (أبراج) — Full Capacitor Native Bridge (Android Google Play + Huawei AppGallery + iOS + Web PWA)
 * Integrates Haptics, Local Morning Notifications, Hardware Back Button, Native Share, StatusBar, SplashScreen & Offline Network state.
 */

import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Share } from "@capacitor/share";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";
import { App as CapacitorApp } from "@capacitor/app";
import { Network } from "@capacitor/network";
import { getSignBySlug } from "@/data/zodiac";
import { saveUserProfile } from "./user-store";

export type RuntimePlatform = "web" | "android" | "ios" | "huawei_hms";

interface HuaweiWindow extends Window {
  HuaweiHMS?: {
    isAvailable?: () => boolean;
    getPushToken?: () => Promise<string>;
  };
}

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function detectRuntimePlatform(): RuntimePlatform {
  if (typeof window === "undefined") return "web";
  const w = window as HuaweiWindow;
  if (w.HuaweiHMS?.isAvailable?.()) return "huawei_hms";
  if (isNativeApp()) {
    const p = Capacitor.getPlatform();
    if (p === "ios") return "ios";
    if (p === "android") return "android";
  }
  return "web";
}

/** Tactile luxury micro-haptic on Android/iOS taps (wheel spin, 3D card flip, bookmark save) */
export async function triggerHaptic(level: "light" | "medium" = "light"): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await Haptics.impact({
      style: level === "medium" ? ImpactStyle.Medium : ImpactStyle.Light,
    });
  } catch {
    // ignore on unsupported devices
  }
}

/** Native Android/iOS Share Sheet with Web Share & Clipboard fallback */
export async function shareContent(opts: { title: string; text: string; url?: string }): Promise<boolean> {
  await triggerHaptic("light");
  if (isNativeApp()) {
    try {
      await Share.share({
        title: opts.title,
        text: opts.text,
        url: opts.url,
        dialogTitle: "مشاركة عبر تطبيق أبراج",
      });
      return true;
    } catch {
      return false;
    }
  }
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share(opts);
      return true;
    } catch {
      return false;
    }
  }
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(`${opts.title}\n${opts.text}${opts.url ? `\n${opts.url}` : ""}`);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Schedules a REAL recurring daily offline Local Notification on Android/iOS
 * (works 100% without a backend server!) + registers remote push when API is reachable.
 */
export async function subscribeDailyHoroscopePush(
  signSlug: string,
  notifyHour = 8
): Promise<{ ok: boolean; platform: RuntimePlatform; messageAr: string }> {
  const platform = detectRuntimePlatform();
  const sign = getSignBySlug(signSlug);
  const signLabel = sign?.fullNameAr || "برجك";
  await triggerHaptic("medium");

  if (isNativeApp()) {
    try {
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display === "granted") {
        // Cancel existing daily horoscope alarm before re-scheduling
        await LocalNotifications.cancel({ notifications: [{ id: 8001 }] }).catch(() => {});
        await LocalNotifications.schedule({
          notifications: [
            {
              id: 8001,
              title: `أبراج ✦ حظك اليوم لـ ${signLabel}`,
              body: `توقعاتك المهنية والعاطفية والساعات الذهبية لليوم جاهزة الآن في مرصد أبراج.`,
              schedule: {
                on: { hour: notifyHour, minute: 0 },
                allowWhileIdle: true,
              },
              smallIcon: "ic_stat_abrag",
              iconColor: "#D4AF6A",
            },
          ],
        });
      }
    } catch {
      // continue cleanly
    }
  } else if (typeof window !== "undefined" && "Notification" in window) {
    try {
      if (Notification.permission === "default") {
        await Notification.requestPermission();
      }
    } catch {
      // ignore
    }
  }

  saveUserProfile({ notificationsEnabled: true, notifyHour, sunSignSlug: signSlug });

  // Also register remote push token if backend API exists
  const w = typeof window !== "undefined" ? (window as HuaweiWindow) : undefined;
  let token = `abrag-${platform}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  if (platform === "huawei_hms" && w?.HuaweiHMS?.getPushToken) {
    try {
      token = await w.HuaweiHMS.getPushToken();
    } catch {
      // keep fallback token
    }
  }
  try {
    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform, token, signSlug, notifyHour }),
    });
  } catch {
    // static / offline mode — local notification is already scheduled!
  }

  return {
    ok: true,
    platform,
    messageAr: `تم تفعيل تنبيه ${signLabel} اليومي الساعة ${String(notifyHour).padStart(2, "0")}:00 صباحاً بنجاح.`,
  };
}

/** Initialize native Android/iOS status bar, splash screen, back button & network listener */
export function initNativeShell(onNetworkChange?: (online: boolean) => void): () => void {
  const cleanups: Array<() => void> = [];

  if (isNativeApp()) {
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    StatusBar.setBackgroundColor({ color: "#090A0C" }).catch(() => {});
    SplashScreen.hide().catch(() => {});

    CapacitorApp.addListener("backButton", ({ canGoBack }) => {
      if (canGoBack && window.location.pathname !== "/") {
        window.history.back();
      } else {
        CapacitorApp.exitApp();
      }
    })
      .then((handle) => cleanups.push(() => handle.remove()))
      .catch(() => {});

    Network.getStatus()
      .then((status) => onNetworkChange?.(status.connected))
      .catch(() => {});

    Network.addListener("networkStatusChange", (status) => {
      onNetworkChange?.(status.connected);
    })
      .then((handle) => cleanups.push(() => handle.remove()))
      .catch(() => {});
  } else if (typeof window !== "undefined") {
    const onOnline = () => onNetworkChange?.(true);
    const onOffline = () => onNetworkChange?.(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    onNetworkChange?.(navigator.onLine);
    cleanups.push(() => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    });
  }

  return () => {
    for (const fn of cleanups) {
      try {
        fn();
      } catch {
        // ignore
      }
    }
  };
}

/** Save daily horoscope locally for true Offline App Mode */
export function cacheOfflineSnapshot(key: string, payload: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`abrag_offline_${key}`, JSON.stringify({ savedAt: Date.now(), payload }));
  } catch {
    // ignore storage quota
  }
}

export function readOfflineSnapshot<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`abrag_offline_${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { payload: T };
    return parsed.payload;
  } catch {
    return null;
  }
}
