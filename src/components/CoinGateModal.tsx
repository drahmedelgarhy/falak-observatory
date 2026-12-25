"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Coins, Crown, Film, Loader2, PlayCircle, Unlock, X } from "lucide-react";
import {
  FEATURE_UNLOCK_COST,
  REWARDED_INTERSTITIAL_BONUS,
  REWARDED_VIDEO_BONUS,
  addCoins,
  getCoinBalance,
  isUnlimitedVipUser,
  spendCoins,
} from "@/lib/coins-store";
import {
  isNativeAndroid,
  showNativeRewardedAd,
  showNativeRewardedInterstitialAd,
} from "@/lib/admob-service";
import { triggerHaptic } from "@/lib/native-bridge";
import { trackGaEvent } from "@/lib/analytics";

export type PremiumFeatureKey =
  | "compatibility"
  | "coffee"
  | "face"
  | "palm"
  | "personality"
  | "birthchart";

interface GateRequest {
  featureNameAr: string;
  featureKey?: PremiumFeatureKey;
  mode: "unlock" | "wallet";
  resolve: (unlocked: boolean) => void;
}

let activeRequestHandler: ((req: GateRequest) => void) | null = null;

/** Opens the Coin Wallet modal directly so users can watch Rewarded Video / Interstitial ads anytime. */
export function openCoinWalletModal(): void {
  if (activeRequestHandler) {
    activeRequestHandler({
      featureNameAr: "محفظة عملات أبراج",
      mode: "wallet",
      resolve: () => undefined,
    });
  }
}

/**
 * Gates interactive features on Android for non-VIP users:
 * - VIP ($1.99/mo): instant unlimited access, 0 ads, 0 coins.
 * - Web visitors: non-blocking pass-through so web/SEO stays smooth.
 * - Android Free users: opens clean Coin & Dual-Ad modal (Spend 10 Coins / Watch Rewarded Interstitial / Watch Rewarded Video +15 Coins / Go VIP $1.99).
 */
export function requestCoinOrAdUnlock(
  featureNameAr: string,
  featureKey: PremiumFeatureKey
): Promise<boolean> {
  if (isUnlimitedVipUser()) {
    return Promise.resolve(true);
  }
  if (!isNativeAndroid()) {
    // Allow local ?coins_preview=1 QA testing in desktop headless browser
    const isPreview =
      typeof window !== "undefined" &&
      (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.search.includes("coins_preview=1");
    if (!isPreview) {
      return Promise.resolve(true);
    }
  }
  if (!activeRequestHandler) {
    return Promise.resolve(true);
  }
  return new Promise<boolean>((resolve) => {
    activeRequestHandler?.({
      featureNameAr,
      featureKey,
      mode: "unlock",
      resolve,
    });
  });
}

export function CoinGateModal() {
  const [req, setReq] = useState<GateRequest | null>(null);
  const [balance, setBalance] = useState<number>(5);
  const [vip, setVip] = useState<boolean>(false);
  const [busy, setBusy] = useState<"interstitial" | "video" | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setBalance(getCoinBalance());
      setVip(isUnlimitedVipUser());
    };
    sync();

    activeRequestHandler = (nextReq) => {
      sync();
      setStatusMsg(null);
      setBusy(null);
      setReq(nextReq);
      trackGaEvent(nextReq.mode === "wallet" ? "open_coin_wallet" : "open_coin_gate", {
        feature: nextReq.featureKey || "wallet",
      });
    };

    window.addEventListener("abrag:coins-updated", sync);
    window.addEventListener("abrag:vip-updated", sync);
    window.addEventListener("abrag:profile-updated", sync);
    return () => {
      activeRequestHandler = null;
      window.removeEventListener("abrag:coins-updated", sync);
      window.removeEventListener("abrag:vip-updated", sync);
      window.removeEventListener("abrag:profile-updated", sync);
    };
  }, []);

  if (!req) return null;

  const closeAndResolve = (unlocked: boolean) => {
    const resolver = req.resolve;
    setReq(null);
    setBusy(null);
    setStatusMsg(null);
    resolver(unlocked);
  };

  const handleSpendCoinsUnlock = async () => {
    void triggerHaptic("medium");
    const res = spendCoins(FEATURE_UNLOCK_COST);
    if (!res.ok) {
      setStatusMsg(`تحتاج ${FEATURE_UNLOCK_COST} عملات — شاهد إعلاناً سريعاً بالأسفل لزيادة رصيدك فوراً.`);
      return;
    }
    setBalance(res.balance);
    trackGaEvent("coin_unlock_feature", {
      feature: req.featureKey || "tool",
      cost: FEATURE_UNLOCK_COST,
    });
    closeAndResolve(true);
  };

  const handleWatchRewardedInterstitial = async () => {
    void triggerHaptic("light");
    setBusy("interstitial");
    setStatusMsg(null);
    try {
      const adKey =
        req.featureKey === "compatibility" ||
        req.featureKey === "coffee" ||
        req.featureKey === "face" ||
        req.featureKey === "palm"
          ? req.featureKey
          : "compatibility";
      const ok = await showNativeRewardedInterstitialAd(adKey);
      if (ok || !isNativeAndroid()) {
        const nextBal = addCoins(REWARDED_INTERSTITIAL_BONUS);
        setBalance(nextBal);
        trackGaEvent("watch_rewarded_interstitial", {
          feature: req.featureKey || "wallet",
          coins_earned: REWARDED_INTERSTITIAL_BONUS,
        });
        if (req.mode === "unlock") {
          spendCoins(FEATURE_UNLOCK_COST);
          setBalance(getCoinBalance());
          closeAndResolve(true);
          return;
        }
        setStatusMsg(`تمت إضافة +${REWARDED_INTERSTITIAL_BONUS} عملات إلى محفظتك بنجاح!`);
      } else {
        setStatusMsg("أكمل مشاهدة الإعلان للنهاية لفتح الميزة، أو جرّب زر إعلان الفيديو (+15 عملة) بالأسفل.");
      }
    } finally {
      setBusy(null);
    }
  };

  const handleWatchRewardedVideo = async () => {
    void triggerHaptic("light");
    setBusy("video");
    setStatusMsg(null);
    try {
      const rewarded = await showNativeRewardedAd();
      if (rewarded || !isNativeAndroid()) {
        const nextBal = addCoins(REWARDED_VIDEO_BONUS);
        setBalance(nextBal);
        trackGaEvent("watch_rewarded_video", {
          coins_earned: REWARDED_VIDEO_BONUS,
        });
        setStatusMsg(`رائع! تمت إضافة +${REWARDED_VIDEO_BONUS} عملة إلى رصيدك الآن.`);
      } else {
        setStatusMsg("أكمل مشاهدة الفيديو للنهاية للحصول على +15 عملة فوراً.");
      }
    } finally {
      setBusy(null);
    }
  };

  const canSpend = balance >= FEATURE_UNLOCK_COST;

  return (
    <div
      className="coin-gate-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={req.featureNameAr}
      onClick={() => closeAndResolve(false)}
    >
      <div className="coin-gate-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="coin-gate-head">
          <div className="coin-gate-title-wrap">
            <span className="coin-gate-icon-badge">
              <Coins size={20} />
            </span>
            <div>
              <strong className="coin-gate-title">
                {req.mode === "unlock" ? `فتح ${req.featureNameAr}` : "محفظة عملات أبراج"}
              </strong>
              <span className="coin-gate-sub">
                رصيدك الحالي:{" "}
                <strong style={{ color: "var(--gold)" }}>
                  {vip ? "VIP بلا حدود" : `${balance} عملة`}
                </strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            className="ios-reader-icon-btn"
            onClick={() => closeAndResolve(false)}
            aria-label="إغلاق"
          >
            <X size={16} />
          </button>
        </div>

        {statusMsg && (
          <div className="coin-gate-status" role="status">
            {statusMsg}
          </div>
        )}

        <div className="coin-gate-actions">
          {req.mode === "unlock" && canSpend && (
            <button
              type="button"
              className="coin-gate-btn is-primary"
              disabled={busy !== null}
              onClick={() => void handleSpendCoinsUnlock()}
            >
              <Unlock size={17} />
              <span>فتح فوراً بـ {FEATURE_UNLOCK_COST} عملات (المتبقي {balance - FEATURE_UNLOCK_COST})</span>
            </button>
          )}

          {/* Rewarded Interstitial: Fast unlock + 10 Coins */}
          <button
            type="button"
            className={`coin-gate-btn ${req.mode === "unlock" && !canSpend ? "is-primary" : "is-secondary"}`}
            disabled={busy !== null}
            onClick={() => void handleWatchRewardedInterstitial()}
          >
            {busy === "interstitial" ? (
              <Loader2 size={17} className="spin" />
            ) : (
              <PlayCircle size={17} />
            )}
            <span>
              {req.mode === "unlock"
                ? "شاهد إعلان بيني بمكافأة وافتح فوراً"
                : `شاهد إعلان بيني بمكافأة (+${REWARDED_INTERSTITIAL_BONUS} عملات)`}
            </span>
          </button>

          {/* Rewarded Video: Earn +15 Coins */}
          <button
            type="button"
            className="coin-gate-btn is-gold"
            disabled={busy !== null}
            onClick={() => void handleWatchRewardedVideo()}
          >
            {busy === "video" ? <Loader2 size={17} className="spin" /> : <Film size={17} />}
            <span>شاهد إعلان فيديو بمكافأة (+{REWARDED_VIDEO_BONUS} عملة لمحفظتك)</span>
          </button>

          {/* Unlimited Ad-Free VIP ($1.99/mo + Tax) */}
          <Link
            href="/vip"
            className="coin-gate-vip-card"
            onClick={() => closeAndResolve(false)}
          >
            <div className="coin-gate-vip-top">
              <span className="coin-gate-vip-pill">
                <Crown size={14} />
                <span>أبراج VIP بلا حدود</span>
              </span>
              <strong className="coin-gate-vip-price" dir="ltr">
                $1.99 / شهر
              </strong>
            </div>
            <p className="coin-gate-vip-desc">
              افتح جميع الاستوديوهات والتحليلات والخريطة الفلكية بلا حدود وبصفر إعلانات (+ الضريبة المطبقة عبر Google Play).
            </p>
          </Link>
        </div>

      </div>
    </div>
  );
}
