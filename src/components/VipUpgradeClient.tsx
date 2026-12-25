"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Check, Crown, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { loadUserProfile } from "@/lib/user-store";
import {
  ABRAG_VIP_PLANS,
  cancelAdminPreviewVip,
  fetchStoreCatalogPrices,
  openManageSubscriptions,
  purchaseVipPlan,
  restoreVipPurchases,
  type StoreCatalogPrice,
  type VipPlanKey,
} from "@/lib/store-billing";
import { VISION_SUBSCRIPTION_CONFIG } from "@/lib/abrag-config";
import {
  getStoreSubscriptionEntitlement,
  hasActiveStoreSubscription,
  type SubscriptionProductId,
} from "@/lib/vision-quota";
import { useAbragAuth } from "./AuthProvider";
import { trackGaEvent } from "@/lib/analytics";

const FREE_FEATURES = [
  "الأبراج اليومية الـ 12 وحظك اليوم وخريطة السماء اللحظية 360°",
  "البحث الكامل في موسوعة تفسير الأحلام ورموز الفنجان",
  "حاسبة توافق الأبراج الـ 144 والبرج الطالع والبرج الصيني",
  "بطاقة «رسالة اليوم» ثلاثية الأبعاد ودفتر الأحلام بدون إنترنت",
  `حتى ${VISION_SUBSCRIPTION_CONFIG.freeDailyLimit} تحليلات مجانية يومياً في استوديوهات الفنجان والوجه والكف`,
];

const VIP_FEATURES = [
  "إزالة جميع الإعلانات نهائياً (0 إعلانات مدمجة، 0 بينية، 0 فيديو)",
  "استخدام بلا حدود بدون عملات لقراءة الفنجان وملامح الوجه وكف اليد",
  "فتح غير محدود لتقارير توافق الأبراج الـ 144 والخريطة الفلكية الكاملة 360°",
  "فتح فوري لجميع اختبارات تحليل الشخصية الحقيقية (MBTI، العنصر الطاغي، لغة الحب)",
  "تصدير بطاقات الستوري عالية الدقة ومزامنة فورية لحالة VIP على حسابك",
];

export function VipUpgradeClient() {
  const { user, isAdmin } = useAbragAuth();
  const [isVip, setIsVip] = useState(false);
  const [activeProductId, setActiveProductId] = useState<SubscriptionProductId | null>(null);
  const [plan, setPlan] = useState<VipPlanKey>("monthly");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [prices, setPrices] = useState<Partial<Record<SubscriptionProductId, StoreCatalogPrice>>>({});

  const refreshVipState = () => {
    const ent = getStoreSubscriptionEntitlement();
    setIsVip(hasActiveStoreSubscription() || loadUserProfile().isVip);
    setActiveProductId(ent?.active ? ent.productId : null);
  };

  useEffect(() => {
    refreshVipState();
    void fetchStoreCatalogPrices().then((catalog) => {
      if (Object.keys(catalog).length > 0) setPrices(catalog);
    });

    const onUpdate = () => refreshVipState();
    window.addEventListener("abrag:vip-updated", onUpdate);
    window.addEventListener("abrag:profile-updated", onUpdate);
    return () => {
      window.removeEventListener("abrag:vip-updated", onUpdate);
      window.removeEventListener("abrag:profile-updated", onUpdate);
    };
  }, []);

  const selectedPlan = ABRAG_VIP_PLANS[plan];
  const displayPrice = prices[selectedPlan.productId]?.priceString || selectedPlan.priceFallbackLabel;

  const handleSubscribe = async () => {
    setBusy(true);
    setMsg(null);
    trackGaEvent("begin_vip_checkout", { plan, product_id: selectedPlan.productId });
    try {
      const res = await purchaseVipPlan(plan, user?.uid, isAdmin);
      setMsg(res.messageAr);
      if (res.ok) {
        trackGaEvent("vip_subscribe_success", { plan, product_id: selectedPlan.productId });
      }
      refreshVipState();
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await restoreVipPurchases(user?.uid);
      setMsg(res.messageAr);
      refreshVipState();
    } finally {
      setBusy(false);
    }
  };

  const handleDisableAdminPreview = async () => {
    setBusy(true);
    try {
      await cancelAdminPreviewVip(user?.uid);
      setMsg("تم الرجوع إلى الباقة المجانية.");
      refreshVipState();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <header style={{ textAlign: "center", maxWidth: "740px", marginInline: "auto", paddingBlock: "1rem" }}>
        <span className="eyebrow">
          <Crown size={14} />
          أبراج VIP بلس · استخدام بلا حدود وصفر إعلانات
        </span>
        <h1 className="font-serif" style={{ fontSize: "clamp(1.85rem, 4vw, 3rem)", marginTop: "0.4rem" }}>
          تجربة فلكية نقية بدون إعلانات وقراءات مفتوحة بلا قيود
        </h1>
        <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)", marginTop: "0.55rem" }}>
          اشترك في {ABRAG_VIP_PLANS.monthly.titleAr} أو {ABRAG_VIP_PLANS.yearly.titleAr} مع إمكانية الإلغاء في أي وقت عبر المتجر.
        </p>

        <div className="arch-tabs" style={{ maxWidth: "380px", marginInline: "auto", marginTop: "1.25rem" }}>
          <button
            type="button"
            className={`arch-tab${plan === "monthly" ? " active" : ""}`}
            onClick={() => setPlan("monthly")}
          >
            شهري (1.99$ + الضريبة)
          </button>
          <button
            type="button"
            className={`arch-tab${plan === "yearly" ? " active" : ""}`}
            onClick={() => setPlan("yearly")}
          >
            سنوي ({ABRAG_VIP_PLANS.yearly.badgeAr})
          </button>
        </div>
      </header>

      {msg && (
        <div
          style={{
            border: "1px solid var(--gold)",
            background: "var(--gold-soft)",
            padding: "1rem 1.25rem",
            textAlign: "center",
            fontSize: "0.9rem",
            borderRadius: "16px",
          }}
        >
          {msg}
        </div>
      )}

      <div
        className="editorial-split-2"
        style={{
          borderTop: "1px solid var(--hairline)",
          borderBottom: "1px solid var(--hairline)",
          background: "var(--bg-surface)",
        }}
      >
        <div className="editorial-pane" style={{ background: "var(--gold-soft)" }}>
          <span className="eyebrow">
            <Award size={14} />
            الأكثر اختياراً · بلا قيود وبلا إعلانات
          </span>
          <h2 className="font-serif" style={{ fontSize: "1.8rem", color: "var(--gold)" }}>
            {selectedPlan.titleAr}
          </h2>
          <div style={{ fontSize: "2.15rem", fontWeight: 800, color: "var(--gold)" }}>
            {displayPrice}{" "}
            <span style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", fontWeight: 600 }}>
              / {selectedPlan.periodAr}
            </span>
          </div>

          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "0.5rem" }}>
            {VIP_FEATURES.map((f) => (
              <li key={f} style={{ display: "flex", gap: "0.6rem", fontSize: "0.9rem", color: "var(--ink-primary)" }}>
                <Check size={16} style={{ color: "var(--gold)", flexShrink: 0, marginTop: "4px" }} />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginTop: "1rem" }}>
            <button
              type="button"
              className="btn-primary"
              disabled={busy}
              onClick={() => void handleSubscribe()}
              style={{ justifyContent: "center" }}
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Crown size={16} />}
              <span>
                {isVip
                  ? `باقة VIP مفعّلة الآن (${activeProductId === "abrag_vip_monthly" ? "الشهري" : "السنوي"}) ✓`
                  : `اشترك الآن (${displayPrice} + الضريبة)`}
              </span>
            </button>

            <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn-outline btn-sm"
                disabled={busy}
                onClick={() => void handleRestore()}
                style={{ flex: 1, justifyContent: "center" }}
              >
                <RefreshCw size={14} />
                <span>استعادة المشتريات</span>
              </button>

              <button
                type="button"
                className="btn-outline btn-sm"
                disabled={busy}
                onClick={() => void openManageSubscriptions()}
                style={{ flex: 1, justifyContent: "center" }}
              >
                <span>إدارة الاشتراك</span>
              </button>
            </div>

            {isAdmin && isVip && (
              <button
                type="button"
                className="btn-outline btn-sm"
                disabled={busy}
                onClick={() => void handleDisableAdminPreview()}
                style={{ justifyContent: "center" }}
              >
                <span>إيقاف معاينة الإدارة (QA)</span>
              </button>
            )}
          </div>

          <p style={{ fontSize: "0.75rem", color: "var(--ink-muted)", display: "flex", alignItems: "flex-start", gap: "0.4rem", lineHeight: 1.65 }}>
            <ShieldCheck size={14} style={{ flexShrink: 0, marginTop: "2px" }} />
            <span>
              السعر الأساسي {plan === "monthly" ? "1.99$ شهرياً" : "19.99$ سنوياً"} غير شامل الضريبة المحلية؛ يُضيف المتجر الضريبة المطبقة في بلدك تلقائياً على الفاتورة. يتجدد الاشتراك تلقائياً ويمكنك الإلغاء في أي وقت عبر المتجر. مراجعة{" "}
              <Link href="/privacy" style={{ color: "var(--gold)", textDecoration: "underline" }}>
                سياسة الخصوصية
              </Link>{" "}
              و
              <Link href="/terms" style={{ color: "var(--gold)", textDecoration: "underline" }}>
                شروط الاستخدام
              </Link>
              .
            </span>
          </p>
        </div>

        <div className="editorial-pane">
          <span className="eyebrow">الباقة الأساسية</span>
          <h2 className="font-serif" style={{ fontSize: "1.8rem" }}>
            مجانية بالكامل
          </h2>
          <div style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--ink-primary)" }}>
            0 <span style={{ fontSize: "0.85rem", color: "var(--ink-muted)" }}>/ دائماً</span>
          </div>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "0.5rem" }}>
            {FREE_FEATURES.map((f) => (
              <li key={f} style={{ display: "flex", gap: "0.6rem", fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                <Check size={16} style={{ color: "var(--gold)", flexShrink: 0, marginTop: "4px" }} />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
