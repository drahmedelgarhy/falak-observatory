"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { assetPath } from "@/lib/asset-path";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_STORAGE_KEY = "abrag_pwa_dismissed_v1";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function PwaInstallPrompt() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    const isCapacitorNative = Boolean(cap?.isNativePlatform?.());
    if (isCapacitorNative) return;

    // Register Service Worker on all web browsers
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

    const ua = window.navigator.userAgent || "";
    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) ||
      (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
    const safariBrowser = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);

    if (iosDevice && safariBrowser) {
      setIsIos(true);
      const timer = window.setTimeout(() => setShowBanner(true), 2200);
      return () => window.clearTimeout(timer);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsIos(false);
      setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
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

  const handleInstallClick = async () => {
    if (isIos) {
      setShowIosGuide(true);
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

  if (!showBanner) return null;
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/login")) return null;

  return (
    <>
      <aside
        aria-label="تثبيت تطبيق أبراج"
        style={{
          position: "fixed",
          bottom: "5.1rem",
          insetInline: "0.75rem",
          zIndex: 45,
          maxWidth: "460px",
          marginInline: "auto",
          background: "rgba(6, 18, 36, 0.94)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid var(--hairline-strong)",
          borderRadius: "20px",
          padding: "0.7rem 0.85rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.7rem",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.42)",
          color: "#f4f7ff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
          <img
            src={assetPath("/icons/apple-touch-icon.png")}
            alt="أيقونة تطبيق أبراج"
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "11px",
              flexShrink: 0,
              border: "1px solid rgba(232, 203, 146, 0.35)",
            }}
          />
          <div style={{ minWidth: 0 }}>
            <strong style={{ display: "block", fontSize: "0.86rem", color: "#ffffff", lineHeight: 1.3 }}>
              تطبيق «أبراج» على شاشتك
            </strong>
            <span style={{ display: "block", fontSize: "0.72rem", color: "#b6c5e3", lineHeight: 1.35 }}>
              {isIos ? "أضف أبراج لشاشة الآيفون بدون إنترنت" : "ثبّت أبراج كتطبيق سريع بملء الشاشة"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexShrink: 0 }}>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={handleInstallClick}
            style={{ whiteSpace: "nowrap", fontSize: "0.76rem", padding: "0.45rem 0.75rem" }}
          >
            {isIos ? <Smartphone size={13} /> : <Download size={13} />}
            <span>{isIos ? "تثبيت على الآيفون" : "تثبيت التطبيق"}</span>
          </button>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="إغلاق إشعار التثبيت"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.16)",
              background: "transparent",
              color: "#b6c5e3",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <X size={14} />
          </button>
        </div>
      </aside>

      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="خطوات إضافة تطبيق أبراج إلى شاشة الآيفون الرئيسية"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 70,
            background: "rgba(4, 11, 26, 0.78)",
            backdropFilter: "blur(8px)",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "400px",
              background: "var(--bg-surface)",
              border: "1px solid var(--hairline-strong)",
              borderRadius: "24px",
              padding: "1.35rem",
              boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <strong className="font-serif" style={{ fontSize: "1.18rem", color: "var(--gold)" }}>
                تثبيت «أبراج» على الآيفون والآيباد
              </strong>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                aria-label="إغلاق"
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  border: "1px solid var(--hairline)",
                  background: "transparent",
                  color: "var(--ink-secondary)",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <X size={15} />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.65rem",
                  padding: "0.75rem",
                  borderRadius: "14px",
                  background: "var(--bg-canvas)",
                  border: "1px solid var(--hairline)",
                }}
              >
                <Share size={18} style={{ color: "var(--gold)", flexShrink: 0 }} />
                <span>
                  1. اضغط على زر <strong>المشاركة (Share)</strong> في أسفل شريط متصفح Safari.
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.65rem",
                  padding: "0.75rem",
                  borderRadius: "14px",
                  background: "var(--bg-canvas)",
                  border: "1px solid var(--hairline)",
                }}
              >
                <PlusSquare size={18} style={{ color: "var(--gold)", flexShrink: 0 }} />
                <span>
                  2. اختر <strong>«إضافة إلى الشاشة الرئيسية» (Add to Home Screen)</strong> ثم اضغط <strong>إضافة</strong>.
                </span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.6rem", marginTop: "1rem" }}>
              <button type="button" className="btn-primary btn-sm" style={{ flex: 1 }} onClick={() => setShowIosGuide(false)}>
                فهمت ✓
              </button>
              <button type="button" className="btn-outline btn-sm" onClick={dismissBanner}>
                عدم الإظهار مجدداً
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
