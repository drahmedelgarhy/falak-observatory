"use client";

/**
 * Abrag Mobile Control Center (Periodic Notifications + Force Update)
 * Synced live from Cloud Firestore (`app_config/mobile_control`), managed in `/admin`,
 * with offline localStorage caching and zero PII.
 */

import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { LocalNotifications, type LocalNotificationSchema } from "@capacitor/local-notifications";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { GOOGLE_PLAY_APP_URL } from "./abrag-config";
import { trackGaEvent } from "./analytics";
import { getFirebaseServices } from "./firebase";
import { isNativeApp } from "./native-bridge";
import { loadUserProfile } from "./user-store";

export const CURRENT_ANDROID_VERSION_CODE = 10;
export const CURRENT_ANDROID_VERSION_NAME = "1.3.3";

const CACHE_KEY = "abrag_mobile_control_cache_v1";
const USER_MUTED_KEY = "abrag_periodic_notifications_muted";
const PERM_ASKED_KEY = "abrag_notif_perm_asked_v1";
const PERIODIC_CHANNEL_ID = "abrag_periodic_channel";
const PERIODIC_ID_START = 3001;
const PERIODIC_SLOT_COUNT = 48;

export interface PeriodicNotificationTemplate {
  id: string;
  title: string;
  body: string;
  route: string;
  enabled: boolean;
}

export interface MobileControlConfig {
  notificationsEnabled: boolean;
  intervalMinutes: number;
  quietHoursEnabled: boolean;
  quietStartHour: number;
  quietEndHour: number;
  templates: PeriodicNotificationTemplate[];
  forceUpdateEnabled: boolean;
  minRequiredVersionCode: number;
  latestVersionCode: number;
  latestVersionName: string;
  updateTitleAr: string;
  updateMessageAr: string;
  updateUrl: string;
  updatedAt: string;
}

export const NOTIFICATION_ROUTE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "/daily-horoscopes", label: "حظك اليوم وطالع اليوم" },
  { value: "/birth-chart", label: "الخريطة الفلكية الكاملة 360°" },
  { value: "/compatibility", label: "توافق الأبراج (حب · صداقة · عمل)" },
  { value: "/more", label: "صفات وأسرار الأبراج واختبارات الشخصية" },
  { value: "/coffee-reading", label: "استوديو قراءة الفنجان" },
  { value: "/face-reading", label: "استوديو تحليل ملامح الوجه" },
  { value: "/palm-reading", label: "استوديو قراءة كف اليد" },
  { value: "/dreams", label: "موسوعة تفسير الأحلام" },
  { value: "/sleep", label: "أصوات النوم العميق (58 صوتاً استوديو)" },
  { value: "/wellness", label: "التنفس والتركيز والمفكرة" },
  { value: "/vip", label: "باقة أبراج VIP" },
  { value: "/", label: "الصفحة الرئيسية" },
];

export const DEFAULT_NOTIFICATION_TEMPLATES: PeriodicNotificationTemplate[] = [
  {
    id: "n01",
    title: "اقرأ طالع اليوم لبرجك الآن",
    body: "اكتشف أبرز سمات يومك وأفضل أوقات التركيز والعمل والعاطفة بانتظارك الآن.",
    route: "/daily-horoscopes",
    enabled: true,
  },
  {
    id: "n02",
    title: "اعرف حظك اليوم في ثوانٍ",
    body: "مؤشرات العمل والعاطفة والصحة ورسالة يومك جاهزة لك داخل تطبيق أبراج.",
    route: "/daily-horoscopes",
    enabled: true,
  },
  {
    id: "n03",
    title: "اعرف توافق الأبراج في الحب والصداقة والعمل",
    body: "اختر برجك وبرج من يهمك واكتشف نسبة التفاهم الحقيقية بينكما فوراً.",
    route: "/compatibility",
    enabled: true,
  },
  {
    id: "n04",
    title: "اقرأ خريطتك الفلكية 360° في ثوانٍ",
    body: "اكتشف البيوت الـ 12 ومواقع الكواكب السبعة وبرجك الطالع بخريطة كاملة.",
    route: "/birth-chart",
    enabled: true,
  },
  {
    id: "n05",
    title: "حلّل شخصيتك الحقيقية في دقيقة واحدة",
    body: "اختبار MBTI الـ 16 والعنصر الطاغي ولغة الحب — اكتشف نمط شخصيتك الآن!",
    route: "/more",
    enabled: true,
  },
  {
    id: "n06",
    title: "اعرف صفات الأبراج الكاملة وأسرارها",
    body: "خبايا الشخصية، نقاط القوة، والعيوب التي تميّز كل برج — تصفّح الموسوعة الآن.",
    route: "/more",
    enabled: true,
  },
  {
    id: "n07",
    title: "من هو البرج الأكثر توافقاً معك؟",
    body: "استعرض 144 ثنائياً مفصّلاً واكتشف سرّ الانسجام في علاقاتك القريبة.",
    route: "/compatibility",
    enabled: true,
  },
  {
    id: "n08",
    title: "الساعة الذهبية لبرجك اليوم",
    body: "تعرف على أفضل وقت لقراراتك المهنية والهدوء الذهني حسب عنصر برجك.",
    route: "/daily-horoscopes",
    enabled: true,
  },
  {
    id: "n09",
    title: "أسرار الرجل والمرأة في برجك",
    body: "كيف يعبّر كل برج عن اهتمامه في الحب والزواج والعمل؟ الدليل الكامل هنا.",
    route: "/more",
    enabled: true,
  },
  {
    id: "n10",
    title: "جرّب قراءة الفنجان التراثية الآن",
    body: "التقط صورة لفنجان قهوتك واستمتع بتحليل ثقافي وترفيهي لرموزه الفورية.",
    route: "/coffee-reading",
    enabled: true,
  },
  {
    id: "n11",
    title: "ما هو برجك الطالع والبرج الصيني؟",
    body: "أدخل ساعة وتاريخ ميلادك لتكتشف انطباعك الأول وتوازن عناصر خريطتك.",
    route: "/birth-chart",
    enabled: true,
  },
  {
    id: "n12",
    title: "هل حلمت بشيء غريب؟ ابحث عن رمزه",
    body: "موسوعة تفسير الأحلام لابن سيرين والنابلسي جاهزة للبحث السريع بدون إنترنت.",
    route: "/dreams",
    enabled: true,
  },
  {
    id: "n13",
    title: "تحليل ملامح الوجه الترفيهي في ثوانٍ",
    body: "اكتشف دلالات تعبيراتك وملامحك في تجربة بصرية ثقافية ممتعة الآن.",
    route: "/face-reading",
    enabled: true,
  },
  {
    id: "n14",
    title: "لحظة هدوء: 58 صوتاً استوديو للنوم العميق",
    body: "امزج صوت المطر والبحر والمروحة وبابور الجاز لتصفية ذهنك بدون إنترنت.",
    route: "/sleep",
    enabled: true,
  },
  {
    id: "n15",
    title: "قراءة خطوط كف اليد الثقافية",
    body: "استكشف رموز الكف التراثية بأسلوب ترفيهي ثقافي إيجابي بضغطة واحدة.",
    route: "/palm-reading",
    enabled: true,
  },
  {
    id: "n16",
    title: "فروق العشريات الثلاث في برجك",
    body: "هل تنتمي للعشرية الأولى أم الثانية أم الثالثة؟ اكتشف ما يميّزك الآن.",
    route: "/more",
    enabled: true,
  },
];

export const DEFAULT_MOBILE_CONTROL_CONFIG: MobileControlConfig = {
  notificationsEnabled: true,
  intervalMinutes: 30,
  quietHoursEnabled: false,
  quietStartHour: 23,
  quietEndHour: 7,
  templates: DEFAULT_NOTIFICATION_TEMPLATES,
  forceUpdateEnabled: true,
  minRequiredVersionCode: CURRENT_ANDROID_VERSION_CODE,
  latestVersionCode: CURRENT_ANDROID_VERSION_CODE,
  latestVersionName: CURRENT_ANDROID_VERSION_NAME,
  updateTitleAr: "تحديث جديد وإجباري لتطبيق أبراج",
  updateMessageAr:
    "أطلقنا إصداراً جديداً بمميزات متكاملة تشمل الخريطة الفلكية الكاملة 360°، اختبارات تحليل الشخصية الحقيقية، أصوات النوم العميق، وتحسينات كبيرة في الأداء. يرجى التحديث من متجر Google Play للمتابعة.",
  updateUrl: GOOGLE_PLAY_APP_URL,
  updatedAt: "2026-12-25T15:35:00.000Z",
};

function sanitizeConfig(raw: Partial<MobileControlConfig> | null | undefined): MobileControlConfig {
  if (!raw || typeof raw !== "object") return DEFAULT_MOBILE_CONTROL_CONFIG;
  const templates = Array.isArray(raw.templates) && raw.templates.length > 0
    ? raw.templates
        .filter((t) => t && typeof t.title === "string" && typeof t.body === "string")
        .slice(0, 50)
        .map((t, idx) => ({
          id: String(t.id || `n${String(idx + 1).padStart(2, "0")}`).slice(0, 24),
          title: String(t.title).trim().slice(0, 90),
          body: String(t.body).trim().slice(0, 220),
          route:
            typeof t.route === "string" && t.route.startsWith("/")
              ? t.route.trim().slice(0, 120)
              : "/daily-horoscopes",
          enabled: t.enabled !== false,
        }))
    : DEFAULT_NOTIFICATION_TEMPLATES;

  const intervalRaw = Number(raw.intervalMinutes);
  const intervalMinutes = Number.isFinite(intervalRaw)
    ? Math.max(5, Math.min(1440, Math.round(intervalRaw)))
    : DEFAULT_MOBILE_CONTROL_CONFIG.intervalMinutes;

  const minVerRaw = Number(raw.minRequiredVersionCode);
  const latestVerRaw = Number(raw.latestVersionCode);

  return {
    notificationsEnabled: raw.notificationsEnabled !== false,
    intervalMinutes,
    quietHoursEnabled: Boolean(raw.quietHoursEnabled),
    quietStartHour: Math.max(0, Math.min(23, Math.floor(Number(raw.quietStartHour ?? 23)))),
    quietEndHour: Math.max(0, Math.min(23, Math.floor(Number(raw.quietEndHour ?? 7)))),
    templates: templates.length > 0 ? templates : DEFAULT_NOTIFICATION_TEMPLATES,
    forceUpdateEnabled: raw.forceUpdateEnabled !== false,
    minRequiredVersionCode:
      Number.isFinite(minVerRaw) && minVerRaw >= 1
        ? Math.floor(minVerRaw)
        : DEFAULT_MOBILE_CONTROL_CONFIG.minRequiredVersionCode,
    latestVersionCode:
      Number.isFinite(latestVerRaw) && latestVerRaw >= 1
        ? Math.floor(latestVerRaw)
        : DEFAULT_MOBILE_CONTROL_CONFIG.latestVersionCode,
    latestVersionName:
      typeof raw.latestVersionName === "string" && raw.latestVersionName.trim()
        ? raw.latestVersionName.trim().slice(0, 30)
        : DEFAULT_MOBILE_CONTROL_CONFIG.latestVersionName,
    updateTitleAr:
      typeof raw.updateTitleAr === "string" && raw.updateTitleAr.trim()
        ? raw.updateTitleAr.trim().slice(0, 140)
        : DEFAULT_MOBILE_CONTROL_CONFIG.updateTitleAr,
    updateMessageAr:
      typeof raw.updateMessageAr === "string" && raw.updateMessageAr.trim()
        ? raw.updateMessageAr.trim().slice(0, 600)
        : DEFAULT_MOBILE_CONTROL_CONFIG.updateMessageAr,
    updateUrl:
      typeof raw.updateUrl === "string" && raw.updateUrl.startsWith("https://")
        ? raw.updateUrl.trim().slice(0, 300)
        : GOOGLE_PLAY_APP_URL,
    updatedAt:
      typeof raw.updatedAt === "string" && raw.updatedAt.length >= 19
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export function readCachedMobileControlConfig(): MobileControlConfig {
  if (typeof window === "undefined") return DEFAULT_MOBILE_CONTROL_CONFIG;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return DEFAULT_MOBILE_CONTROL_CONFIG;
    return sanitizeConfig(JSON.parse(raw) as Partial<MobileControlConfig>);
  } catch {
    return DEFAULT_MOBILE_CONTROL_CONFIG;
  }
}

export async function fetchMobileControlConfig(): Promise<MobileControlConfig> {
  const fallback = readCachedMobileControlConfig();
  try {
    const services = getFirebaseServices();
    if (!services) return fallback;
    const snap = await getDoc(doc(services.db, "app_config", "mobile_control"));
    if (!snap.exists()) {
      return fallback;
    }
    const clean = sanitizeConfig(snap.data() as Partial<MobileControlConfig>);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(clean));
      } catch {
        // ignore quota errors
      }
    }
    return clean;
  } catch {
    return fallback;
  }
}

export async function saveMobileControlConfig(
  next: MobileControlConfig
): Promise<{ ok: boolean; config: MobileControlConfig; error?: string }> {
  const clean = sanitizeConfig({
    ...next,
    updatedAt: new Date().toISOString(),
  });
  try {
    const services = getFirebaseServices();
    if (!services) {
      return { ok: false, config: clean, error: "تعذر الاتصال بقاعدة بيانات Firebase حالياً." };
    }
    await setDoc(doc(services.db, "app_config", "mobile_control"), clean);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(clean));
      } catch {
        // ignore
      }
    }
    return { ok: true, config: clean };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "خطأ غير متوقع أثناء الحفظ في Firestore.";
    return { ok: false, config: clean, error: msg };
  }
}

function isInQuietHours(date: Date, startHour: number, endHour: number): boolean {
  const h = date.getHours();
  if (startHour === endHour) return false;
  if (startHour < endHour) {
    return h >= startHour && h < endHour;
  }
  return h >= startHour || h < endHour;
}

export function isPeriodicNotificationsMutedByUser(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(USER_MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

export function setPeriodicNotificationsMutedByUser(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (muted) localStorage.setItem(USER_MUTED_KEY, "1");
    else localStorage.removeItem(USER_MUTED_KEY);
  } catch {
    // ignore
  }
}

let actionListenerRegistered = false;

export function attachPeriodicNotificationTapHandler(onNavigate: (route: string) => void): void {
  if (!isNativeApp() || actionListenerRegistered) return;
  actionListenerRegistered = true;
  void LocalNotifications.addListener("localNotificationActionPerformed", (action) => {
    const extra = (action.notification?.extra || {}) as {
      route?: string;
      templateId?: string;
    };
    const route = typeof extra.route === "string" && extra.route.startsWith("/") ? extra.route : "/daily-horoscopes";
    trackGaEvent("notification_open", {
      template_id: extra.templateId || "periodic",
      route,
    });
    onNavigate(route);
  }).catch(() => undefined);
}

/**
 * Schedules a rolling queue of 48 periodic curiosity-driven notifications on Android/iOS
 * using the live interval (default: every 30 minutes) and templates controlled from `/admin`.
 */
export async function syncPeriodicNotifications(
  config: MobileControlConfig,
  promptPermissionIfNeeded = false
): Promise<{ scheduled: number; granted: boolean }> {
  if (!isNativeApp()) return { scheduled: 0, granted: false };

  const periodicIds = Array.from({ length: PERIODIC_SLOT_COUNT }, (_, i) => ({
    id: PERIODIC_ID_START + i,
  }));

  try {
    await LocalNotifications.cancel({ notifications: periodicIds }).catch(() => undefined);

    if (!config.notificationsEnabled || isPeriodicNotificationsMutedByUser()) {
      return { scheduled: 0, granted: false };
    }

    const activeTemplates = config.templates.filter((t) => t.enabled && t.title && t.body);
    if (activeTemplates.length === 0) {
      return { scheduled: 0, granted: false };
    }

    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted" && promptPermissionIfNeeded) {
      const alreadyAsked = typeof window !== "undefined" && localStorage.getItem(PERM_ASKED_KEY) === "1";
      if (!alreadyAsked) {
        try {
          localStorage.setItem(PERM_ASKED_KEY, "1");
        } catch {
          // ignore
        }
        perm = await LocalNotifications.requestPermissions();
      }
    }

    if (perm.display !== "granted") {
      return { scheduled: 0, granted: false };
    }

    if (Capacitor.getPlatform() === "android") {
      await LocalNotifications.createChannel({
        id: PERIODIC_CHANNEL_ID,
        name: "تنبيهات أبراج الدورية",
        description: "إشعارات حظك اليوم، الخريطة الفلكية، التوافق واختبارات الشخصية",
        importance: 4,
        visibility: 1,
        vibration: true,
        sound: "default",
      }).catch(() => undefined);
    }

    const userSign = loadUserProfile().sunSignSlug;
    const intervalMs = Math.max(5, config.intervalMinutes) * 60 * 1000;
    const nowMs = Date.now();
    // Deterministic starting offset so repeated app opens don't always show template #1 first
    const startOffset = Math.floor(nowMs / intervalMs) % activeTemplates.length;

    const batch: LocalNotificationSchema[] = [];
    let cursorMs = nowMs + intervalMs;
    let safetyLoops = 0;

    while (batch.length < PERIODIC_SLOT_COUNT && safetyLoops < 200) {
      safetyLoops += 1;
      const fireAt = new Date(cursorMs);
      cursorMs += intervalMs;

      if (
        config.quietHoursEnabled &&
        isInQuietHours(fireAt, config.quietStartHour, config.quietEndHour)
      ) {
        continue;
      }

      const tpl = activeTemplates[(startOffset + batch.length) % activeTemplates.length];
      const targetRoute =
        tpl.route === "/daily-horoscopes" && userSign
          ? `/daily-horoscopes/${userSign}/`
          : tpl.route;

      batch.push({
        id: PERIODIC_ID_START + batch.length,
        title: tpl.title,
        body: tpl.body,
        channelId: PERIODIC_CHANNEL_ID,
        smallIcon: "ic_stat_abrag",
        iconColor: "#D4AF6A",
        autoCancel: true,
        extra: {
          route: targetRoute,
          templateId: tpl.id,
        },
        schedule: {
          at: fireAt,
          allowWhileIdle: true,
        },
      });
    }

    if (batch.length > 0) {
      await LocalNotifications.schedule({ notifications: batch });
    }

    return { scheduled: batch.length, granted: true };
  } catch {
    return { scheduled: 0, granted: false };
  }
}

export interface ForceUpdateCheckResult {
  mustUpdate: boolean;
  hasOptionalUpdate: boolean;
  installedVersionCode: number;
  config: MobileControlConfig;
}

export async function checkForceUpdateStatus(
  config: MobileControlConfig
): Promise<ForceUpdateCheckResult> {
  // Local headless QA preview flag (`?force_update_preview=1`)
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.search.includes("force_update_preview=1")
  ) {
    return {
      mustUpdate: true,
      hasOptionalUpdate: true,
      installedVersionCode: Math.max(1, config.minRequiredVersionCode - 1),
      config,
    };
  }

  if (!isNativeApp()) {
    return {
      mustUpdate: false,
      hasOptionalUpdate: false,
      installedVersionCode: CURRENT_ANDROID_VERSION_CODE,
      config,
    };
  }

  let installedVersionCode = CURRENT_ANDROID_VERSION_CODE;
  try {
    const info = await CapacitorApp.getInfo();
    const parsed = Number.parseInt(String(info.build || ""), 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      installedVersionCode = parsed;
    }
  } catch {
    // keep compiled fallback
  }

  const mustUpdate =
    config.forceUpdateEnabled && installedVersionCode < config.minRequiredVersionCode;
  const hasOptionalUpdate = installedVersionCode < config.latestVersionCode;

  return {
    mustUpdate,
    hasOptionalUpdate,
    installedVersionCode,
    config,
  };
}
