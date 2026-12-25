"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { WifiOff } from "lucide-react";
import { initNativeShell, isNativeApp } from "@/lib/native-bridge";
import {
  destroyActiveNativeAdFeed,
  initAbragAdMob,
  onRouteTransitionForAds,
} from "@/lib/admob-service";
import { syncAndroidHomeWidgets } from "@/lib/widget-bridge";
import { recordDailyVisit } from "@/lib/user-store";
import { OnboardingModal } from "./OnboardingModal";
import { ZodiacWelcomePicker } from "./ZodiacWelcomePicker";
import { CoinGateModal } from "./CoinGateModal";
import { PwaInstallPrompt } from "./PwaInstallPrompt";
import { GoogleAnalyticsTracker } from "./GoogleAnalyticsTracker";
import { ForceUpdateAndNotificationsController } from "./ForceUpdateModal";

export function NativeAppRuntime() {
  const pathname = usePathname() || "/";
  const prevPathRef = useRef<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const profile = recordDailyVisit();
    if (isNativeApp()) {
      document.documentElement.setAttribute("data-native-app", "true");
    }
    void initAbragAdMob();
    void syncAndroidHomeWidgets(profile.sunSignSlug);
    const cleanup = initNativeShell((online) => {
      setIsOffline(!online);
    });
    return cleanup;
  }, []);

  // Trigger preloaded Interstitial on route transitions + reset route NativeAdFeed cleanly
  useEffect(() => {
    if (prevPathRef.current !== null && prevPathRef.current !== pathname) {
      void destroyActiveNativeAdFeed();
      void onRouteTransitionForAds(pathname);
    }
    prevPathRef.current = pathname;
  }, [pathname]);

  return (
    <>
      {isOffline && (
        <div
          role="status"
          style={{
            background: "var(--gold-soft)",
            borderBottom: "1px solid var(--gold)",
            color: "var(--gold)",
            fontSize: "0.78rem",
            padding: "0.45rem 1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
          }}
        >
          <WifiOff size={14} />
          <span>وضع عدم الاتصال مفعّل — جميع صفحات الأبراج وحظك اليوم وموسوعة الأحلام ودفترك الشخصي تعمل بسلاسة دون إنترنت.</span>
        </div>
      )}
      <OnboardingModal />
      <ZodiacWelcomePicker />
      <CoinGateModal />
      <PwaInstallPrompt />
      <GoogleAnalyticsTracker />
      <ForceUpdateAndNotificationsController />
    </>
  );
}
