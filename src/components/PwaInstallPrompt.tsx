"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, PlusSquare, Share, X } from "lucide-react";
import { assetPath } from "@/lib/asset-path";
import { GOOGLE_PLAY_APP_URL } from "@/lib/abrag-config";
import { trackGaEvent } from "@/lib/analytics";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_STORAGE_KEY = "abrag_smart_app_bar_dismissed_v3";
const DISMISS_TTL_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * Google Page Experience / Mobile-Friendly Smart App Banner:
 * - Zero full-screen overlays or dimmed backdrops (100% compliant with Google's Intrusive Interstitials policy).
 * - Appears ONLY as a slim compact bottom strip (~60px) after real user scroll interaction on Web.
 * - Automatically disabled inside the native Capacitor Android/iOS app and on admin/login routes.
 */
export function PwaInstallPrompt() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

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
    const safariBrowser = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    if (iosDevice && safariBrowser) {
      setIsIos(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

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
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const dismissBanner = () => {
    setShowBanner(false);
    setShowIosGuide(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  };

  const handlePwaInstall = async () => {
    if (isIos) {
      setShowIosGuide((v) => !v);
      return;
    }
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (choice.outcome === "accepted") {
      setShowBanner(false);
    } else {
      dismissBanner();
    }
  };

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/login")) return null;
  if (!showBanner) return null;

  return (
    <aside
      className="pwa-install-banner"
      aria-label="تحميل تطبيق أبراج الرسمي"
      style={{
        position: "fixed",
        bottom: "10px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(620px, calc(100vw - 20px))",
        zIndex: 45,
        background: "rgba(7, 22, 54, 0.96)",
        border: "1px solid rgba(212, 175, 106, 0.45)",
        borderRadius: "16px",
        padding: "0.55rem 0.75rem",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)",
        color: "#f4f7ff",
        display: "flex",
        flexDirection: "column",
        gap: "0.45rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
        <img
          src={assetPath("/images/app-icon.png")}
          alt="تطبيق أبراج"
          width={38}
          height={38}
          style={{
            borderRadius: "10px",
            border: "1px solid rgba(212, 175, 106, 0.5)",
            flexShrink: 0,
            objectFit: "cover",
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <strong style={{ display: "block", fontSize: "0.84rem", color: "#fff", lineHeight: 1.25 }}>
            تطبيق أبراج الرسمي (مجاني)
          </strong>
          <span style={{ display: "block", fontSize: "0.73rem", color: "#c2d4f0", lineHeight: 1.3 }}>
            حظك اليوم والخريطة الفلكية وأصوات النوم بدون إنترنت
          </span>
        </div>

        {!isIos ? (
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
              gap: "0.35rem",
              padding: "0.42rem 0.85rem",
              borderRadius: "999px",
              background: "linear-gradient(135deg, #d4af6a, #f2d89f)",
              color: "#061224",
              fontSize: "0.78rem",
              fontWeight: 800,
              whiteSpace: "nowrap",
              textDecoration: "none",
            }}
          >
            <Download size={13} />
            <span>تحميل</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => void handlePwaInstall()}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              padding: "0.42rem 0.85rem",
              borderRadius: "999px",
              border: "none",
              background: "linear-gradient(135deg, #d4af6a, #f2d89f)",
              color: "#061224",
              fontSize: "0.78rem",
              fontWeight: 800,
              whiteSpace: "nowrap",
              cursor: "pointer",
            }}
          >
            <PlusSquare size={13} />
            <span>تثبيت</span>
          </button>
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
      </div>

      {showIosGuide && (
        <div
          style={{
            fontSize: "0.75rem",
            color: "#d8e6fb",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "0.45rem",
            display: "flex",
            alignItems: "center",
            gap: "0.45rem",
            flexWrap: "wrap",
          }}
        >
          <Share size={13} />
          <span>في Safari اضغط زر المشاركة ثم اختر «إضافة إلى الشاشة الرئيسية» لتثبيت أبراج مجاناً.</span>
        </div>
      )}
    </aside>
  );
}
