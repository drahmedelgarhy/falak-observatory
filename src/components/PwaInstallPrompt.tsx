"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X } from "lucide-react";
import { assetPath } from "@/lib/asset-path";
import {
  APPLE_APP_STORE_MADAR_URL,
  GOOGLE_PLAY_APP_URL,
  MADAR_IOS_APP_ICON,
} from "@/lib/abrag-config";
import { trackGaEvent } from "@/lib/analytics";

const DISMISS_STORAGE_KEY = "abrag_smart_app_bar_dismissed_v4";
const DISMISS_TTL_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * Google Page Experience / Mobile-Friendly Smart App Banner:
 * - Zero full-screen overlays or dimmed backdrops (100% compliant with Google's Intrusive Interstitials policy).
 * - Appears ONLY as a slim compact bottom strip (~62px) after real user scroll interaction on Web.
 * - Automatically detects iPhone/iPad visitors to promote Madar on Apple App Store (id6847967071),
 *   and Android/Desktop visitors to promote Abrag on Google Play + Madar on App Store.
 * - Automatically disabled inside the native Capacitor app, for crawlers, and on admin/login routes.
 */
export function PwaInstallPrompt() {
  const pathname = usePathname();
  const [showBanner, setShowBanner] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    const isLocalPreview =
      (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.search.includes("native_preview=1");
    if (Boolean(cap?.isNativePlatform?.()) || isLocalPreview) return;

    // Never show promotional banners to search engine crawlers
    const ua = window.navigator.userAgent || "";
    if (/Googlebot|Bingbot|Applebot|DuckDuckBot|YandexBot|Slurp|GPTBot|ClaudeBot|PerplexityBot/i.test(ua)) {
      return;
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register(assetPath("/sw.js")).catch(() => undefined);
    }

    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    try {
      const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
      if (raw && Date.now() - Number(raw) < DISMISS_TTL_MS) return;
    } catch {
      // Ignore storage failures
    }

    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) ||
      (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
    if (iosDevice) {
      setIsIos(true);
    }

    // Reveal compact slim banner ONLY after real user scrolls down the page
    const onScroll = () => {
      if (window.scrollY > 360) {
        setShowBanner(true);
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const dismissBanner = () => {
    setShowBanner(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  };

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/login")) return null;
  if (!showBanner) return null;

  return (
    <aside
      className="pwa-install-banner"
      aria-label={isIos ? "تحميل تطبيق مدار للآيفون من App Store" : "تحميل تطبيقاتنا الرسمية للهاتف"}
      style={{
        position: "fixed",
        bottom: "10px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(640px, calc(100vw - 20px))",
        zIndex: 45,
        background: isIos ? "rgba(8, 47, 59, 0.97)" : "rgba(7, 22, 54, 0.96)",
        border: isIos
          ? "1px solid rgba(158, 229, 238, 0.45)"
          : "1px solid rgba(212, 175, 106, 0.45)",
        borderRadius: "16px",
        padding: "0.55rem 0.75rem",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
        color: "#f4f7ff",
        display: "flex",
        alignItems: "center",
        gap: "0.65rem",
      }}
    >
      <img
        src={assetPath(isIos ? MADAR_IOS_APP_ICON : "/images/app-icon.png")}
        alt={isIos ? "تطبيق مدار للآيفون" : "تطبيق أبراج للأندرويد"}
        width={40}
        height={40}
        style={{
          borderRadius: "10px",
          border: isIos
            ? "1px solid rgba(158, 229, 238, 0.5)"
            : "1px solid rgba(212, 175, 106, 0.5)",
          flexShrink: 0,
          objectFit: "cover",
        }}
      />

      <div style={{ flex: 1, minWidth: 0 }}>
        <strong style={{ display: "block", fontSize: "0.84rem", color: "#fff", lineHeight: 1.25 }}>
          {isIos ? "تطبيق مدار للآيفون (App Store)" : "تطبيقاتنا الرسمية: أبراج & مدار"}
        </strong>
        <span
          style={{
            display: "block",
            fontSize: "0.73rem",
            color: isIos ? "#cfeef2" : "#c2d4f0",
            lineHeight: 1.3,
          }}
        >
          {isIos
            ? "برجك اليومي وطاقة اليوم، 58 صوت نوم، 5 ويدجت وخريطة السماء 360°"
            : "حظك اليوم والخريطة الفلكية وأصوات النوم على أندرويد وآيفون"}
        </span>
      </div>

      {isIos ? (
        <a
          href={APPLE_APP_STORE_MADAR_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            trackGaEvent("smart_banner_app_store_madar_click", { source: "web_smart_bar_ios" });
            dismissBanner();
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            padding: "0.45rem 0.9rem",
            borderRadius: "999px",
            background: "#ffffff",
            color: "#082F3B",
            fontSize: "0.78rem",
            fontWeight: 800,
            whiteSpace: "nowrap",
            textDecoration: "none",
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.16-.54 2.83-1.34z" />
          </svg>
          <span>App Store</span>
        </a>
      ) : (
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", flexShrink: 0 }}>
          <a
            href={GOOGLE_PLAY_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackGaEvent("smart_banner_google_play_click", { source: "web_smart_bar" });
              dismissBanner();
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.42rem 0.78rem",
              borderRadius: "999px",
              background: "linear-gradient(135deg, #d4af6a, #f2d89f)",
              color: "#061224",
              fontSize: "0.76rem",
              fontWeight: 800,
              whiteSpace: "nowrap",
              textDecoration: "none",
            }}
          >
            <Download size={13} />
            <span>أندرويد</span>
          </a>
          <a
            href={APPLE_APP_STORE_MADAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackGaEvent("smart_banner_app_store_madar_click", { source: "web_smart_bar_desktop" });
              dismissBanner();
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.42rem 0.75rem",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.28)",
              color: "#ffffff",
              fontSize: "0.75rem",
              fontWeight: 700,
              whiteSpace: "nowrap",
              textDecoration: "none",
            }}
          >
            <span>آيفون (مدار)</span>
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={dismissBanner}
        aria-label="إغلاق الشريط"
        style={{
          width: "28px",
          height: "28px",
          borderRadius: "999px",
          border: "1px solid rgba(255,255,255,0.2)",
          background: "transparent",
          color: "#d4e2f7",
          display: "grid",
          placeItems: "center",
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        <X size={14} />
      </button>
    </aside>
  );
}
