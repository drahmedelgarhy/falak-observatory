"use client";

import React, { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { initNativeShell } from "@/lib/native-bridge";
import { initAbragAdMob } from "@/lib/admob-service";
import { recordDailyVisit } from "@/lib/user-store";
import { OnboardingModal } from "./OnboardingModal";
import { PwaInstallPrompt } from "./PwaInstallPrompt";
import { GoogleAnalyticsTracker } from "./GoogleAnalyticsTracker";

export function NativeAppRuntime() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    recordDailyVisit();
    void initAbragAdMob();
    const cleanup = initNativeShell((online) => {
      setIsOffline(!online);
    });
    return cleanup;
  }, []);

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
      <PwaInstallPrompt />
      <GoogleAnalyticsTracker />
    </>
  );
}
