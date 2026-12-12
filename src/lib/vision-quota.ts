/**
 * Daily Vision Quota & Store Subscription Gatekeeper (Google Play Billing / App Store StoreKit ready).
 *
 * Right now `VISION_SUBSCRIPTION_CONFIG.enforceDailyLimit` is `false` during pre-launch so
 * testing & early users enjoy seamless access while usage is tracked cleanly per Cairo day.
 * Once Google Play & App Store subscriptions launch, flip `enforceDailyLimit` to `true`
 * to activate daily free caps and VIP/Subscriber unlimited unlocks with zero UI refactoring.
 */

import { VISION_SUBSCRIPTION_CONFIG } from "./abrag-config";

const QUOTA_STORAGE_KEY = "abrag_vision_daily_usage_v1";
const VIP_ENTITLEMENT_KEY = "abrag_vip_entitlement_v1";

export type VisionStudioType = "coffee" | "face" | "palm";

interface DailyUsageRecord {
  dateIso: string;
  total: number;
  byStudio: Record<VisionStudioType, number>;
}

export interface VisionQuotaStatus {
  allowed: boolean;
  enforced: boolean;
  isVipOrAdmin: boolean;
  usedToday: number;
  limitToday: number;
  remainingToday: number;
}

function getTodayCairoIso(): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const p = (t: string) => parts.find((x) => x.type === t)?.value || "01";
    return `${p("year")}-${p("month")}-${p("day")}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function hasActiveStoreSubscription(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(VIP_ENTITLEMENT_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { active?: boolean; expiresAt?: string };
    if (!parsed.active) return false;
    if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() < Date.now()) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function readTodayUsage(): DailyUsageRecord {
  const today = getTodayCairoIso();
  const empty: DailyUsageRecord = {
    dateIso: today,
    total: 0,
    byStudio: { coffee: 0, face: 0, palm: 0 },
  };
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(QUOTA_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<DailyUsageRecord>;
    if (parsed.dateIso !== today) return empty;
    return {
      dateIso: today,
      total: Number(parsed.total || 0),
      byStudio: {
        coffee: Number(parsed.byStudio?.coffee || 0),
        face: Number(parsed.byStudio?.face || 0),
        palm: Number(parsed.byStudio?.palm || 0),
      },
    };
  } catch {
    return empty;
  }
}

export function getVisionQuotaStatus(isAdmin = false): VisionQuotaStatus {
  const usage = readTodayUsage();
  const isVipOrAdmin = isAdmin || hasActiveStoreSubscription();
  const enforced = VISION_SUBSCRIPTION_CONFIG.enforceDailyLimit;
  const limitToday = isVipOrAdmin
    ? VISION_SUBSCRIPTION_CONFIG.vipDailyLimit
    : VISION_SUBSCRIPTION_CONFIG.freeDailyLimit;

  const remainingToday = Math.max(0, limitToday - usage.total);
  const allowed = !enforced || isVipOrAdmin || usage.total < limitToday;

  return {
    allowed,
    enforced,
    isVipOrAdmin,
    usedToday: usage.total,
    limitToday,
    remainingToday,
  };
}

export function recordVisionAnalysisUsage(studio: VisionStudioType): VisionQuotaStatus {
  const usage = readTodayUsage();
  const next: DailyUsageRecord = {
    dateIso: usage.dateIso,
    total: usage.total + 1,
    byStudio: {
      ...usage.byStudio,
      [studio]: (usage.byStudio[studio] || 0) + 1,
    },
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return getVisionQuotaStatus(false);
}
