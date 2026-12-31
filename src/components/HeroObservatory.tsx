"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, BookmarkCheck, Pause, Play, Star, Volume2 } from "lucide-react";
import {
  DailyHoroscopeRecord,
  ZODIAC_SIGNS,
  ZodiacElement,
  buildDailyHoroscope,
  getPeriodicForecasts,
  getSignBySlug,
  getZodiacImage,
} from "@/data/zodiac";
import {
  GoldenWindow,
  LunarTelemetry,
  PlanetPosition,
  getArabicDates,
  getGoldenWindows,
  getLunarTelemetry,
  getPlanetaryPositions,
} from "@/lib/astronomy";
import { getPublishingWindow } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { AstronomicalWheel } from "./AstronomicalWheel";
import { useFalakTheme } from "./ThemeProvider";
import { cacheOfflineSnapshot, triggerHaptic } from "@/lib/native-bridge";
import { loadUserProfile } from "@/lib/user-store";

interface HeroObservatoryProps {
  dailyHoroscopes: DailyHoroscopeRecord[];
  planets: PlanetPosition[];
  lunar: LunarTelemetry;
  gregorianDate: string;
  dateIso: string;
}

function ScoreRing({ label, score }: { label: string; score: number }) {
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="score-ring-item">
      <svg width="46" height="46" viewBox="0 0 46 46" style={{ flexShrink: 0 }}>
        <circle cx="23" cy="23" r={radius} fill="none" stroke="var(--hairline-muted)" strokeWidth="2.8" />
        <circle
          cx="23"
          cy="23"
          r={radius}
          fill="none"
          stroke="var(--gold)"
          strokeWidth="2.8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 23 23)"
        />
        <text
          x="23"
          y="23.5"
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--ink-primary)"
          fontSize="10.5"
          fontWeight="700"
        >
          {score}%
        </text>
      </svg>
      <div>
        <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{label}</div>
        <div style={{ fontSize: "0.74rem", color: "var(--gold)", fontWeight: 700 }}>
          {score >= 86 ? "طاقة ممتازة" : score >= 76 ? "مرتفع" : "متوازن"}
        </div>
      </div>
    </div>
  );
}

export function HeroObservatory({
  dailyHoroscopes,
  planets,
  lunar,
  gregorianDate,
  dateIso,
}: HeroObservatoryProps) {
  const { theme, pinnedSign, setPinnedSign } = useFalakTheme();
  const [selectedSlug, setSelectedSlug] = useState<string>("leo");
  const [userName, setUserName] = useState<string>("");
  const [periodTab, setPeriodTab] = useState<"daily" | "weekly" | "monthly" | "yearly">("daily");
  const [facetTab, setFacetTab] = useState<"general" | "career" | "love" | "money" | "health">("general");
  const [elementFilter, setElementFilter] = useState<"الكل" | ZodiacElement>("الكل");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [liveState, setLiveState] = useState(() => ({
    dailyHoroscopes,
    planets,
    lunar,
    gregorianDate,
    dateIso,
  }));

  useEffect(() => {
    const win = getPublishingWindow(new Date());
    if (win.activeHeadlineDateIso !== dateIso) {
      setLiveState({
        dailyHoroscopes: ZODIAC_SIGNS.map((s) => buildDailyHoroscope(s.slug, win.activeHeadlineDateIso)),
        planets: getPlanetaryPositions(win.todayIso),
        lunar: getLunarTelemetry(win.todayIso),
        gregorianDate: getArabicDates(win.activeHeadlineDateIso).gregorian,
        dateIso: win.activeHeadlineDateIso,
      });
    }
  }, [dateIso]);

  useEffect(() => {
    const syncProfile = () => {
      const p = loadUserProfile();
      if (p.name) setUserName(p.name);
      if (p.sunSignSlug) setSelectedSlug(p.sunSignSlug);
    };
    syncProfile();
    if (pinnedSign) {
      setSelectedSlug(pinnedSign);
    }
    window.addEventListener("abrag:profile-updated", syncProfile);
    return () => window.removeEventListener("abrag:profile-updated", syncProfile);
  }, [pinnedSign]);

  useEffect(() => {
    cacheOfflineSnapshot(`daily_${liveState.dateIso}`, liveState.dailyHoroscopes);
  }, [liveState.dailyHoroscopes, liveState.dateIso]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [selectedSlug]);

  const activeSign = getSignBySlug(selectedSlug) || ZODIAC_SIGNS[4];
  const daily = liveState.dailyHoroscopes.find((h) => h.signSlug === activeSign.slug) || liveState.dailyHoroscopes[0];
  const periodic = getPeriodicForecasts(activeSign.slug);
  const goldenWindows: GoldenWindow[] = getGoldenWindows(activeSign.index, liveState.dateIso);
  const bestMatchSign = getSignBySlug(daily.bestMatchSlug);

  const visibleSigns =
    elementFilter === "الكل" ? ZODIAC_SIGNS : ZODIAC_SIGNS.filter((s) => s.element === elementFilter);

  const toggleAudioBriefing = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const script = `إلهام اليوم ونصائح ${activeSign.fullNameAr} على أبراج نت. ${daily.headline}. ${daily.generalText} في العمل: ${daily.careerText} في العاطفة: ${daily.loveText} نصيحة اليوم: ${daily.advice}`;
    const utter = new SpeechSynthesisUtterance(script);
    utter.lang = "ar-SA";
    utter.rate = 0.96;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const isPinned = pinnedSign === activeSign.slug;

  return (
    <section className="hero-observatory">
      <div className="container">
        <div className="hero-grid">
          {/* COLUMN 1 (Right in RTL): Daily Practical Advice & Audio Briefing */}
          <div className="hero-col hero-col-reading">
            <div>
              <div className="hero-sign-top">
                <div style={{ display: "flex", alignItems: "center", gap: "0.95rem" }}>
                  <img
                    src={assetPath(getZodiacImage(activeSign.slug, theme))}
                    alt={`ميدالية ${activeSign.fullNameAr} 3D`}
                    style={{
                      width: "76px",
                      height: "76px",
                      borderRadius: "50%",
                      objectFit: "contain",
                      filter:
                        theme === "obsidian"
                          ? "drop-shadow(0 10px 20px rgba(0, 0, 0, 0.72))"
                          : "drop-shadow(0 8px 18px rgba(4, 12, 32, 0.45))",
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <span className="eyebrow" style={{ marginBottom: "0.35rem" }}>
                      <span className="eyebrow-rule" />
                      {userName ? `أهلاً يا ${userName} · ` : "المرصد اليومي · "}
                      {liveState.gregorianDate}
                    </span>
                    <h2 className="hero-title" style={{ margin: 0, lineHeight: 1.2 }}>{activeSign.fullNameAr}</h2>
                    <div className="hero-date-range">
                      <span>{activeSign.dateRangeAr}</span>
                      <span>·</span>
                      <span>العنصر: {activeSign.element}</span>
                      <span>·</span>
                      <span>الحاكم: {activeSign.rulingPlanetAr}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  id="pin-sign-btn"
                  className={`pin-btn${isPinned ? " pinned" : ""}`}
                  onClick={() => {
                    triggerHaptic("light");
                    setPinnedSign(activeSign.slug);
                  }}
                >
                  {isPinned ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                  <span>{isPinned ? "برجي المثبّت" : "تثبيت كبرجي"}</span>
                </button>
              </div>

              {/* Period Switcher */}
              <div className="arch-tabs" style={{ marginTop: "1.25rem" }}>
                {(
                  [
                    ["daily", "حظك اليوم"],
                    ["weekly", "الأسبوعي"],
                    ["monthly", "الشهري"],
                    ["yearly", "السنوي 2026"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`arch-tab${periodTab === key ? " active" : ""}`}
                    onClick={() => setPeriodTab(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Inline Audio Daily Briefing Player */}
              <div className="audio-player" style={{ marginTop: "1rem" }}>
                <button
                  type="button"
                  id="audio-briefing-btn"
                  className="audio-play-btn"
                  onClick={toggleAudioBriefing}
                  aria-label={isSpeaking ? "إيقاف القراءة الصوتية" : "تشغيل النصيحة الصوتية"}
                >
                  {isSpeaking ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <div className="audio-meta">
                  <div className="audio-title">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                      <Volume2 size={14} style={{ color: "var(--gold)" }} />
                      {isSpeaking ? `جارٍ بث نصيحة ${activeSign.fullNameAr} الصوتية...` : `استمع لنصيحة ${activeSign.fullNameAr} الصوتية`}
                    </span>
                    <span style={{ fontSize: "0.72rem", color: "var(--gold)", fontFamily: "ui-monospace, monospace" }}>
                      01:15
                    </span>
                  </div>
                  <div className={`audio-bars${isSpeaking ? " playing" : ""}`} aria-hidden="true">
                    {[35, 65, 45, 90, 55, 80, 40, 95, 60, 75, 50, 85, 35, 70, 50, 88, 42, 66].map((h, i) => (
                      <span
                        key={i}
                        className="audio-bar"
                        style={{
                          height: isSpeaking ? undefined : `${h}%`,
                          animationDelay: `${i * 0.06}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Reading Body */}
              {periodTab === "daily" ? (
                <div style={{ marginTop: "1.2rem", display: "flex", flexDirection: "column", gap: "0.95rem" }}>
                  <div className="forecast-headline">«{daily.headline}»</div>

                  {/* Facet Sub-Tabs */}
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                    {(
                      [
                        ["general", "عام"],
                        ["career", "المهنة"],
                        ["love", "العاطفة"],
                        ["money", "المال"],
                        ["health", "الصحة"],
                      ] as const
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        className={`filter-chip${facetTab === k ? " active" : ""}`}
                        onClick={() => setFacetTab(k)}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <p className="forecast-copy">
                    {facetTab === "general" && daily.generalText}
                    {facetTab === "career" && daily.careerText}
                    {facetTab === "love" && daily.loveText}
                    {facetTab === "money" && daily.moneyText}
                    {facetTab === "health" && daily.healthText}
                  </p>

                  <blockquote className="advice-quote">
                    <strong style={{ color: "var(--gold)", fontStyle: "normal", fontSize: "0.82rem", display: "block" }}>
                      حكمة اليوم لـ {activeSign.fullNameAr}
                    </strong>
                    {daily.advice}
                  </blockquote>
                </div>
              ) : (
                <div style={{ marginTop: "1.2rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  <div className="forecast-headline">{periodic[periodTab].titleAr}</div>
                  <p className="forecast-copy">{periodic[periodTab].summaryAr}</p>
                  <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                    <strong style={{ color: "var(--gold)" }}>مهنياً ومالياً: </strong>
                    {periodic[periodTab].careerAr}
                  </p>
                  <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                    <strong style={{ color: "var(--gold)" }}>عاطفياً: </strong>
                    {periodic[periodTab].loveAr}
                  </p>
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", paddingTop: "0.75rem", borderTop: "1px solid var(--hairline)" }}>
              <Link href={`/horoscope/${activeSign.slug}`} className="btn-primary">
                <span>ملف {activeSign.fullNameAr} الكامل</span>
                <ArrowLeft size={16} />
              </Link>
              <Link href={`/tools?sign=${activeSign.slug}#story-card`} className="btn-outline">
                <Star size={15} />
                <span>بطاقة مشاركة للستوري</span>
              </Link>
            </div>
          </div>

          {/* COLUMN 2 (Center): Live Interactive 360° Astronomical Ephemeris Wheel */}
          <div className="hero-col hero-col-wheel">
            <AstronomicalWheel
              planets={liveState.planets}
              activeSignSlug={activeSign.slug}
              onSelectSign={(slug) => {
                setSelectedSlug(slug);
                setPeriodTab("daily");
              }}
            />
          </div>

          {/* COLUMN 3 (Left in RTL): Live Lunar Telemetry, Score Rings & Golden Hours */}
          <div className="hero-col hero-col-telemetry">
            {/* Photorealistic Lunar Card */}
            <div className="lunar-card">
              <img src={assetPath("/images/lunar-macro.webp")} alt={liveState.lunar.phaseNameAr} width={72} height={72} className="lunar-photo" />
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--gold)", fontWeight: 600 }}>مؤشر القمر اللحظي</div>
                <div className="font-serif" style={{ fontSize: "1.2rem", fontWeight: 700, lineHeight: 1.3 }}>
                  {liveState.lunar.phaseNameAr}
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-secondary)", marginTop: "0.2rem" }}>
                  في برج {liveState.lunar.moonSignNameAr} · إضاءة {liveState.lunar.illuminationPct}%
                </div>
              </div>
            </div>

            {/* 4 Precision Golden Score Rings */}
            <div className="score-rings-grid">
              <ScoreRing label="المهنة" score={daily.scoreCareer} />
              <ScoreRing label="العاطفة" score={daily.scoreLove} />
              <ScoreRing label="المال" score={daily.scoreMoney} />
              <ScoreRing label="الصحة" score={daily.scoreHealth} />
            </div>

            {/* Golden Hours of Today */}
            <div>
              <div style={{ fontSize: "0.76rem", color: "var(--gold)", fontWeight: 600, marginBottom: "0.65rem" }}>
                الساعات الذهبية اليوم لـ {activeSign.fullNameAr}
              </div>
              <div className="golden-windows">
                {goldenWindows.map((win) => (
                  <div key={win.label} className="golden-row">
                    <div>
                      <div style={{ fontWeight: 600, color: "var(--ink-primary)" }}>{win.label}</div>
                      <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>{win.focus}</div>
                    </div>
                    <span
                      style={{
                        fontFamily: "ui-monospace, monospace",
                        fontSize: "0.74rem",
                        color: "var(--gold)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {win.range}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Lucky Number / Color / Best Match */}
            <div className="lucky-pills">
              <div className="lucky-cell">
                <span style={{ color: "var(--ink-muted)" }}>رقم الحظ</span>
                <span className="lucky-val">{daily.luckyNumber}</span>
              </div>
              <div className="lucky-cell">
                <span style={{ color: "var(--ink-muted)" }}>لون اليوم</span>
                <span className="lucky-val" style={{ fontSize: "0.78rem" }}>{daily.luckyColor}</span>
              </div>
              <Link
                href={`/compatibility/${activeSign.slug}-${daily.bestMatchSlug}`}
                className="lucky-cell"
                style={{ display: "block" }}
              >
                <span style={{ color: "var(--ink-muted)" }}>توافق اليوم</span>
                <span className="lucky-val">{bestMatchSign?.nameAr || "الميزان"}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Architectural 12-Sign Ribbon with Elemental Filters */}
        <div className="zodiac-ribbon-wrap">
          <div className="zodiac-filter-bar">
            <span style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
              اختر برجك لقراءة نصائح اليوم الفورية — أو صفِّ حسب العنصر:
            </span>
            <div className="element-filters">
              {(["الكل", "ناري", "ترابي", "هوائي", "مائي"] as const).map((el) => (
                <button
                  key={el}
                  type="button"
                  className={`filter-chip${elementFilter === el ? " active" : ""}`}
                  onClick={() => setElementFilter(el)}
                >
                  {el === "الكل" ? "الأبراج الـ 12" : `الأبراج الـ${el}ة`}
                </button>
              ))}
            </div>
          </div>

          <div
            className="zodiac-strip"
            style={{
              gridTemplateColumns:
                visibleSigns.length < 12 ? `repeat(${visibleSigns.length}, minmax(0, 1fr))` : undefined,
            }}
          >
            {visibleSigns.map((sign) => {
              const active = sign.slug === activeSign.slug;
              return (
                <button
                  key={sign.slug}
                  type="button"
                  className={`zodiac-tile${active ? " active" : ""}`}
                  onClick={() => {
                    triggerHaptic("light");
                    setSelectedSlug(sign.slug);
                    setPeriodTab("daily");
                  }}
                >
                  <img
                    src={assetPath(getZodiacImage(sign.slug, theme))}
                    alt={sign.fullNameAr}
                    className="zodiac-mini-avatar"
                    loading="lazy"
                  />
                  <span className="zodiac-name">{sign.nameAr}</span>
                  <span className="zodiac-element-tag">{sign.element}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
