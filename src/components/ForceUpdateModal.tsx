"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { App as CapacitorApp } from "@capacitor/app";
import { Download, ShieldAlert } from "lucide-react";
import { assetPath } from "@/lib/asset-path";
import { ARTICLE_IMAGE_LIBRARY } from "@/lib/abrag-config";
import { trackGaEvent } from "@/lib/analytics";
import {
  type ForceUpdateCheckResult,
  attachPeriodicNotificationTapHandler,
  checkForceUpdateStatus,
  fetchMobileControlConfig,
  syncPeriodicNotifications,
} from "@/lib/mobile-control";
import { isNativeApp, triggerHaptic } from "@/lib/native-bridge";

/**
 * Orchestrates live Firestore Mobile Control inside the app:
 * 1. Syncs periodic notifications (every 30 min by default, controlled live from `/admin`).
 * 2. Deep-links users straight to the tapped notification's screen + logs GA4 `notification_open`.
 * 3. Displays a non-dismissible Force Update screen when `installedVersionCode < minRequiredVersionCode`.
 */
export function ForceUpdateAndNotificationsController() {
  const router = useRouter();
  const [updateState, setUpdateState] = useState<ForceUpdateCheckResult | null>(null);

  useEffect(() => {
    let active = true;

    attachPeriodicNotificationTapHandler((route) => {
      router.push(route);
    });

    const syncAll = async (allowPrompt: boolean) => {
      const cfg = await fetchMobileControlConfig();
      if (!active) return;

      const check = await checkForceUpdateStatus(cfg);
      if (!active) return;
      setUpdateState(check);

      if (check.mustUpdate) {
        trackGaEvent("force_update_shown", {
          installed_vc: check.installedVersionCode,
          required_vc: cfg.minRequiredVersionCode,
        });
      }

      await syncPeriodicNotifications(cfg, allowPrompt);
    };

    // Delay permission prompt slightly so Welcome screen renders cleanly first
    const timer = window.setTimeout(() => {
      void syncAll(true);
    }, 2200);

    let stateHandle: { remove: () => Promise<void> } | null = null;
    if (isNativeApp()) {
      void CapacitorApp.addListener("appStateChange", ({ isActive }) => {
        if (isActive) {
          void syncAll(false);
        }
      })
        .then((h) => {
          stateHandle = h;
        })
        .catch(() => undefined);
    }

    return () => {
      active = false;
      window.clearTimeout(timer);
      if (stateHandle) {
        void stateHandle.remove().catch(() => undefined);
      }
    };
  }, [router]);

  // Block Android hardware back button while Force Update gate is active
  useEffect(() => {
    if (!updateState?.mustUpdate || !isNativeApp()) return;
    let backHandle: { remove: () => Promise<void> } | null = null;
    void CapacitorApp.addListener("backButton", () => {
      // Intentionally swallow back button so Force Update cannot be bypassed
    })
      .then((h) => {
        backHandle = h;
      })
      .catch(() => undefined);

    return () => {
      if (backHandle) void backHandle.remove().catch(() => undefined);
    };
  }, [updateState?.mustUpdate]);

  if (!updateState?.mustUpdate) return null;

  const { config, installedVersionCode } = updateState;

  const handleOpenStore = () => {
    void triggerHaptic("medium");
    trackGaEvent("force_update_click", {
      installed_vc: installedVersionCode,
      required_vc: config.minRequiredVersionCode,
    });
    window.open(config.updateUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="force-update-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="force-update-heading"
    >
      <div className="force-update-card">
        <div className="force-update-icon-ring">
          <img
            src={assetPath(ARTICLE_IMAGE_LIBRARY.appIcon)}
            alt="تطبيق أبراج"
            width={68}
            height={68}
            className="force-update-app-icon"
          />
        </div>

        <span className="force-update-badge">
          <ShieldAlert size={14} />
          <span>الإصدار الجديد {config.latestVersionName} متاح الآن</span>
        </span>

        <h2 id="force-update-heading" className="force-update-title">
          {config.updateTitleAr}
        </h2>

        <p className="force-update-copy">{config.updateMessageAr}</p>

        <div className="force-update-meta">
          <span>نسختك الحالية: #{installedVersionCode}</span>
          <span>·</span>
          <span>المطلوب: #{config.minRequiredVersionCode}+</span>
        </div>

        <button
          type="button"
          className="force-update-cta"
          onClick={handleOpenStore}
        >
          <Download size={18} />
          <span>تحديث التطبيق الآن من Google Play</span>
        </button>
      </div>
    </div>
  );
}
