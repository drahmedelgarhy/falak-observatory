"use client";

import React, { useMemo } from "react";
import { ZODIAC_SIGNS, buildDailyHoroscope } from "@/data/zodiac";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { getArabicDates, getLunarTelemetry } from "@/lib/astronomy";
import { getPublishingWindow } from "@/lib/abrag-config";
import { MobileAppHome } from "./MobileAppHome";

/**
 * Dynamically loaded ONLY inside the Capacitor native shell (data-native-app="true").
 * Computes fresh Cairo-synced props client-side so zero MobileAppHome data or HTML
 * is serialized into the public web homepage HTML or RSC Flight payload.
 */
export function NativeMobileHomeLoader() {
  const { dailyHoroscopes, lunar, gregorianDate, featuredArticles } = useMemo(() => {
    const now = new Date();
    const dates = getArabicDates(now);
    const pub = getPublishingWindow(now);
    return {
      dailyHoroscopes: ZODIAC_SIGNS.map((s) => buildDailyHoroscope(s.slug, pub.todayIso)),
      lunar: getLunarTelemetry(pub.todayIso),
      gregorianDate: dates.gregorian,
      featuredArticles: EDITORIAL_ARTICLES.slice(0, 4),
    };
  }, []);

  return (
    <div className="mobile-tablet-home-only">
      <MobileAppHome
        dailyHoroscopes={dailyHoroscopes}
        lunar={lunar}
        gregorianDate={gregorianDate}
        featuredArticles={featuredArticles}
      />
    </div>
  );
}
