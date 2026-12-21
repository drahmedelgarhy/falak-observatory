"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Crown, PlayCircle } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { ADSENSE_CLIENT_ID } from "@/lib/abrag-config";
import { loadUserProfile, saveUserProfile } from "@/lib/user-store";
import { triggerHaptic } from "@/lib/native-bridge";
import { showNativeRewardedAd } from "@/lib/admob-service";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdBannerSlotProps {
  variant?: "banner" | "rewarded";
  slotId?: string;
  /** Numeric Google AdSense unit ID (8–12 digits). Banner renders nothing unless set. */
  adSlot?: string;
  onRewardUnlocked?: () => void;
}

/**
 * VIP-Aware Monetization Slot for Google AdSense (Web), Google AdMob (Play Store), and Huawei Ads Kit.
 * Renders zero placeholder chrome on Web when `adSlot` is omitted and hides all ads for Abrag VIP members.
 */
export function AdBannerSlot({
  variant = "banner",
  slotId = "abrag-main",
  adSlot,
  onRewardUnlocked,
}: AdBannerSlotProps) {
  const [isVip, setIsVip] = useState(false);
  const [rewardState, setRewardState] = useState<"idle" | "watching" | "unlocked">("idle");
  const pushedRef = useRef(false);
  const hasValidAdSlot = Boolean(adSlot && /^\d{8,12}$/.test(adSlot));

  useEffect(() => {
    const sync = () => setIsVip(loadUserProfile().isVip);
    sync();
    window.addEventListener("abrag:profile-updated", sync);
    return () => window.removeEventListener("abrag:profile-updated", sync);
  }, []);

  useEffect(() => {
    if (variant !== "banner" || isVip || !hasValidAdSlot || pushedRef.current) return;
    try {
      pushedRef.current = true;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not yet ready or blocked
    }
  }, [variant, isVip, hasValidAdSlot]);

  if (isVip) return null;

  const handleRewardClick = async () => {
    await triggerHaptic("medium");
    setRewardState("watching");

    if (Capacitor.isNativePlatform()) {
      const earned = await showNativeRewardedAd();
      if (earned) {
        const p = loadUserProfile();
        saveUserProfile({ bonusReadingsUnlocked: (p.bonusReadingsUnlocked || 0) + 1 });
        setRewardState("unlocked");
        onRewardUnlocked?.();
      } else {
        setRewardState("idle");
      }
      return;
    }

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

  if (!hasValidAdSlot) return null;

  return (
    <div className="container" data-ad-slot={slotId} style={{ paddingBlock: "1rem" }}>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={adSlot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
