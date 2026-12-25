"use client";

import { Capacitor, registerPlugin } from "@capacitor/core";
import { GA4_MEASUREMENT_ID } from "./abrag-config";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

interface AbragAnalyticsNativePlugin {
  logScreenView(options: {
    screenName: string;
    screenClass?: string;
    pagePath?: string;
  }): Promise<{ ok: boolean }>;
  logEvent(options: {
    name: string;
    params?: Record<string, string | number | boolean>;
  }): Promise<{ ok: boolean }>;
  setUserProperty(options: { name: string; value: string | null }): Promise<{ ok: boolean }>;
  setUserId(options: { userId: string | null }): Promise<{ ok: boolean }>;
}

const AbragAnalyticsNative = registerPlugin<AbragAnalyticsNativePlugin>("AbragAnalytics");

const SIGN_NAME_MAP: Record<string, string> = {
  aries: "الحمل",
  taurus: "الثور",
  gemini: "الجوزاء",
  cancer: "السرطان",
  leo: "الأسد",
  virgo: "العذراء",
  libra: "الميزان",
  scorpio: "العقرب",
  sagittarius: "القوس",
  capricorn: "الجدي",
  aquarius: "الدلو",
  pisces: "الحوت",
};

export function isNativeAndroidAnalytics(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
  } catch {
    return false;
  }
}

export function getReadableScreenName(pathname: string, fallbackTitle?: string): string {
  const clean = (pathname || "/").split("?")[0].replace(/\/+$/, "") || "/";
  if (clean === "/") return "الرئيسية · أبراج";
  if (clean === "/birth-chart") return "الخريطة الفلكية 360°";
  if (clean === "/more") return "المزيد واختبارات الشخصية";
  if (clean === "/sleep") return "أصوات النوم العميق";
  if (clean === "/wellness") return "التنفس والتركيز والمفكرة";
  if (clean === "/compatibility") return "توافق الأبراج";
  if (clean === "/daily-horoscopes") return "حظك اليوم · جميع الأبراج";
  if (clean === "/coffee-reading") return "استوديو قراءة الفنجان";
  if (clean === "/face-reading") return "استوديو ملامح الوجه";
  if (clean === "/palm-reading") return "استوديو كف اليد";
  if (clean === "/dreams") return "موسوعة تفسير الأحلام";
  if (clean === "/vip") return "باقة أبراج VIP";
  if (clean === "/community") return "مجتمع أبراج";
  if (clean === "/profile") return "ملفي الشخصي";
  if (clean === "/articles") return "مجلة أبراج";
  if (clean === "/astrologers") return "علماء الأبراج";
  if (clean === "/tools") return "الأدوات الفلكية";

  const horoMatch = /^\/horoscope\/([^/]+)$/.exec(clean);
  if (horoMatch) {
    const slug = decodeURIComponent(horoMatch[1]);
    return `برج ${SIGN_NAME_MAP[slug] || slug}`;
  }

  const dailyMatch = /^\/daily-horoscopes\/([^/]+)$/.exec(clean);
  if (dailyMatch) {
    const slug = decodeURIComponent(dailyMatch[1]);
    return `حظك اليوم · برج ${SIGN_NAME_MAP[slug] || slug}`;
  }

  if (clean.startsWith("/compatibility/")) {
    return `توافق · ${decodeURIComponent(clean.replace("/compatibility/", ""))}`;
  }
  if (clean.startsWith("/dreams/")) return "تفسير حلم";
  if (clean.startsWith("/articles/")) return "مقالة أبراج";
  if (clean.startsWith("/birthdays/")) {
    return `مواليد ${decodeURIComponent(clean.replace("/birthdays/", ""))}`;
  }

  return fallbackTitle || clean;
}

export function trackGaEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;

  if (isNativeAndroidAnalytics()) {
    void AbragAnalyticsNative.logEvent({
      name: eventName,
      params: params || {},
    }).catch(() => undefined);
    return;
  }

  if (!GA4_MEASUREMENT_ID || typeof window.gtag !== "function") return;
  window.gtag("event", eventName, {
    ...params,
    send_to: GA4_MEASUREMENT_ID,
  });
}

export function trackGaPageView(pagePath: string, pageTitle?: string): void {
  if (typeof window === "undefined") return;

  if (isNativeAndroidAnalytics()) {
    const screenName = getReadableScreenName(pagePath, pageTitle);
    const cleanRoute = (pagePath || "/").split("?")[0] || "/";
    void AbragAnalyticsNative.logScreenView({
      screenName,
      screenClass: `Abrag:${cleanRoute}`,
      pagePath: pagePath || "/",
    }).catch(() => undefined);
    return;
  }

  if (!GA4_MEASUREMENT_ID || typeof window.gtag !== "function") return;
  window.gtag("event", "page_view", {
    page_path: pagePath,
    page_location: window.location.href,
    page_title: pageTitle || document.title,
    send_to: GA4_MEASUREMENT_ID,
  });
}

export function setGaUserProperties(props: Record<string, string | null | undefined>): void {
  if (typeof window === "undefined") return;

  if (isNativeAndroidAnalytics()) {
    for (const [name, value] of Object.entries(props)) {
      if (value === undefined) continue;
      void AbragAnalyticsNative.setUserProperty({ name, value }).catch(() => undefined);
    }
    return;
  }

  if (!GA4_MEASUREMENT_ID || typeof window.gtag !== "function") return;
  window.gtag("set", "user_properties", props);
}
