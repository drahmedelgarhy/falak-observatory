"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { assetPath } from "@/lib/asset-path";
import { GOOGLE_PLAY_APP_URL } from "@/lib/abrag-config";
import { trackGaEvent } from "@/lib/analytics";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_STORAGE_KEY = "abrag_app_modal_dismissed_v2";
const DISMISS_TTL_MS = 3 * 24 * 60 * 60 * 1000;

export function PwaInstallPrompt() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    const isLocalPreview =
      (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.search.includes("native_preview=1");
    const isCapacitorNative = Boolean(cap?.isNativePlatform?.()) || isLocalPreview;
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
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    // Show the luxury app download popup cleanly for all web visitors
    const timer = window.setTimeout(() => {
      setShowModal(true);
    }, 2500);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const dismissModal = () => {
    setShowModal(false);
    setShowIosGuide(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  };

  const handlePwaInstall = async () => {
    if (isIos) {
      setShowIosGuide(true);
      return;
    }
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (choice.outcome === "accepted") {
      setShowModal(false);
    } else {
      dismissModal();
    }
  };

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/login")) return null;
  if (!showModal && !showIosGuide) return null;

  return (
    <>
      {showModal && !showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="حمّل تطبيق أبراج الرسمي"
          onClick={dismissModal}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 75,
            background: "rgba(3, 10, 24, 0.72)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "430px",
              background: "linear-gradient(160deg, rgba(11, 29, 64, 0.98) 0%, rgba(5, 14, 31, 0.98) 100%)",
              border: "1px solid rgba(232, 203, 146, 0.42)",
              borderRadius: "26px",
              padding: "1.5rem 1.4rem",
              boxShadow: "0 24px 64px rgba(0, 0, 0, 0.6)",
              color: "#f4f7ff",
              position: "relative",
              textAlign: "center",
            }}
          >
            <button
              type="button"
              onClick={dismissModal}
              aria-label="إغلاق نافذة تحميل التطبيق"
              style={{
                position: "absolute",
                top: "0.9rem",
                insetInlineEnd: "0.9rem",
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.18)",
                background: "rgba(255,255,255,0.06)",
                color: "#cfd9ec",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <X size={16} />
            </button>

            <img
              src={assetPath("/icons/apple-touch-icon.png")}
              alt="أيقونة تطبيق أبراج الرسمي"
              style={{
                width: "76px",
                height: "76px",
                borderRadius: "20px",
                margin: "0 auto 0.95rem",
                display: "block",
                border: "1.5px solid rgba(232, 203, 146, 0.55)",
                boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
              }}
            />

            <span
              style={{
                display: "inline-block",
                fontSize: "0.72rem",
                fontWeight: 700,
                color: "#e8cb92",
                border: "1px solid rgba(232, 203, 146, 0.35)",
                background: "rgba(232, 203, 146, 0.1)",
                padding: "0.22rem 0.75rem",
                borderRadius: "999px",
                marginBottom: "0.55rem",
              }}
            >
              متوفر الآن رسمياً ومجاناً
            </span>

            <h2
              className="font-serif"
              style={{
                fontSize: "1.42rem",
                fontWeight: 800,
                color: "#ffffff",
                marginBottom: "0.45rem",
                lineHeight: 1.35,
              }}
            >
              حمّل تطبيق «أبراج» الرسمي
            </h2>

            <p style={{ fontSize: "0.86rem", color: "#bdd0ee", lineHeight: 1.65, marginBottom: "1rem" }}>
              استمتع بتجربة أسرع، تنبيهات يومية الساعة 10 مساءً، ووصول فوري لكل الأبراج والتوافق والأحلام في جيبك.
            </p>

            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: "0 0 1.2rem",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.45rem",
                textAlign: "start",
                fontSize: "0.76rem",
                color: "#dbe6f7",
              }}
            >
              {[
                "حظك اليوم محدث 10 مساءً",
                "توافق 144 ثنائياً",
                "موسوعة تفسير الأحلام",
                "واجهة سريعة و3 ثيمات",
              ].map((item) => (
                <li
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "10px",
                    padding: "0.42rem 0.55rem",
                  }}
                >
                  <Check size={13} style={{ color: "#e8cb92", flexShrink: 0 }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <a
              href={GOOGLE_PLAY_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackGaEvent("click_google_play_download", { source: "popup_modal" });
                dismissModal();
              }}
              className="btn-primary"
              style={{
                width: "100%",
                justifyContent: "center",
                gap: "0.55rem",
                padding: "0.82rem 1rem",
                fontSize: "0.95rem",
                fontWeight: 800,
                borderRadius: "14px",
                textDecoration: "none",
              }}
            >
              <Smartphone size={18} />
              <span>التحميل مجاناً من Google Play</span>
            </a>

            {isIos && (
              <button
                type="button"
                onClick={handlePwaInstall}
                className="btn-outline btn-sm"
                style={{
                  width: "100%",
                  justifyContent: "center",
                  marginTop: "0.6rem",
                  borderColor: "rgba(232, 203, 146, 0.45)",
                  color: "#f4f7ff",
                }}
              >
                <Download size={14} />
                <span>تثبيت على شاشة الآيفون (PWA)</span>
              </button>
            )}

            {!isIos && deferredPrompt && (
              <button
                type="button"
                onClick={handlePwaInstall}
                style={{
                  marginTop: "0.65rem",
                  background: "transparent",
                  border: "none",
                  color: "#e8cb92",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                أو إضافة سريعة للشاشة الرئيسية
              </button>
            )}

            <button
              type="button"
              onClick={dismissModal}
              style={{
                display: "block",
                margin: "0.75rem auto 0",
                background: "transparent",
                border: "none",
                color: "#98acc9",
                fontSize: "0.76rem",
                cursor: "pointer",
              }}
            >
              متابعة التصفح عبر الموقع
            </button>
          </div>
        </div>
      )}

      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="خطوات إضافة تطبيق أبراج إلى شاشة الآيفون الرئيسية"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "rgba(4, 11, 26, 0.82)",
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
              <button type="button" className="btn-outline btn-sm" onClick={dismissModal}>
                عدم الإظهار مجدداً
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
