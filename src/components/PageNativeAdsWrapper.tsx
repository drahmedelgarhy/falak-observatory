"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { NativeAdSlot } from "./NativeAdSlot";

/**
 * Guarantees 3 real AdMob Native Ad placements (Start · Middle · Before End) on EVERY page in Android
 * (`@capacitor-community/admob` MAX_NATIVE_ADS = 3 per route), with 0 ads for VIP ($1.99/mo) subscribers.
 */
export function PageNativeAdsWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/" || pathname === "";
  const isExcluded =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/vip");

  // Pages with their own sticky top bar render Native Ad #1 right below that bar
  const hasInternalTopAd =
    pathname.startsWith("/more") ||
    pathname.startsWith("/birth-chart") ||
    pathname.startsWith("/sleep") ||
    pathname.startsWith("/wellness") ||
    /^\/horoscope\/[^/]+/.test(pathname) ||
    /^\/daily-horoscopes\/[^/]+/.test(pathname) ||
    /^\/articles\/[^/]+/.test(pathname);

  // Pages that explicitly render Native Ad #2 ("page-mid") inside their own content flow
  const hasInternalMidAd =
    pathname.startsWith("/more") ||
    pathname.startsWith("/birth-chart") ||
    pathname.startsWith("/sleep") ||
    pathname.startsWith("/wellness") ||
    pathname.startsWith("/compatibility") ||
    pathname.startsWith("/coffee-reading") ||
    pathname.startsWith("/face-reading") ||
    pathname.startsWith("/palm-reading") ||
    /^\/horoscope\/[^/]+/.test(pathname) ||
    /^\/daily-horoscopes\/[^/]+/.test(pathname) ||
    /^\/articles\/[^/]+/.test(pathname);

  return (
    <>
      {!isHome && !isExcluded && !hasInternalTopAd && (
        <div className="container native-ad-page-band">
          <NativeAdSlot slotKey="page-top" size="small" />
        </div>
      )}
      {children}
      {!isHome && !isExcluded && !hasInternalMidAd && (
        <div className="container native-ad-page-band">
          <NativeAdSlot slotKey="page-mid" size="small" />
        </div>
      )}
      {!isHome && !isExcluded && (
        <div className="container native-ad-page-band">
          <NativeAdSlot slotKey="page-bottom" size="small" />
        </div>
      )}
    </>
  );
}
