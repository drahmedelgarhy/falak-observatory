"use client";

import React, { useEffect, useState } from "react";
import { Check, Crown, ShieldCheck, Sparkles } from "lucide-react";
import { loadUserProfile, saveUserProfile } from "@/lib/user-store";
import { triggerHaptic } from "@/lib/native-bridge";

const FREE_FEATURES = [
  "توقعات الأبراج اليومية الـ 12 وخريطة السماء اللحظية 360°",
  "البحث الكامل في موسوعة تفسير الأحلام ورموز الفنجان",
  "حاسبة توافق الأبراج الـ 144 والبرج الطالع والبرج الصيني",
  "بطاقة «رسالة اليوم» ثلاثية الأبعاد ودفتر الأحلام بدون إنترنت",
  "تظهر إعلانات خفيفة غير مزعجة (AdMob / Huawei Ads)",
];

const VIP_FEATURES = [
  "تجربة صافية 100% بدون أي إعلانات في الموقع والتطبيق",
  "قراءات غير محدودة لاستوديو الفنجان عبر الرؤية الحاسوبية (Vision AI)",
  "مفسّر الأحلام المتقدم بالذكاء الاصطناعي مع مقارنة ابن سيرين والنابلسي",
  "تصدير بطاقات الستوري الفاخرة عالية الدقة بدون علامة إعلانية",
  "إشعارات ذكية مخصصة للساعات الذهبية اليومية لبرجك وطالعك",
];

export function VipUpgradeClient() {
  const [isVip, setIsVip] = useState(false);
  const [plan, setPlan] = useState<"monthly" | "yearly">("yearly");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setIsVip(loadUserProfile().isVip);
  }, []);

  const handleToggleVip = async () => {
    await triggerHaptic("medium");
    const next = !isVip;
    saveUserProfile({ isVip: next });
    setIsVip(next);
    setMsg(
      next
        ? "تم تفعيل وضع المعاينة لباقة «أبراج VIP بلس» بنجاح — اختفت جميع مساحات الإعلانات فوراً!"
        : "تم الرجوع للباقة المجانية."
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <header style={{ textAlign: "center", maxWidth: "740px", marginInline: "auto", paddingBlock: "1rem" }}>
        <span className="eyebrow">
          <Crown size={14} />
          أبراج VIP بلس · GOOGLE PLAY BILLING & HUAWEI IAP
        </span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", marginTop: "0.4rem" }}>
          تجربة فلكية نقية بدون إعلانات وقراءات ذكية غير محدودة
        </h1>
        <p style={{ fontSize: "0.96rem", color: "var(--ink-secondary)", marginTop: "0.6rem" }}>
          اختر الباقة المناسبة لك مع إمكانية الإلغاء في أي لحظة عبر متجر Google Play أو Huawei AppGallery.
        </p>

        <div className="arch-tabs" style={{ maxWidth: "320px", marginInline: "auto", marginTop: "1.25rem" }}>
          <button
            type="button"
            className={`arch-tab${plan === "yearly" ? " active" : ""}`}
            onClick={() => setPlan("yearly")}
          >
            سنوي (وفّر 45%)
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
          }}
        >
          {msg}
        </div>
      )}

      <div className="editorial-split-2" style={{ borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
        <div className="editorial-pane">
          <span className="eyebrow">الباقة الأساسية</span>
          <h2 className="font-serif" style={{ fontSize: "1.8rem" }}>مجانية بالكامل</h2>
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
            <Sparkles size={13} />
            الأكثر اختياراً · VIP PLUS
          </span>
          <h2 className="font-serif" style={{ fontSize: "1.8rem", color: "var(--gold)" }}>
            أبراج VIP بلس
          </h2>
          <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--gold)" }}>
            {plan === "yearly" ? "29.99$" : "4.99$"}{" "}
            <span style={{ fontSize: "0.85rem", color: "var(--ink-secondary)" }}>
              / {plan === "yearly" ? "سنوياً" : "شهرياً"}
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

          <button type="button" className="btn-primary" style={{ marginTop: "1rem" }} onClick={handleToggleVip}>
            <Crown size={16} />
            <span>{isVip ? "إلغاء معاينة VIP (مفعّلة الآن ✓)" : "تفعيل تجربة VIP بلس الآن"}</span>
          </button>

          <p style={{ fontSize: "0.75rem", color: "var(--ink-muted)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <ShieldCheck size={14} />
            جاهز للربط المباشر مع Google Play Billing v7 و Huawei IAP Kit عند الرفع للمتجر.
          </p>
        </div>
      </div>
    </div>
  );
}
