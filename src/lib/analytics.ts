import { GA4_MEASUREMENT_ID } from "./abrag-config";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackGaEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined" || !GA4_MEASUREMENT_ID) return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", eventName, {
    ...params,
    send_to: GA4_MEASUREMENT_ID,
  });
}

export function trackGaPageView(pagePath: string, pageTitle?: string): void {
  if (typeof window === "undefined" || !GA4_MEASUREMENT_ID) return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", "page_view", {
    page_path: pagePath,
    page_location: window.location.href,
    page_title: pageTitle || document.title,
    send_to: GA4_MEASUREMENT_ID,
  });
}
