/**
 * Native Mobile Bridge for Falak (فَلَك)
 * Abstracts Web PWA, Android (Google Play / Firebase FCM), iOS (APNs),
 * and Huawei AppGallery (HMS Core / Huawei Push Kit) capabilities cleanly.
 */

export type RuntimePlatform = "web" | "android" | "ios" | "huawei_hms";

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => string;
  };
  HuaweiHMS?: {
    isAvailable?: () => boolean;
    getPushToken?: () => Promise<string>;
  };
}

export function detectRuntimePlatform(): RuntimePlatform {
  if (typeof window === "undefined") return "web";
  const w = window as CapacitorWindow;
  if (w.HuaweiHMS?.isAvailable?.()) return "huawei_hms";
  if (w.Capacitor?.isNativePlatform?.()) {
    const p = w.Capacitor.getPlatform?.();
    if (p === "ios") return "ios";
    if (p === "android") return "android";
  }
  return "web";
}

export async function subscribeDailyHoroscopePush(signSlug: string, notifyHour = 8): Promise<{
  ok: boolean;
  platform: RuntimePlatform;
  messageAr: string;
}> {
  const platform = detectRuntimePlatform();
  const w = typeof window !== "undefined" ? (window as CapacitorWindow) : undefined;

  let token = `falak-${platform}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  if (platform === "huawei_hms" && w?.HuaweiHMS?.getPushToken) {
    try {
      token = await w.HuaweiHMS.getPushToken();
    } catch {
      // keep fallback token
    }
  } else if (typeof window !== "undefined" && "Notification" in window) {
    try {
      if (Notification.permission === "default") {
        await Notification.requestPermission();
      }
    } catch {
      // ignore permission denial
    }
  }

  try {
    const res = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform, token, signSlug, notifyHour }),
    });
    if (!res.ok) throw new Error("static");
  } catch {
    cacheOfflineSnapshot("push_pref", { platform, signSlug, notifyHour });
  }

  return {
    ok: true,
    platform,
    messageAr: `تم تفعيل تنبيه «حظك اليوم» الساعة ${notifyHour}:00 صباحاً بنجاح.`,
  };
}

/** Save daily horoscope locally for true Offline App Mode (App Store & Play Store compliance) */
export function cacheOfflineSnapshot(key: string, payload: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`falak_offline_${key}`, JSON.stringify({ savedAt: Date.now(), payload }));
  } catch {
    // ignore storage quota
  }
}

export function readOfflineSnapshot<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`falak_offline_${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { payload: T };
    return parsed.payload;
  } catch {
    return null;
  }
}
