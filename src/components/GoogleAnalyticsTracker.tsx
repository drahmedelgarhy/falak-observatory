"use client";

import React, { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackGaEvent, trackGaPageView } from "@/lib/analytics";

function trackStructuredContentView(pathname: string) {
  const clean = pathname.replace(/\/+$/, "") || "/";

  const horoscopeMatch = /^\/horoscope\/([^/]+)$/.exec(clean);
  if (horoscopeMatch) {
    trackGaEvent("view_horoscope_sign", { sign: decodeURIComponent(horoscopeMatch[1]) });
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
    if (!didInitialLoadRef.current) {
      // Initial page_view is already emitted by head gtag('config', GA4_MEASUREMENT_ID)
      didInitialLoadRef.current = true;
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
