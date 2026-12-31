/**
 * Abrag.net — Core Brand, Domain, Unified Image Library, 10 PM Next-Day Scheduler
 * & Zero-Prediction Editorial Policy Guardrail
 */

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://abrag.net";
export const BRAND_NAME_AR = "أبراج نت";
export const BRAND_SHORT_NAME_AR = "أبراج";
export const BRAND_DOMAIN = "abrag.net";
export const BRAND_TAGLINE_AR = "الأبراج اليومية وحظك اليوم وتوافق الأبراج لحظة بلحظة";

/** Verified Google AdSense publisher & client identifiers */
export const ADSENSE_PUBLISHER_ID = "pub-6585513721433011";
export const ADSENSE_CLIENT_ID = "ca-pub-6585513721433011";

/** Verified Google AdMob App & Ad Unit IDs for Android (com.abrag.app) */
export const ADMOB_CONFIG = {
  appId: "ca-app-pub-6585513721433011~5059988933",
  bannerId: "ca-app-pub-6585513721433011/2076259020",
  interstitialId: "ca-app-pub-6585513721433011/1553514842",
  rewardedId: "ca-app-pub-6585513721433011/5147301619",
  rewardedInterstitialId: "ca-app-pub-6585513721433011/3297266963",
  appOpenId: "ca-app-pub-6585513721433011/7647575515",
  nativeId: "ca-app-pub-6585513721433011/5847408688",
  interstitialCooldownMs: 60_000,
  appOpenCooldownMs: 120_000,
} as const;

/** Verified Google Analytics 4 (GA4) Measurement ID for abrag.net */
export const GA4_MEASUREMENT_ID = (
  process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ||
  "G-D1ESRTYLVF"
).trim();

/** Official Google Play Store URL for Abrag Android app */
export const GOOGLE_PLAY_APP_URL =
  "https://play.google.com/store/apps/details?id=com.abrag.app";

/** Official Apple App Store URL for Madar iOS companion app (iPhone & iPad, App ID 6847967071) */
export const APPLE_APP_STORE_MADAR_URL =
  "https://apps.apple.com/app/id6847967071";

/** Madar iOS optimized app icon path */
export const MADAR_IOS_APP_ICON = "/images/madar-ios-icon.png";

/** Official IndexNow verification key for instant Bing / ChatGPT Search / Copilot indexing */
export const INDEXNOW_KEY = "a8b7c4d2e9f1035687a4c2d9e1f07083";

/** Unified professional image library shared across daily & evergreen articles */
export const ARTICLE_IMAGE_LIBRARY = {
  dailyHoroscopeCover: "/images/library/daily-horoscope-cover.jpg",
  studiosCover: "/images/library/studios-cover.jpg",
  brandLogo: "/images/abrag-logo.png",
  brandEmblemGlass: "/images/abrag-emblem-3d-glass.webp",
  brandWordmarkGlass: "/images/abrag-wordmark-3d-glass.webp",
  appIcon: "/images/app-icon.png",
  coffeeCover: "/images/studio-coffee.webp",
  dreamsCover: "/images/dreams-night.webp",
} as const;

export function getZodiacAnimeIcon(slug: string): string {
  return `/images/zodiac/${slug}.webp`;
}

/**
 * Latest Firebase AI Logic multimodal models (billing NOT required on Gemini Developer API free tier).
 * Verified against https://firebase.google.com/docs/ai-logic/models.md.txt
 */
export const FIREBASE_VISION_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
] as const;

/**
 * Subscription & Daily Quota Readiness Config for Vision Studios (Coffee, Face, Palm).
 * Flip `enforceDailyLimit` to `true` once Google Play Billing & App Store StoreKit launch.
 */
export const VISION_SUBSCRIPTION_CONFIG = {
  enforceDailyLimit: process.env.NEXT_PUBLIC_ENFORCE_VISION_LIMIT === "true",
  freeDailyLimit: 3,
  vipDailyLimit: 50,
  monthlyProductId: "abrag_vip_monthly",
  yearlyProductId: "abrag_vip_yearly",
} as const;

export interface PublishingWindow {
  todayIso: string;
  tomorrowIso: string;
  todayArabic: string;
  tomorrowArabic: string;
  cairoHour: number;
  isTomorrowPublished: boolean; // true at/after 22:00 (10 PM)
  activeHeadlineDateIso: string;
  activeHeadlineDateArabic: string;
  nextPublishLabelAr: string;
}

export function formatArabicFullDate(dateIso: string): string {
  const dt = new Date(`${dateIso}T12:00:00Z`);
  return new Intl.DateTimeFormat("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export function addDaysIso(dateIso: string, deltaDays: number): string {
  const dt = new Date(`${dateIso}T12:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

/**
 * Computes Today + Tomorrow (10:00 PM Africa/Cairo next-day auto-publishing window).
 * Example: On Day 1 at 22:00 (10 PM), Day 2's articles are automatically active & live.
 */
export function getPublishingWindow(now: Date = new Date()): PublishingWindow {
  const cairoParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const getPart = (type: string) => cairoParts.find((p) => p.type === type)?.value || "01";
  const todayIso = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
  const cairoHour = Number(getPart("hour")) % 24;
  const tomorrowIso = addDaysIso(todayIso, 1);

  const isTomorrowPublished = cairoHour >= 22;
  const activeHeadlineDateIso = isTomorrowPublished ? tomorrowIso : todayIso;

  return {
    todayIso,
    tomorrowIso,
    todayArabic: formatArabicFullDate(todayIso),
    tomorrowArabic: formatArabicFullDate(tomorrowIso),
    cairoHour,
    isTomorrowPublished,
    activeHeadlineDateIso,
    activeHeadlineDateArabic: formatArabicFullDate(activeHeadlineDateIso),
    nextPublishLabelAr: isTomorrowPublished
      ? `تم نشر مقالات الغد (${formatArabicFullDate(tomorrowIso)}) تلقائياً الساعة 10:00 مساءً`
      : `تُنشر مقالات الغد (${formatArabicFullDate(tomorrowIso)}) تلقائياً اليوم الساعة 10:00 مساءً`,
  };
}

/**
 * Zero-Prediction Policy Guardrail:
 * Ensures zero fortune-telling or future-prediction claims exist in published content.
 */
const FORBIDDEN_PREDICTION_PATTERNS: Array<{ pattern: RegExp; replacement: string }> = [
  { pattern: /سيحدث\s+لك\s+غداً/g, replacement: "ننصحك غداً بالتركيز على" },
  { pattern: /ستتلقى\s+أموالاً\s+مؤكدة/g, replacement: "إدارة ميزانيتك بذكاء تعزز استقرارك" },
  { pattern: /ستربح\s+مالاً\s+بالتأكيد/g, replacement: "تطوير مهاراتك يعزز فرصك المالية" },
  { pattern: /نضمن\s+لك\s+حدوث/g, replacement: "يساعدك ذلك عملياً على" },
  { pattern: /تنبؤ\s+مؤكد\s+بالمستقبل/g, replacement: "نصيحة عملية وترفيهية" },
  { pattern: /توقعات\s+الأبراج\s+اليومية/g, replacement: "حظك اليوم ونصائح الأبراج اليومية" },
];

export function sanitizeZeroPrediction(text: string): string {
  let clean = text;
  for (const rule of FORBIDDEN_PREDICTION_PATTERNS) {
    clean = clean.replace(rule.pattern, rule.replacement);
  }
  return clean;
}

export function verifyZeroPrediction(text: string): { ok: boolean; violations: string[] } {
  const strictBanned = ["سيحدث لك غداً", "تنبؤ مؤكد", "علم الغيب", "أحداث مستقبلية حتمية", "ستربح مالاً بالتأكيد"];
  const violations = strictBanned.filter((phrase) => text.includes(phrase));
  return { ok: violations.length === 0, violations };
}

export function countArabicWords(text: string): number {
  const cleaned = text.replace(/[^\p{L}\p{N}\s]/gu, " ").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}
