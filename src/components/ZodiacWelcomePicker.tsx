"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Check, ChevronRight, X } from "lucide-react";
import { ZODIAC_SIGNS, getSignBySlug, getZodiacImage } from "@/data/zodiac";
import { getSunSignFromDate } from "@/lib/astronomy";
import { ARTICLE_IMAGE_LIBRARY } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { isNativeApp, triggerHaptic } from "@/lib/native-bridge";
import { syncAndroidHomeWidgets } from "@/lib/widget-bridge";
import { loadUserProfile, saveUserProfile } from "@/lib/user-store";
import { useFalakTheme } from "./ThemeProvider";

export const PRIMARY_SIGN_CHOSEN_KEY = "abrag_primary_sign_chosen_v1";

export function openPrimarySignPicker() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("abrag:open-sign-picker"));
  }
}

export function ZodiacWelcomePicker() {
  const { theme, setPinnedSign } = useFalakTheme();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"welcome" | "picker">("picker");
  const [canDismiss, setCanDismiss] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string>("leo");
  const [showBirthHelper, setShowBirthHelper] = useState(false);
  const [birthDate, setBirthDate] = useState("1995-08-12");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const profile = loadUserProfile();
    const initialSign = localStorage.getItem("falak_pinned_sign") || profile.sunSignSlug || "leo";
    setSelectedSlug(initialSign);
    if (profile.birthDate) setBirthDate(profile.birthDate);

    const isLocalHost =
      window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";
    const isLocalWelcomePreview = isLocalHost && window.location.search.includes("welcome_preview=1");
    const isLocalPickPreview = isLocalHost && window.location.search.includes("pick_sign=1");

    const alreadyChosen = localStorage.getItem(PRIMARY_SIGN_CHOSEN_KEY) === "1";

    if (isLocalWelcomePreview && !alreadyChosen) {
      setStep("welcome");
      setCanDismiss(false);
      setOpen(true);
    } else if (isLocalPickPreview && !alreadyChosen) {
      setStep("picker");
      setCanDismiss(false);
      setOpen(true);
    } else if (isNativeApp() && !alreadyChosen) {
      // Very first native Android launch: Step 1 Welcome Splash -> Step 2 Choose Primary Sign
      setStep("welcome");
      setCanDismiss(false);
      setOpen(true);
    }

    const onOpen = () => {
      const p = loadUserProfile();
      setSelectedSlug(localStorage.getItem("falak_pinned_sign") || p.sunSignSlug || "leo");
      setStep("picker");
      setCanDismiss(localStorage.getItem(PRIMARY_SIGN_CHOSEN_KEY) === "1");
      setOpen(true);
    };

    window.addEventListener("abrag:open-sign-picker", onOpen);
    return () => window.removeEventListener("abrag:open-sign-picker", onOpen);
  }, []);

  if (!open) return null;

  const activeSign = getSignBySlug(selectedSlug) || ZODIAC_SIGNS[4];

  const handleBirthChange = (val: string) => {
    setBirthDate(val);
    const parts = val.split("-").map(Number);
    if (parts.length === 3 && parts[1] && parts[2]) {
      const sun = getSunSignFromDate(parts[1], parts[2]);
      setSelectedSlug(sun.slug);
      void triggerHaptic("light");
    }
  };

  const handleConfirm = () => {
    void triggerHaptic("medium");
    saveUserProfile({
      sunSignSlug: activeSign.slug,
      birthDate,
      onboarded: true,
    });
    setPinnedSign(activeSign.slug);
    try {
      localStorage.setItem(PRIMARY_SIGN_CHOSEN_KEY, "1");
      localStorage.setItem("falak_pinned_sign", activeSign.slug);
    } catch {
      // ignore
    }
    void syncAndroidHomeWidgets(activeSign.slug);
    setOpen(false);
  };

  /* STEP 1: COSMIC ROYAL NIGHT SKY WELCOME SPLASH */
  if (step === "welcome") {
    return (
      <div
        className="celestial-welcome-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="أهلاً بك في تطبيق أبراج"
      >
        <div className="celestial-welcome-stars" aria-hidden="true" />
        <div className="celestial-welcome-inner">
          <div className="celestial-welcome-brand">
            <img
              src={assetPath(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass)}
              alt="شعار أبراج"
              className="celestial-welcome-emblem"
            />
            <span className="celestial-welcome-en" dir="ltr">
              ABRAG
            </span>
            <h2 className="celestial-welcome-ar">أبراج</h2>
            <p className="celestial-welcome-tagline">
              اكتشف حظك اليوم وعالم الأبراج والاسترخاء
            </p>
          </div>

          <div className="celestial-welcome-wheel-stage" aria-hidden="true">
            <div className="celestial-welcome-orbit">
              {ZODIAC_SIGNS.slice(0, 8).map((s, idx) => (
                <span
                  key={s.slug}
                  className="celestial-welcome-node"
                  style={{ ["--node-idx" as string]: idx }}
                >
                  <img
                    src={assetPath(getZodiacImage(s.slug, "dark"))}
                    alt=""
                    className="celestial-welcome-node-img"
                  />
                </span>
              ))}
              <div className="celestial-welcome-horizon-core">
                <img
                  src={assetPath("/images/lunar-macro.jpg")}
                  alt=""
                  className="celestial-welcome-moon-img"
                />
              </div>
            </div>
          </div>

          <div className="celestial-welcome-footer">
            <div className="celestial-welcome-dots" aria-hidden="true">
              <span className="is-active" />
              <span />
            </div>

            <button
              type="button"
              id="celestial-welcome-start-btn"
              className="celestial-welcome-cta"
              onClick={() => {
                void triggerHaptic("medium");
                setStep("picker");
              }}
            >
              <span>ابدأ الآن</span>
              <ArrowLeft size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* STEP 2: DUAL-TONE ROYAL SKY HEADER + CRISP PEARL-WHITE 12-SIGN PICKER */
  return (
    <div
      className="sign-picker-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="اختر برجك الأساسي"
    >
      <div className="sign-picker-sheet is-celestial">
        {/* Royal Cosmic Top Banner */}
        <div className="sign-picker-cosmic-top">
          <div className="sign-picker-top-nav">
            {!canDismiss ? (
              <button
                type="button"
                className="celestial-circle-btn is-sm"
                onClick={() => {
                  void triggerHaptic("light");
                  setStep("welcome");
                }}
                aria-label="رجوع"
              >
                <ChevronRight size={17} />
              </button>
            ) : (
              <span style={{ width: 34 }} aria-hidden="true" />
            )}

            <div className="sign-picker-brand-center">
              <img
                src={assetPath(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass)}
                alt="أبراج"
                className="sign-picker-mini-logo"
              />
              <h2 className="sign-picker-title">اختر برجك الأساسي</h2>
            </div>

            {canDismiss ? (
              <button
                type="button"
                className="celestial-circle-btn is-sm"
                onClick={() => setOpen(false)}
                aria-label="إغلاق"
              >
                <X size={16} />
              </button>
            ) : (
              <span style={{ width: 34 }} aria-hidden="true" />
            )}
          </div>

          <p className="sign-picker-sub">
            ليفتح «حظك اليوم» والويدجيت والتوافق مباشرة على برجك كل يوم
          </p>
        </div>

        {/* Crisp Pearl-White Rounded Body */}
        <div className="sign-picker-pearl-body">
          {/* Optional Birthdate Helper */}
          <div className="sign-picker-helper-bar">
            <button
              type="button"
              className="sign-picker-helper-toggle"
              onClick={() => setShowBirthHelper((v) => !v)}
            >
              <Calendar size={14} />
              <span>
                {showBirthHelper
                  ? "إخفاء حاسبة تاريخ الميلاد"
                  : "لا تعرف برجك؟ اختر تاريخ ميلادك"}
              </span>
            </button>

            {showBirthHelper && (
              <div className="sign-picker-date-row">
                <input
                  type="date"
                  className="arch-input"
                  value={birthDate}
                  onChange={(e) => handleBirthChange(e.target.value)}
                  aria-label="تاريخ ميلادك"
                />
                <span className="sign-picker-detected-pill">
                  برجك: <strong>{activeSign.fullNameAr}</strong>
                </span>
              </div>
            )}
          </div>

          {/* 3x4 Crisp Elevated Zodiac Grid */}
          <div className="sign-picker-grid" role="listbox" aria-label="الأبراج الاثنا عشر">
            {ZODIAC_SIGNS.map((sign) => {
              const isSelected = sign.slug === activeSign.slug;
              return (
                <button
                  key={sign.slug}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`sign-picker-tile${isSelected ? " is-selected" : ""}`}
                  onClick={() => {
                    void triggerHaptic("light");
                    setSelectedSlug(sign.slug);
                  }}
                >
                  {isSelected && (
                    <span className="sign-picker-check" aria-hidden="true">
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}
                  <img
                    src={assetPath(getZodiacImage(sign.slug, theme))}
                    alt={sign.fullNameAr}
                    className="sign-picker-tile-img"
                  />
                  <strong className="sign-picker-tile-name">{sign.nameAr}</strong>
                  <span className="sign-picker-tile-dates">{sign.dateRangeAr}</span>
                </button>
              );
            })}
          </div>

          {/* Sticky Confirm CTA */}
          <div className="sign-picker-footer">
            <button
              type="button"
              id="sign-picker-confirm-btn"
              className="sign-picker-confirm-btn"
              onClick={handleConfirm}
            >
              <span>اعتمد {activeSign.fullNameAr} كبرجي الأساسي</span>
              <ArrowLeft size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
