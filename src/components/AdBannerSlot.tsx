"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Crown, PlayCircle } from "lucide-react";
import { loadUserProfile, saveUserProfile } from "@/lib/user-store";
import { triggerHaptic } from "@/lib/native-bridge";

interface AdBannerSlotProps {
  variant?: "banner" | "rewarded";
  slotId?: string;
  onRewardUnlocked?: () => void;
}

/**
 * VIP-Aware Monetization Slot ready for Google AdMob (Play Store), Huawei Ads Kit (AppGallery), and AdSense (Web).
 * Automatically hides all ads when the user has Abrag VIP enabled.
 */
export function AdBannerSlot({ variant = "banner", slotId = "abrag-main", onRewardUnlocked }: AdBannerSlotProps) {
  const [isVip, setIsVip] = useState(false);
  const [rewardState, setRewardState] = useState<"idle" | "watching" | "unlocked">("idle");

  useEffect(() => {
    const sync = () => setIsVip(loadUserProfile().isVip);
    sync();
    window.addEventListener("abrag:profile-updated", sync);
    return () => window.removeEventListener("abrag:profile-updated", sync);
  }, []);

  if (isVip) return null;

  const handleRewardClick = async () => {
    await triggerHaptic("medium");
    setRewardState("watching");
    // Production hook: invoke AdMob.showRewardVideoAd() or HuaweiAds.showRewardedAd()
    setTimeout(() => {
      const p = loadUserProfile();
      saveUserProfile({ bonusReadingsUnlocked: (p.bonusReadingsUnlocked || 0) + 1 });
      setRewardState("unlocked");
      onRewardUnlocked?.();
    }, 1400);
  };

  if (variant === "rewarded") {
    return (
      <div
        data-ad-slot={slotId}
        style={{
          border: "1px solid var(--hairline-strong)",
          background: "var(--bg-canvas)",
          padding: "1rem 1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <span className="eyebrow">إعلان مكافأة اختياري · REWARDED AD / VIP</span>
          <div style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", marginTop: "0.2rem" }}>
            {rewardState === "unlocked"
              ? "تم فتح قراءة متقدمة مجانية بنجاح! استمتع بتحليل أعمق."
              : "افتح قراءة متقدمة إضافية مجاناً عبر إعلان قصير (AdMob / Huawei Ads) أو انتقل لباقة VIP بدون إعلانات."}
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={handleRewardClick}
            disabled={rewardState === "watching"}
          >
            <PlayCircle size={14} />
            <span>
              {rewardState === "watching"
                ? "جارٍ عرض المكافأة..."
                : rewardState === "unlocked"
                  ? "تم الفتح ✓"
                  : "افتح قراءة مجانية"}
            </span>
          </button>
          <Link href="/vip" className="btn-primary btn-sm">
            <Crown size={14} />
            <span>باقة VIP</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      data-ad-slot={slotId}
      style={{
        border: "1px dashed var(--hairline)",
        background: "var(--bg-surface)",
        padding: "0.85rem 1.25rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        flexWrap: "wrap",
        fontSize: "0.8rem",
        color: "var(--ink-muted)",
      }}
    >
      <span>مساحة إعلانية ذكية غير مزعجة (AdMob · Huawei Ads Kit · AdSense — معرّف الوحدة: {slotId})</span>
      <Link href="/vip" style={{ color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.35rem", fontWeight: 600 }}>
        <Crown size={13} />
        <span>إزالة الإعلانات مع أبراج VIP</span>
      </Link>
    </div>
  );
}
