"use client";

import { Capacitor, registerPlugin } from "@capacitor/core";
import { buildDailyHoroscope, getSignBySlug, ZODIAC_SIGNS } from "@/data/zodiac";
import { getArabicDates, getLunarTelemetry } from "@/lib/astronomy";
import { getPublishingWindow } from "@/lib/abrag-config";

export interface AndroidWidgetPayload {
  signSlug: string;
  signName: string;
  dateLabel: string;
  headline: string;
  advice: string;
  careerScore: number;
  loveScore: number;
  healthScore: number;
  goldenHour: string;
  moonPhase: string;
  moonPct: number;
  luckyColor: string;
  luckyNumber: number;
}

interface AbragWidgetNativePlugin {
  syncWidgetData(payload: AndroidWidgetPayload): Promise<{ updated: boolean }>;
}

const AbragWidget = registerPlugin<AbragWidgetNativePlugin>("AbragWidget");

const GOLDEN_HOURS_BY_ELEMENT: Record<string, string> = {
  ناري: "10:15 ص",
  ترابي: "02:30 م",
  هوائي: "11:45 ص",
  مائي: "07:15 م",
};

export function getGoldenHourForElement(element: string): string {
  return GOLDEN_HOURS_BY_ELEMENT[element] || "10:15 ص";
}

/**
 * Syncs today's pinned-sign horoscope & lunar metrics into native Android SharedPreferences
 * and triggers an immediate refresh of both 4x2 and 2x2 Home Screen AppWidgets.
 */
export async function syncAndroidHomeWidgets(signSlug?: string): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return;
    const resolvedSlug =
      signSlug || localStorage.getItem("falak_pinned_sign") || "leo";
    const sign = getSignBySlug(resolvedSlug) || ZODIAC_SIGNS[4];
    const win = getPublishingWindow(new Date());
    const daily = buildDailyHoroscope(sign.slug, win.activeHeadlineDateIso);
    const lunar = getLunarTelemetry(win.todayIso);
    const arabicDates = getArabicDates(win.activeHeadlineDateIso);

    // Compact day + month label (e.g. "24 ديسمبر")
    const shortDate = arabicDates.gregorian
      .replace(/^[^،]+،\s*/u, "")
      .replace(/\s+\d{4}$/u, "")
      .trim();

    await AbragWidget.syncWidgetData({
      signSlug: sign.slug,
      signName: sign.fullNameAr,
      dateLabel: shortDate || arabicDates.gregorian,
      headline: daily.headline,
      advice: daily.advice || daily.generalText.slice(0, 110),
      careerScore: daily.scoreCareer,
      loveScore: daily.scoreLove,
      healthScore: daily.scoreHealth,
      goldenHour: getGoldenHourForElement(sign.element),
      moonPhase: lunar.phaseNameAr,
      moonPct: lunar.illuminationPct,
      luckyColor: daily.luckyColor || sign.colorAr,
      luckyNumber: daily.luckyNumber || 7,
    });
  } catch {
    // non-fatal on web or unsupported builds
  }
}
