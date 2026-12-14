"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Coffee,
  Grid2x2,
  Hand,
  HeartHandshake,
  Layers,
  Moon,
  Pause,
  Play,
  Smile,
  Sun,
  Users,
} from "lucide-react";
import { DailyHoroscopeRecord, ZODIAC_SIGNS, buildDailyHoroscope, getSignBySlug, getZodiacImage } from "@/data/zodiac";
import { LunarTelemetry, getArabicDates, getLunarTelemetry } from "@/lib/astronomy";
import { getPublishingWindow } from "@/lib/abrag-config";
import { EditorialArticle } from "@/data/articles";
import { assetPath } from "@/lib/asset-path";
import { useFalakTheme } from "./ThemeProvider";
import { useAbragAuth } from "./AuthProvider";
import { triggerHaptic } from "@/lib/native-bridge";
import { loadUserProfile } from "@/lib/user-store";

interface MobileAppHomeProps {
  dailyHoroscopes: DailyHoroscopeRecord[];
  lunar: LunarTelemetry;
  gregorianDate: string;
  featuredArticles: EditorialArticle[];
}

function MiniKpiRing({ label, score }: { label: string; score: number }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return (
    <div className="mapp-kpi-ring">
      <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--hairline-strong)" strokeWidth="3" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="var(--gold)"
          strokeWidth="3"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 22 22)"
        />
        <text
          x="22"
          y="22.5"
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--ink-primary)"
          fontSize="10"
          fontWeight="800"
        >
          {score}%
        </text>
      </svg>
      <span>{label}</span>
    </div>
  );
}

export function MobileAppHome({
  dailyHoroscopes,
  lunar,
  gregorianDate,
  featuredArticles,
}: MobileAppHomeProps) {
  const { theme, pinnedSign, setPinnedSign } = useFalakTheme();
  const { user } = useAbragAuth();
  const [selectedSlug, setSelectedSlug] = useState<string>("leo");
  const [showAllGrid, setShowAllGrid] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [liveData, setLiveData] = useState(() => ({
    dailyHoroscopes,
    lunar,
    gregorianDate,
    activeDateIso: dailyHoroscopes[0]?.dateIso || "",
  }));

  useEffect(() => {
    const win = getPublishingWindow(new Date());
    const initialIso = dailyHoroscopes[0]?.dateIso || "";
    if (win.activeHeadlineDateIso !== initialIso) {
      setLiveData({
        dailyHoroscopes: ZODIAC_SIGNS.map((s) => buildDailyHoroscope(s.slug, win.activeHeadlineDateIso)),
        lunar: getLunarTelemetry(win.todayIso),
        gregorianDate: getArabicDates(win.activeHeadlineDateIso).gregorian,
        activeDateIso: win.activeHeadlineDateIso,
      });
    }
  }, [dailyHoroscopes]);

  useEffect(() => {
    const p = loadUserProfile();
    if (pinnedSign) setSelectedSlug(pinnedSign);
    else if (p.sunSignSlug) setSelectedSlug(p.sunSignSlug);
  }, [pinnedSign]);

  const activeSign = getSignBySlug(selectedSlug) || ZODIAC_SIGNS[4];
  const activeHoroscope =
    liveData.dailyHoroscopes.find((h) => h.signSlug === activeSign.slug) || liveData.dailyHoroscopes[0];

  const handleSelectSign = (slug: string) => {
    triggerHaptic("light");
    setSelectedSlug(slug);
    setPinnedSign(slug);
    if (isSpeaking && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleToggleAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = `حظك اليوم لـ ${activeSign.fullNameAr}. ${activeHoroscope.headline}. ${activeHoroscope.generalText}`;
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = "ar-SA";
    utt.rate = 0.96;
    utt.onend = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utt);
  };

  const firstName = user?.displayName ? user.displayName.split(" ")[0] : "";

  return (
    <div className="mapp-home-root">
      <div className="container mapp-home-stack">
        {/* 1. NATIVE APP GREETING + LUNAR TELEMETRY PILL */}
        <header className="mapp-greeting-bar">
          <div>
            <p className="mapp-greeting-hi">
              {firstName ? `أهلاً، ${firstName}` : "أهلاً بك في أبراج"}
            </p>
            <p className="mapp-greeting-sub">
              {liveData.gregorianDate} · القمر في {liveData.lunar.moonSignNameAr}
            </p>
          </div>
          <div className="mapp-lunar-pill" aria-label={`طور القمر ${liveData.lunar.phaseNameAr}`}>
            <Moon size={14} />
            <span>{liveData.lunar.illuminationPct}%</span>
          </div>
        </header>

        {/* 2. INSTANT 12-SIGN 3D MEDALLION STRIP / 4x3 APP GRID (ABOVE THE FOLD — ZERO SCROLL!) */}
        <section className="mapp-zodiac-section" aria-label="اختر برجك">
          <div className="mapp-section-head">
            <h2 className="mapp-section-label">اختر برجك</h2>
            <button
              type="button"
              id="mapp-toggle-all-signs"
              className="mapp-toggle-pill"
              onClick={() => setShowAllGrid((v) => !v)}
            >
              <Grid2x2 size={13} />
              <span>{showAllGrid ? "شريط أفقي" : "كل الأبراج (12)"}</span>
            </button>
          </div>

          {showAllGrid ? (
            <div className="mapp-zodiac-grid-12">
              {ZODIAC_SIGNS.map((sign) => {
                const isSelected = sign.slug === activeSign.slug;
                return (
                  <Link
                    key={sign.slug}
                    href={`/horoscope/${sign.slug}`}
                    onClick={() => handleSelectSign(sign.slug)}
                    className={`mapp-zodiac-tile${isSelected ? " active" : ""}`}
                  >
                    <span className="mapp-orb-wrap">
                      <img
                        src={assetPath(getZodiacImage(sign.slug, theme))}
                        alt={sign.fullNameAr}
                        className="mapp-orb-img"
                      />
                    </span>
                    <span className="mapp-orb-name">{sign.nameAr}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="mapp-zodiac-strip" role="listbox" aria-label="الأبراج الاثني عشر">
              {ZODIAC_SIGNS.map((sign) => {
                const isSelected = sign.slug === activeSign.slug;
                return (
                  <button
                    key={sign.slug}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`mapp-zodiac-orb-btn${isSelected ? " active" : ""}`}
                    onClick={() => handleSelectSign(sign.slug)}
                  >
                    <span className="mapp-orb-wrap">
                      <img
                        src={assetPath(getZodiacImage(sign.slug, theme))}
                        alt={sign.fullNameAr}
                        className="mapp-orb-img"
                      />
                    </span>
                    <span className="mapp-orb-name">{sign.nameAr}</span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. SCULPTED COMPACT CELESTIAL CARD (ZERO WALL OF TEXT — INSTANT READ + 3 KPI RINGS) */}
        <section className="mapp-hero-card">
          <div className="mapp-hero-glow" aria-hidden="true" />
          <div className="mapp-hero-top">
            <div className="mapp-hero-sign-row">
              <div className="mapp-hero-medallion">
                <img
                  src={assetPath(getZodiacImage(activeSign.slug, theme))}
                  alt={activeSign.fullNameAr}
                />
              </div>
              <div>
                <span className="mapp-hero-kicker">
                  حظك اليوم · {activeSign.element}
                </span>
                <h2 className="mapp-hero-sign-title">{activeSign.fullNameAr}</h2>
                <span className="mapp-hero-dates">{activeSign.dateRangeAr}</span>
              </div>
            </div>

            <button
              type="button"
              className={`mapp-audio-circle${isSpeaking ? " active" : ""}`}
              onClick={handleToggleAudio}
              aria-label={isSpeaking ? "إيقاف القراءة الصوتية" : "استماع لبرجك صوتياً"}
              title="استمع لبرجك صوتياً"
            >
              {isSpeaking ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
            </button>
          </div>

          <Link
            href={`/articles/daily-${activeSign.slug}-${liveData.activeDateIso}`}
            className="mapp-hero-summary"
            style={{ display: "block" }}
          >
            <strong className="mapp-hero-headline">«{activeHoroscope.headline}»</strong>
            <p className="mapp-hero-excerpt">{activeHoroscope.generalText}</p>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.76rem", color: "var(--gold)", fontWeight: 700, marginTop: "0.35rem" }}>
              اقرأ مقالة حظك اليوم الكاملة ←
            </span>
          </Link>

          {/* 3 Compact Circular KPI Widgets (Inspired by Bento UI Kit) */}
          <div className="mapp-kpi-row">
            <MiniKpiRing label="المهنة" score={activeHoroscope.scoreCareer} />
            <MiniKpiRing label="العاطفة" score={activeHoroscope.scoreLove} />
            <MiniKpiRing label="المال" score={activeHoroscope.scoreMoney} />
          </div>

          <div className="mapp-hero-actions">
            <Link href={`/horoscope/${activeSign.slug}`} className="mapp-primary-pill">
              <span>ملف {activeSign.fullNameAr} الكامل</span>
              <ArrowLeft size={15} />
            </Link>
            <Link href={`/compatibility/${activeSign.slug}-${activeHoroscope.bestMatchSlug}`} className="mapp-ghost-pill">
              <HeartHandshake size={15} />
              <span>التوافق</span>
            </Link>
          </div>
        </section>

        {/* 4. NATIVE 2x2 BENTO WIDGET GRID (1-TAP ACCESS TO CORE HUBS) */}
        <section aria-label="الأقسام الرئيسية">
          <div className="mapp-section-head">
            <h2 className="mapp-section-label">استكشف أبراج</h2>
            <Link href="/daily-horoscopes" className="mapp-link-more">
              حظك اليوم ←
            </Link>
          </div>

          <div className="mapp-bento-grid">
            <Link href="/daily-horoscopes" className="mapp-bento-tile is-gold">
              <span className="mapp-bento-icon">
                <Sun size={20} />
              </span>
              <strong>حظك اليوم</strong>
              <span>الأبراج الـ 12 · تحديث 10م</span>
            </Link>

            <Link href="/compatibility" className="mapp-bento-tile is-blue">
              <span className="mapp-bento-icon">
                <HeartHandshake size={20} />
              </span>
              <strong>توافق الأبراج</strong>
              <span>الحب والزواج · 144 ثنائية</span>
            </Link>

            <Link href="/community" className="mapp-bento-tile is-indigo">
              <span className="mapp-bento-icon">
                <Users size={20} />
              </span>
              <strong>المجتمع والريلز</strong>
              <span>منشورات وأصدقاء وبروفايلك</span>
            </Link>

            <Link href="/dreams" className="mapp-bento-tile is-violet">
              <span className="mapp-bento-icon">
                <BookOpen size={20} />
              </span>
              <strong>تفسير الأحلام</strong>
              <span>موسوعة الرموز الكبرى</span>
            </Link>
          </div>
        </section>

        {/* 5. SWIPEABLE QUICK STUDIOS & TOOLS CHIPS */}
        <section aria-label="الاستوديوهات والأدوات">
          <div className="mapp-section-head">
            <h2 className="mapp-section-label">الاستوديوهات الترفيهية</h2>
          </div>

          <div className="mapp-chips-rail">
            <Link href="/coffee-reading" className="mapp-quick-chip">
              <Coffee size={16} />
              <span>قراءة الفنجان</span>
            </Link>
            <Link href="/face-reading" className="mapp-quick-chip">
              <Smile size={16} />
              <span>تحليل الوجه</span>
            </Link>
            <Link href="/palm-reading" className="mapp-quick-chip">
              <Hand size={16} />
              <span>قراءة الكف</span>
            </Link>
            <Link href="/tools#story-card" className="mapp-quick-chip">
              <Layers size={16} />
              <span>بطاقة ستوري 3D</span>
            </Link>
            <Link href="/astrologers" className="mapp-quick-chip">
              <Award size={16} />
              <span>علماء الأبراج</span>
            </Link>
            <Link href="/articles" className="mapp-quick-chip">
              <BookOpen size={16} />
              <span>المجلة اليومية</span>
            </Link>
          </div>
        </section>

        {/* 6. COMPACT LATEST MAGAZINE ROWS (SCANNABLE, ZERO CLUTTER) */}
        <section className="mapp-articles-card" aria-label="المجلة اليومية">
          <div className="mapp-section-head" style={{ marginBottom: "0.4rem" }}>
            <h2 className="mapp-section-label">أحدث ملفات المجلة</h2>
            <Link href="/articles" className="mapp-link-more">
              عرض الكل ←
            </Link>
          </div>

          <div className="mapp-articles-list">
            {featuredArticles.slice(0, 3).map((art) => (
              <Link key={art.slug} href={`/articles/${art.slug}`} className="mapp-article-row">
                <img src={assetPath(art.image)} alt={art.titleAr} className="mapp-article-thumb" />
                <div className="mapp-article-info">
                  <span className="mapp-article-cat">{art.categoryLabelAr}</span>
                  <strong className="mapp-article-title">{art.titleAr}</strong>
                </div>
                <ArrowLeft size={15} className="mapp-article-arrow" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
