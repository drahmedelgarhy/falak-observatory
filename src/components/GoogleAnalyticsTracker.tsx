"use client";

import React, { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  isNativeAndroidAnalytics,
  setGaUserProperties,
  trackGaEvent,
  trackGaPageView,
} from "@/lib/analytics";
import { loadUserProfile } from "@/lib/user-store";
import { isUnlimitedVipUser } from "@/lib/coins-store";

function trackStructuredContentView(pathname: string) {
  const clean = pathname.replace(/\/+$/, "") || "/";

  if (clean === "/birth-chart") {
    trackGaEvent("view_birth_chart", { section: "natal_360" });
    return;
  }
  if (clean === "/sleep") {
    trackGaEvent("view_sleep_sounds", { section: "sleep_mixer" });
    return;
  }
  if (clean === "/more") {
    trackGaEvent("view_more_hub", { section: "encyclopedia_tests" });
    return;
  }
  if (clean === "/coffee-reading") {
    trackGaEvent("view_studio", { studio: "coffee" });
    return;
  }
  if (clean === "/face-reading") {
    trackGaEvent("view_studio", { studio: "face" });
    return;
  }
  if (clean === "/palm-reading") {
    trackGaEvent("view_studio", { studio: "palm" });
    return;
  }
  if (clean === "/vip") {
    trackGaEvent("view_vip_page", { plan_price_usd: 1.99 });
    return;
  }

  const horoscopeMatch = /^\/horoscope\/([^/]+)$/.exec(clean);
  if (horoscopeMatch) {
    trackGaEvent("view_horoscope_sign", { sign: decodeURIComponent(horoscopeMatch[1]) });
    return;
  }

  const dailyMatch = /^\/daily-horoscopes\/([^/]+)$/.exec(clean);
  if (dailyMatch) {
    trackGaEvent("view_daily_horoscope", { sign: decodeURIComponent(dailyMatch[1]) });
    return;
  }

  const articleMatch = /^\/articles\/([^/]+)$/.exec(clean);
  if (articleMatch) {
    trackGaEvent("view_article", { article_slug: decodeURIComponent(articleMatch[1]) });
    return;
  }

  const compatMatch = /^\/compatibility\/([^/]+)$/.exec(clean);
  if (compatMatch) {
    trackGaEvent("view_compatibility", { pair: decodeURIComponent(compatMatch[1]) });
    return;
  }

  const dreamMatch = /^\/dreams\/([^/]+)$/.exec(clean);
  if (dreamMatch) {
    trackGaEvent("view_dream_symbol", { dream_slug: decodeURIComponent(dreamMatch[1]) });
    return;
  }

  const birthdayMatch = /^\/birthdays\/([^/]+)$/.exec(clean);
  if (birthdayMatch) {
    trackGaEvent("view_birthday", { mmdd: decodeURIComponent(birthdayMatch[1]) });
  }
}

function GoogleAnalyticsTrackerInner() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const didInitialLoadRef = useRef(false);

  const searchString = searchParams?.toString() || "";
  const fullPath = searchString ? `${pathname}?${searchString}` : pathname;

  useEffect(() => {
    const syncUserProps = () => {
      try {
        const profile = loadUserProfile();
        const theme = document.documentElement.getAttribute("data-theme") || "light";
        setGaUserProperties({
          zodiac_sign: profile.sunSignSlug || "unset",
          vip_status: isUnlimitedVipUser() ? "vip" : "free",
          app_theme: theme,
          app_platform: isNativeAndroidAnalytics() ? "android_app" : "web",
        });
      } catch {
        // ignore storage errors
      }
    };

    syncUserProps();
    window.addEventListener("abrag:profile-updated", syncUserProps);
    window.addEventListener("abrag:vip-updated", syncUserProps);
    return () => {
      window.removeEventListener("abrag:profile-updated", syncUserProps);
      window.removeEventListener("abrag:vip-updated", syncUserProps);
    };
  }, []);

  useEffect(() => {
    if (!didInitialLoadRef.current) {
      didInitialLoadRef.current = true;
      // On Web, initial page_view is emitted by head gtag('config'); on Native Android, emit initial screen_view immediately!
      if (isNativeAndroidAnalytics()) {
        trackGaPageView(fullPath, document.title);
      }
      trackStructuredContentView(pathname);
      return;
    }

    trackGaPageView(fullPath, document.title);
    trackStructuredContentView(pathname);
  }, [pathname, fullPath]);

  return null;
}

export function GoogleAnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <GoogleAnalyticsTrackerInner />
    </Suspense>
  );
}
