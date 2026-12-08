"use client";

import React, { useEffect, useState } from "react";
import { Bell, CheckCircle2, Sparkles, X } from "lucide-react";
import { getChineseZodiac, getRisingSign, getSunSignFromDate } from "@/lib/astronomy";
import { getSignBySlug } from "@/data/zodiac";
import { loadUserProfile, saveUserProfile } from "@/lib/user-store";
import { subscribeDailyHoroscopePush, triggerHaptic } from "@/lib/native-bridge";
import { ARTICLE_IMAGE_LIBRARY } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { useFalakTheme } from "./ThemeProvider";

export function OnboardingModal() {
  const { setPinnedSign } = useFalakTheme();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("1995-08-12");
  const [birthHour, setBirthHour] = useState(10);
  const [notifyHour, setNotifyHour] = useState(8);

  useEffect(() => {
    const profile = loadUserProfile();
    if (!profile.onboarded) {
      const t = setTimeout(() => setOpen(true), 700);
      return () => clearTimeout(t);
    }
  }, []);

  // Allow reopening from Profile page
  useEffect(() => {
    const onOpen = () => {
      const p = loadUserProfile();
      setName(p.name);
      setBirthDate(p.birthDate);
      setBirthHour(p.birthHour);
      setNotifyHour(p.notifyHour);
      setStep(1);
      setOpen(true);
    };
    window.addEventListener("abrag:open-onboarding", onOpen);
    return () => window.removeEventListener("abrag:open-onboarding", onOpen);
  }, []);

  if (!open) return null;

  const [year, month, day] = birthDate.split("-").map(Number);
  const sun = getSunSignFromDate(month || 8, day || 12);
  const rising = getRisingSign(sun.index, birthHour, 3);
  const chinese = getChineseZodiac(year || 1995);
  const sunObj = getSignBySlug(sun.slug);
  const risingObj = getSignBySlug(rising.slug);

  const handleSkip = () => {
    saveUserProfile({ onboarded: true });
    setOpen(false);
  };

  const handleSaveStep1 = async () => {
    await triggerHaptic("light");
    saveUserProfile({
      name: name.trim(),
      birthDate,
      birthHour,
      sunSignSlug: sun.slug,
      risingSignSlug: rising.slug,
      chineseSignAr: chinese.animalAr,
    });
    setPinnedSign(sun.slug);
    setStep(2);
  };

  const handleFinish = async (enableNotify: boolean) => {
    await triggerHaptic("medium");
    if (enableNotify) {
      await subscribeDailyHoroscopePush(sun.slug, notifyHour);
    }
    saveUserProfile({
      onboarded: true,
      sunSignSlug: sun.slug,
      risingSignSlug: rising.slug,
      chineseSignAr: chinese.animalAr,
      notifyHour,
      notificationsEnabled: enableNotify,
    });
    setPinnedSign(sun.slug);
    setOpen(false);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="تخصيص تجربتك في أبراج">
      <div className="modal-panel" style={{ maxWidth: "520px", padding: "1.75rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.6rem" }}>
              <img
                src={assetPath(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass)}
                alt="أيقونة أبراج 3D"
                style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "contain", display: "block" }}
              />
              <img
                src={assetPath(ARTICLE_IMAGE_LIBRARY.brandWordmarkGlass)}
                alt="أبراج"
                style={{ height: "42px", width: "auto", objectFit: "contain", display: "block" }}
              />
            </div>
            <span className="eyebrow">
              <Sparkles size={13} />
              أهلاً بك في أبراج · خطوة {step} من 2
            </span>
            <h2 className="font-serif" style={{ fontSize: "1.7rem", marginTop: "0.3rem" }}>
              {step === 1 ? "خصّص مرصدك الفلكي الشخصي" : `خريطتك جاهزة يا ${name.trim() || "صديقي"}`}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={handleSkip} aria-label="تخطي">
            <X size={16} />
          </button>
        </div>

        {step === 1 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1.25rem" }}>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
              أدخل اسمك وتاريخ ميلادك ليفتح التطبيق يومياً مباشرة على برجك الشمسي والبرج الطالع ورسالة يومك الخاصة — محفوظة محلياً بخصوصية تامة على جهازك.
            </p>

            <div>
              <label style={{ display: "block", fontSize: "0.78rem", color: "var(--gold)", marginBottom: "0.3rem" }}>
                الاسم الأول (اختياري)
              </label>
              <input
                type="text"
                className="arch-input"
                placeholder="مثال: أحمد / سارة"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", color: "var(--gold)", marginBottom: "0.3rem" }}>
                  تاريخ الميلاد
                </label>
                <input
                  type="date"
                  className="arch-input"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", color: "var(--gold)", marginBottom: "0.3rem" }}>
                  ساعة الميلاد التقريبية
                </label>
                <select
                  className="arch-select"
                  value={birthHour}
                  onChange={(e) => setBirthHour(Number(e.target.value))}
                >
                  {Array.from({ length: 24 }).map((_, h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, "0")}:00 {h < 12 ? "صباحاً" : "مساءً"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              style={{
                border: "1px solid var(--hairline-strong)",
                background: "var(--bg-canvas)",
                padding: "0.9rem 1rem",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.84rem",
              }}
            >
              <span>
                برجك: <strong style={{ color: "var(--gold)" }}>{sunObj?.symbol} {sunObj?.fullNameAr}</strong>
              </span>
              <span>
                طالعك: <strong style={{ color: "var(--gold)" }}>{risingObj?.fullNameAr}</strong>
              </span>
              <span>
                الصيني: <strong>{chinese.animalAr}</strong>
              </span>
            </div>

            <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.35rem" }}>
              <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={handleSaveStep1}>
                المتابعة للخطوة الأخيرة
              </button>
              <button type="button" className="btn-outline" onClick={handleSkip}>
                تخطي
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1.25rem" }}>
            <div
              style={{
                border: "1px solid var(--gold)",
                background: "var(--gold-soft)",
                padding: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.85rem",
              }}
            >
              <CheckCircle2 size={24} style={{ color: "var(--gold)", flexShrink: 0 }} />
              <div style={{ fontSize: "0.88rem" }}>
                تم تثبيت <strong>{sunObj?.fullNameAr}</strong> وطالعك <strong>{risingObj?.fullNameAr}</strong> في ملفك الشخصي!
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.8rem", color: "var(--gold)", marginBottom: "0.35rem" }}>
                موعد تنبيه «حظك اليوم» الصباحي على هاتفك (يعمل حتى بدون إنترنت)
              </label>
              <select
                className="arch-select"
                value={notifyHour}
                onChange={(e) => setNotifyHour(Number(e.target.value))}
              >
                {[7, 8, 9, 10, 12, 18, 21].map((h) => (
                  <option key={h} value={h}>
                    الساعة {String(h).padStart(2, "0")}:00 {h < 12 ? "صباحاً" : "مساءً"}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", marginTop: "0.25rem" }}>
              <button type="button" className="btn-primary" onClick={() => handleFinish(true)}>
                <Bell size={15} />
                <span>تفعيل الإشعار الصباحي والدخول إلى أبراج</span>
              </button>
              <button type="button" className="btn-outline" onClick={() => handleFinish(false)}>
                الدخول الآن بدون إشعارات
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
