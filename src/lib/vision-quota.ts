/**
 * Daily Vision Quota & Store Subscription Gatekeeper (Google Play Billing / App Store StoreKit / Huawei IAP).
 *
 * `VISION_SUBSCRIPTION_CONFIG.enforceDailyLimit` defaults to `false` during pre-launch and flips
 * to `true` via `NEXT_PUBLIC_ENFORCE_VISION_LIMIT=true` (or toggling the constant) once store
 * subscriptions (`abrag_vip_monthly` & `abrag_vip_yearly`) go live.
 */

import { doc, getDoc, setDoc } from "firebase/firestore";
import { VISION_SUBSCRIPTION_CONFIG } from "./abrag-config";
import { getFirebaseServices } from "./firebase";
import { saveUserProfile } from "./user-store";

const QUOTA_STORAGE_KEY = "abrag_vision_daily_usage_v1";
const VIP_ENTITLEMENT_KEY = "abrag_vip_entitlement_v1";

export type VisionStudioType = "coffee" | "face" | "palm";
export type SubscriptionProductId = "abrag_vip_monthly" | "abrag_vip_yearly";
export type SubscriptionPlatform = "android" | "ios" | "huawei_hms" | "web";
export type SubscriptionStatus = "active" | "expired" | "canceled" | "grace";

export interface StoreSubscriptionEntitlement {
  active: boolean;
  productId: SubscriptionProductId;
  platform: SubscriptionPlatform;
  status: SubscriptionStatus;
  startedAt: string;
  expiresAt?: string;
  updatedAt: string;
  transactionId?: string;
}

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

export function getStoreSubscriptionEntitlement(): StoreSubscriptionEntitlement | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(VIP_ENTITLEMENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoreSubscriptionEntitlement>;
    if (!parsed || typeof parsed.active !== "boolean") return null;
    if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() < Date.now()) {
      return {
        active: false,
        productId: parsed.productId === "abrag_vip_monthly" ? "abrag_vip_monthly" : "abrag_vip_yearly",
        platform: parsed.platform || "web",
        status: "expired",
        startedAt: parsed.startedAt || new Date().toISOString(),
        expiresAt: parsed.expiresAt,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        transactionId: parsed.transactionId,
      };
    }
    return {
      active: parsed.active,
      productId: parsed.productId === "abrag_vip_monthly" ? "abrag_vip_monthly" : "abrag_vip_yearly",
      platform: parsed.platform || "web",
      status: parsed.status || (parsed.active ? "active" : "expired"),
      startedAt: parsed.startedAt || new Date().toISOString(),
      expiresAt: parsed.expiresAt,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
      transactionId: parsed.transactionId,
    };
  } catch {
    return null;
  }
}

export function hasActiveStoreSubscription(): boolean {
  const ent = getStoreSubscriptionEntitlement();
  return Boolean(ent?.active && (ent.status === "active" || ent.status === "grace"));
}

export function setStoreSubscriptionEntitlement(entitlement: StoreSubscriptionEntitlement): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(VIP_ENTITLEMENT_KEY, JSON.stringify(entitlement));
    saveUserProfile({ isVip: entitlement.active });
    window.dispatchEvent(new CustomEvent("abrag:vip-updated", { detail: entitlement }));
  } catch {
    // ignore storage errors
  }
}

export function clearStoreSubscriptionEntitlement(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(VIP_ENTITLEMENT_KEY);
    saveUserProfile({ isVip: false });
    window.dispatchEvent(new CustomEvent("abrag:vip-updated", { detail: null }));
  } catch {
    // ignore storage errors
  }
}

export async function saveSubscriptionToFirestore(
  uid: string,
  entitlement: StoreSubscriptionEntitlement
): Promise<boolean> {
  if (!uid) return false;
  const fb = getFirebaseServices();
  if (!fb) return false;
  try {
    const payload: Record<string, unknown> = {
      uid,
      active: entitlement.active,
      productId: entitlement.productId,
      platform: entitlement.platform,
      status: entitlement.status,
      startedAt: entitlement.startedAt,
      updatedAt: entitlement.updatedAt,
    };
    if (entitlement.expiresAt) payload.expiresAt = entitlement.expiresAt;
    if (entitlement.transactionId) payload.transactionId = entitlement.transactionId;
    await setDoc(doc(fb.db, "subscriptions", uid), payload, { merge: true });
    return true;
  } catch {
    return false;
  }
}

export async function syncSubscriptionFromFirestore(
  uid: string
): Promise<StoreSubscriptionEntitlement | null> {
  if (!uid) return null;
  const fb = getFirebaseServices();
  if (!fb) return getStoreSubscriptionEntitlement();
  try {
    const snap = await getDoc(doc(fb.db, "subscriptions", uid));
    if (!snap.exists()) return getStoreSubscriptionEntitlement();
    const data = snap.data() as Partial<StoreSubscriptionEntitlement>;
    if (typeof data.active !== "boolean") return getStoreSubscriptionEntitlement();

    const isExpired = Boolean(data.expiresAt && new Date(data.expiresAt).getTime() < Date.now());
    const resolved: StoreSubscriptionEntitlement = {
      active: isExpired ? false : data.active,
      productId: data.productId === "abrag_vip_monthly" ? "abrag_vip_monthly" : "abrag_vip_yearly",
      platform: data.platform || "web",
      status: isExpired ? "expired" : data.status || (data.active ? "active" : "expired"),
      startedAt: data.startedAt || new Date().toISOString(),
      expiresAt: data.expiresAt,
      updatedAt: data.updatedAt || new Date().toISOString(),
      transactionId: data.transactionId,
    };
    setStoreSubscriptionEntitlement(resolved);
    return resolved;
  } catch {
    return getStoreSubscriptionEntitlement();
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
