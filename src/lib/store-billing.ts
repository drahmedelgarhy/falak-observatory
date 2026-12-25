"use client";

/**
 * Abrag VIP In-App Subscriptions Bridge
 * Supports Google Play Billing (Android), StoreKit 2 (iOS) via @capgo/native-purchases,
 * and Huawei AppGallery IAP, with Cloud Firestore entitlement sync.
 */

import { NativePurchases, PURCHASE_TYPE, type Product, type Transaction } from "@capgo/native-purchases";
import { detectRuntimePlatform, isNativeApp, triggerHaptic } from "./native-bridge";
import {
  clearStoreSubscriptionEntitlement,
  getStoreSubscriptionEntitlement,
  saveSubscriptionToFirestore,
  setStoreSubscriptionEntitlement,
  syncSubscriptionFromFirestore,
  type StoreSubscriptionEntitlement,
  type SubscriptionProductId,
} from "./vision-quota";

export type VipPlanKey = "monthly" | "yearly";

export interface VipPlanConfig {
  key: VipPlanKey;
  productId: SubscriptionProductId;
  googleBasePlanId: string;
  titleAr: string;
  priceFallbackLabel: string;
  periodAr: string;
  badgeAr?: string;
  durationDays: number;
}

export const ABRAG_VIP_PLANS: Record<VipPlanKey, VipPlanConfig> = {
  monthly: {
    key: "monthly",
    productId: "abrag_vip_monthly",
    googleBasePlanId: "monthly-auto",
    titleAr: "أبراج VIP الشهري (بلا حدود)",
    priceFallbackLabel: "1.99$",
    periodAr: "شهرياً (+ الضريبة المطبقة)",
    badgeAr: "الأكثر طلباً",
    durationDays: 31,
  },
  yearly: {
    key: "yearly",
    productId: "abrag_vip_yearly",
    googleBasePlanId: "yearly-auto",
    titleAr: "أبراج VIP السنوي (بلا حدود)",
    priceFallbackLabel: "19.99$",
    periodAr: "سنوياً (+ الضريبة المطبقة)",
    badgeAr: "وفّر 16%",
    durationDays: 366,
  },
};

interface HuaweiIapWindow extends Window {
  HuaweiIAP?: {
    purchaseSubscription?: (productId: string) => Promise<{
      purchaseToken?: string;
      expirationDate?: string;
    }>;
    restoreSubscriptions?: () => Promise<
      Array<{ productId?: string; purchaseToken?: string; expirationDate?: string; active?: boolean }>
    >;
  };
}

export interface StoreCatalogPrice {
  productId: SubscriptionProductId;
  priceString: string;
  title?: string;
  planIdentifier?: string;
  offerToken?: string;
}

export interface PurchaseResult {
  ok: boolean;
  entitlement?: StoreSubscriptionEntitlement | null;
  messageAr: string;
}

function buildActiveEntitlement(
  productId: SubscriptionProductId,
  durationDays: number,
  transactionId?: string,
  expiresAt?: string
): StoreSubscriptionEntitlement {
  const now = new Date();
  const computedExpiry =
    expiresAt || new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000).toISOString();
  return {
    active: true,
    productId,
    platform: detectRuntimePlatform(),
    status: "active",
    startedAt: now.toISOString(),
    expiresAt: computedExpiry,
    updatedAt: now.toISOString(),
    transactionId,
  };
}

function resolvePlanByProductId(productId?: string | null): VipPlanConfig {
  if (productId === ABRAG_VIP_PLANS.monthly.productId) return ABRAG_VIP_PLANS.monthly;
  return ABRAG_VIP_PLANS.yearly;
}

export async function fetchStoreCatalogPrices(): Promise<
  Partial<Record<SubscriptionProductId, StoreCatalogPrice>>
> {
  if (!isNativeApp()) return {};
  try {
    const support = await NativePurchases.isBillingSupported();
    if (!support.isBillingSupported) return {};

    const { products } = await NativePurchases.getProducts({
      productIdentifiers: [ABRAG_VIP_PLANS.monthly.productId, ABRAG_VIP_PLANS.yearly.productId],
      productType: PURCHASE_TYPE.SUBS,
    });

    const mapped: Partial<Record<SubscriptionProductId, StoreCatalogPrice>> = {};
    for (const p of products as Product[]) {
      const id = p.identifier as SubscriptionProductId;
      if (id !== "abrag_vip_monthly" && id !== "abrag_vip_yearly") continue;
      if (!mapped[id]) {
        mapped[id] = {
          productId: id,
          priceString: p.priceString || ABRAG_VIP_PLANS[id === "abrag_vip_monthly" ? "monthly" : "yearly"].priceFallbackLabel,
          title: p.title,
          planIdentifier: p.planIdentifier,
          offerToken: p.offerToken,
        };
      }
    }
    return mapped;
  } catch {
    return {};
  }
}

export async function purchaseVipPlan(
  planKey: VipPlanKey,
  uid?: string | null,
  isAdmin = false
): Promise<PurchaseResult> {
  await triggerHaptic("medium");
  const plan = ABRAG_VIP_PLANS[planKey];
  const platform = detectRuntimePlatform();

  // Huawei AppGallery IAP bridge (if packaged with HMS IAP)
  if (platform === "huawei_hms" && typeof window !== "undefined") {
    const huaweiIap = (window as HuaweiIapWindow).HuaweiIAP;
    if (huaweiIap?.purchaseSubscription) {
      try {
        const res = await huaweiIap.purchaseSubscription(plan.productId);
        const ent = buildActiveEntitlement(plan.productId, plan.durationDays, res.purchaseToken, res.expirationDate);
        setStoreSubscriptionEntitlement(ent);
        if (uid) await saveSubscriptionToFirestore(uid, ent);
        return { ok: true, entitlement: ent, messageAr: `تم تفعيل باقة «${plan.titleAr}» بنجاح!` };
      } catch {
        return { ok: false, messageAr: "لم تكتمل عملية الدفع عبر Huawei AppGallery. يمكنك المحاولة مرة أخرى." };
      }
    }
  }

  // Native Google Play Billing (Android) & StoreKit 2 (iOS)
  if (isNativeApp()) {
    try {
      const support = await NativePurchases.isBillingSupported();
      if (!support.isBillingSupported) {
        return {
          ok: false,
          messageAr: "خدمة الدفع داخل التطبيق غير متاحة حالياً على هذا الجهاز.",
        };
      }

      const catalog = await fetchStoreCatalogPrices();
      const storeOffer = catalog[plan.productId];

      const tx: Transaction = await NativePurchases.purchaseProduct({
        productIdentifier: plan.productId,
        planIdentifier: storeOffer?.planIdentifier || plan.googleBasePlanId,
        offerToken: storeOffer?.offerToken,
        productType: PURCHASE_TYPE.SUBS,
        autoAcknowledgePurchases: true,
      });

      const ent = buildActiveEntitlement(
        plan.productId,
        plan.durationDays,
        tx.transactionId || tx.purchaseToken,
        tx.expirationDate || undefined
      );
      setStoreSubscriptionEntitlement(ent);
      if (uid) await saveSubscriptionToFirestore(uid, ent);
      return {
        ok: true,
        entitlement: ent,
        messageAr: `تم تفعيل باقة «${plan.titleAr}» بنجاح — اختفت جميع الإعلانات فوراً!`,
      };
    } catch (err) {
      const code = (err as { code?: string })?.code || "";
      if (code === "USER_CANCELED") {
        return { ok: false, messageAr: "تم إلغاء عملية الاشتراك قبل إتمام الدفع." };
      }
      return {
        ok: false,
        messageAr:
          "تعذر إتمام الاشتراك حالياً. تأكد من تفعيل الباقة في متجر التطبيقات وتوفر اتصال مستقر بالإنترنت.",
      };
    }
  }

  // Admin preview toggle on Web for QA verification
  if (isAdmin) {
    const ent = buildActiveEntitlement(plan.productId, plan.durationDays, `admin-qa-${Date.now()}`);
    setStoreSubscriptionEntitlement(ent);
    if (uid) await saveSubscriptionToFirestore(uid, ent);
    return {
      ok: true,
      entitlement: ent,
      messageAr: `تم تفعيل معاينة الإدارة لباقة «${plan.titleAr}» ومزامنتها مع حسابك.`,
    };
  }

  return {
    ok: false,
    messageAr:
      "الاشتراكات المدفوعة تتم مباشرة عبر تطبيق «أبراج» الرسمي على Google Play أو Apple App Store أو Huawei AppGallery.",
  };
}

export async function restoreVipPurchases(uid?: string | null): Promise<PurchaseResult> {
  await triggerHaptic("light");
  const platform = detectRuntimePlatform();

  if (platform === "huawei_hms" && typeof window !== "undefined") {
    const huaweiIap = (window as HuaweiIapWindow).HuaweiIAP;
    if (huaweiIap?.restoreSubscriptions) {
      try {
        const items = await huaweiIap.restoreSubscriptions();
        const active = items.find((i) => i.active !== false);
        if (active) {
          const plan = resolvePlanByProductId(active.productId);
          const ent = buildActiveEntitlement(plan.productId, plan.durationDays, active.purchaseToken, active.expirationDate);
          setStoreSubscriptionEntitlement(ent);
          if (uid) await saveSubscriptionToFirestore(uid, ent);
          return { ok: true, entitlement: ent, messageAr: `تمت استعادة اشتراك «${plan.titleAr}» بنجاح!` };
        }
      } catch {
        // continue to Firestore fallback
      }
    }
  }

  if (isNativeApp()) {
    try {
      await NativePurchases.restorePurchases();
      const { purchases } = await NativePurchases.getPurchases({
        productType: PURCHASE_TYPE.SUBS,
        onlyCurrentEntitlements: true,
      });
      const validTx = (purchases as Transaction[]).find(
        (tx) =>
          tx.productIdentifier === ABRAG_VIP_PLANS.yearly.productId ||
          tx.productIdentifier === ABRAG_VIP_PLANS.monthly.productId
      );
      if (validTx) {
        const plan = resolvePlanByProductId(validTx.productIdentifier);
        const ent = buildActiveEntitlement(
          plan.productId,
          plan.durationDays,
          validTx.transactionId || validTx.purchaseToken,
          validTx.expirationDate || undefined
        );
        setStoreSubscriptionEntitlement(ent);
        if (uid) await saveSubscriptionToFirestore(uid, ent);
        return { ok: true, entitlement: ent, messageAr: `تمت استعادة اشتراك «${plan.titleAr}» بنجاح!` };
      }
    } catch {
      // fall through to Firestore sync
    }
  }

  if (uid) {
    const synced = await syncSubscriptionFromFirestore(uid);
    if (synced?.active) {
      return {
        ok: true,
        entitlement: synced,
        messageAr: "تمت استعادة حالة اشتراك أبراج VIP المرتبطة بحسابك بنجاح!",
      };
    }
  }

  const localEnt = getStoreSubscriptionEntitlement();
  if (localEnt?.active) {
    return { ok: true, entitlement: localEnt, messageAr: "اشتراك أبراج VIP مفعّل بالفعل على هذا الجهاز." };
  }

  return {
    ok: false,
    messageAr: "لم يتم العثور على اشتراك نشط مرتبط بهذا الحساب حالياً.",
  };
}

export async function openManageSubscriptions(): Promise<void> {
  if (isNativeApp()) {
    try {
      await NativePurchases.manageSubscriptions();
      return;
    } catch {
      // fallback below
    }
  }
  if (typeof window !== "undefined") {
    const isApple = /iPad|iPhone|iPod|Macintosh/i.test(navigator.userAgent);
    window.open(
      isApple
        ? "https://apps.apple.com/account/subscriptions"
        : "https://play.google.com/store/account/subscriptions",
      "_blank",
      "noopener,noreferrer"
    );
  }
}

export async function cancelAdminPreviewVip(uid?: string | null): Promise<void> {
  clearStoreSubscriptionEntitlement();
  if (uid) {
    const prev = getStoreSubscriptionEntitlement();
    await saveSubscriptionToFirestore(uid, {
      active: false,
      productId: prev?.productId || "abrag_vip_yearly",
      platform: detectRuntimePlatform(),
      status: "canceled",
      startedAt: prev?.startedAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
}
