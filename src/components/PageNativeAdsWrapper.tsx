"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { NativeAdSlot } from "./NativeAdSlot";

/**
 * Guarantees at least 2 real AdMob Native Ad placements on EVERY non-home page inside Android
 * (Home renders its own 2 well-placed NativeAdSlots inside MobileAppHome so the Hero stays above the fold).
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
    pathname.startsWith("/sleep") ||
    pathname.startsWith("/wellness") ||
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
      {!isHome && !isExcluded && (
        <div className="container native-ad-page-band">
          <NativeAdSlot slotKey="page-bottom" size="small" />
        </div>
      )}
    </>
  );
}
