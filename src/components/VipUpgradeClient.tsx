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

const FREE_FEATURES = [
  "الأبراج اليومية الـ 12 وحظك اليوم وخريطة السماء اللحظية 360°",
  "البحث الكامل في موسوعة تفسير الأحلام ورموز الفنجان",
  "حاسبة توافق الأبراج الـ 144 والبرج الطالع والبرج الصيني",
  "بطاقة «رسالة اليوم» ثلاثية الأبعاد ودفتر الأحلام بدون إنترنت",
  `حتى ${VISION_SUBSCRIPTION_CONFIG.freeDailyLimit} تحليلات مجانية يومياً في استوديوهات الفنجان والوجه والكف`,
];

const VIP_FEATURES = [
  "تجربة صافية 100% بدون أي إعلانات في التطبيق والموقع",
  "قراءات مفتوحة لاستوديوهات الفنجان وملامح الوجه وكف اليد",
  "تصدير بطاقات الستوري الفاخرة عالية الدقة بدون علامة إعلانية",
  "إشعارات يومية مخصصة للساعات الذهبية لبرجك وطالعك",
  "مزامنة فورية لحالة VIP عبر حسابك على Android وiOS والويب",
];

export function VipUpgradeClient() {
  const { user, isAdmin } = useAbragAuth();
  const [isVip, setIsVip] = useState(false);
  const [activeProductId, setActiveProductId] = useState<SubscriptionProductId | null>(null);
  const [plan, setPlan] = useState<VipPlanKey>("yearly");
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
    try {
      const res = await purchaseVipPlan(plan, user?.uid, isAdmin);
      setMsg(res.messageAr);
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
          أبراج VIP بلس · GOOGLE PLAY · APP STORE · APPGALLERY
        </span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", marginTop: "0.4rem" }}>
          تجربة فلكية نقية بدون إعلانات وقراءات بصرية مفتوحة
        </h1>
        <p style={{ fontSize: "0.96rem", color: "var(--ink-secondary)", marginTop: "0.6rem" }}>
          اشترك في باقة {ABRAG_VIP_PLANS.monthly.titleAr} أو {ABRAG_VIP_PLANS.yearly.titleAr} مع إمكانية الإلغاء في أي وقت عبر متجر التطبيقات.
        </p>

        <div className="arch-tabs" style={{ maxWidth: "360px", marginInline: "auto", marginTop: "1.25rem" }}>
          <button
            type="button"
            className={`arch-tab${plan === "yearly" ? " active" : ""}`}
            onClick={() => setPlan("yearly")}
          >
            سنوي ({ABRAG_VIP_PLANS.yearly.badgeAr})
          </button>
          <button
            type="button"
            className={`arch-tab${plan === "monthly" ? " active" : ""}`}
            onClick={() => setPlan("monthly")}
          >
            شهري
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

        <div className="editorial-pane" style={{ background: "var(--gold-soft)" }}>
          <span className="eyebrow">
            <Award size={14} />
            الأكثر اختياراً · {selectedPlan.titleAr}
          </span>
          <h2 className="font-serif" style={{ fontSize: "1.8rem", color: "var(--gold)" }}>
            {selectedPlan.titleAr}
          </h2>
          <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--gold)" }}>
            {displayPrice}{" "}
            <span style={{ fontSize: "0.85rem", color: "var(--ink-secondary)" }}>
              / {selectedPlan.periodAr}
            </span>
          </div>
          <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)", fontFamily: "monospace" }}>
            Product ID: {selectedPlan.productId}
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
                  : `اشترك الآن في ${selectedPlan.titleAr}`}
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
              يتجدد الاشتراك تلقائياً ما لم يتم إلغاؤه قبل 24 ساعة من نهاية الفترة عبر إعدادات المتجر. مراجعة{" "}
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
      </div>
    </div>
  );
}
