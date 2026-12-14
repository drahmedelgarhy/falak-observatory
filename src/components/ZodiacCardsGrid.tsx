"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { DailyHoroscopeRecord, ZODIAC_SIGNS, ZodiacElement, buildDailyHoroscope, getZodiacImage } from "@/data/zodiac";
import { getPublishingWindow } from "@/lib/abrag-config";
import { buildFullDailyZodiacArticle } from "@/lib/free-article-engine";
import { assetPath } from "@/lib/asset-path";
import { triggerHaptic } from "@/lib/native-bridge";
import { useFalakTheme } from "./ThemeProvider";

interface ZodiacCardsGridProps {
  todayDateIso: string;
  tomorrowDateIso: string;
  todayDateArabic: string;
  tomorrowDateArabic: string;
  todayHoroscopes: DailyHoroscopeRecord[];
  tomorrowHoroscopes: DailyHoroscopeRecord[];
  isTomorrowPublished: boolean;
  nextPublishLabelAr: string;
  wordCountMap: Record<string, number>;
}

export function ZodiacCardsGrid({
  todayDateIso,
  tomorrowDateIso,
  todayDateArabic,
  tomorrowDateArabic,
  todayHoroscopes,
  tomorrowHoroscopes,
  isTomorrowPublished,
  nextPublishLabelAr,
  wordCountMap,
}: ZodiacCardsGridProps) {
  const { theme } = useFalakTheme();
  const [liveWindow, setLiveWindow] = useState({
    todayDateIso,
    tomorrowDateIso,
    todayDateArabic,
    tomorrowDateArabic,
    todayHoroscopes,
    tomorrowHoroscopes,
    isTomorrowPublished,
    nextPublishLabelAr,
    wordCountMap,
  });
  const [dayMode, setDayMode] = useState<"today" | "tomorrow">(isTomorrowPublished ? "tomorrow" : "today");
  const [elementFilter, setElementFilter] = useState<"الكل" | ZodiacElement>("الكل");

  useEffect(() => {
    const win = getPublishingWindow(new Date());
    if (win.todayIso !== todayDateIso || win.isTomorrowPublished !== isTomorrowPublished) {
      const nextToday = ZODIAC_SIGNS.map((s) => buildDailyHoroscope(s.slug, win.todayIso));
      const nextTomorrow = ZODIAC_SIGNS.map((s) => buildDailyHoroscope(s.slug, win.tomorrowIso));
      const nextCounts: Record<string, number> = {};
      for (const s of ZODIAC_SIGNS) {
        nextCounts[s.slug] = buildFullDailyZodiacArticle(s.slug, win.activeHeadlineDateIso).wordCount;
      }
      setLiveWindow({
        todayDateIso: win.todayIso,
        tomorrowDateIso: win.tomorrowIso,
        todayDateArabic: win.todayArabic,
        tomorrowDateArabic: win.tomorrowArabic,
        todayHoroscopes: nextToday,
        tomorrowHoroscopes: nextTomorrow,
        isTomorrowPublished: win.isTomorrowPublished,
        nextPublishLabelAr: win.nextPublishLabelAr,
        wordCountMap: nextCounts,
      });
      setDayMode(win.isTomorrowPublished ? "tomorrow" : "today");
    }
  }, [todayDateIso, isTomorrowPublished]);

  const activeHoroscopes = dayMode === "tomorrow" ? liveWindow.tomorrowHoroscopes : liveWindow.todayHoroscopes;
  const activeDateIso = dayMode === "tomorrow" ? liveWindow.tomorrowDateIso : liveWindow.todayDateIso;
  const activeDateLabel = dayMode === "tomorrow" ? liveWindow.tomorrowDateArabic : liveWindow.todayDateArabic;

  const visibleSigns =
    elementFilter === "الكل" ? ZODIAC_SIGNS : ZODIAC_SIGNS.filter((s) => s.element === elementFilter);

  return (
    <section className="arch-section" id="zodiac-3d-cards">
      <div className="container">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-rule" />
              بوابات الأبراج الاثني عشر · أبراج (abrag.net)
            </span>
            <h2 className="section-title">اختر برجك لقراءة المقالة اليومية الكاملة</h2>
            <p className="section-subtitle">
              مقالات حصرية متجددة يومياً (+945 كلمة لكل برج) في العاطفة والعمل والمال والصحة مع الصفات والعيوب والأسرار — نصائح ترفيهية وعملية قوية بدون تنبؤات مستقبلية.
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className={`filter-chip${dayMode === "today" ? " active" : ""}`}
              onClick={() => {
                triggerHaptic("light");
                setDayMode("today");
              }}
            >
              <Calendar size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
              اليوم ({liveWindow.todayDateArabic})
            </button>
            <button
              type="button"
              className={`filter-chip${dayMode === "tomorrow" ? " active" : ""}`}
              onClick={() => {
                triggerHaptic("light");
                setDayMode("tomorrow");
              }}
            >
              <Clock size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
              أبراج الغد — نشر 10 مساءً ({liveWindow.tomorrowDateArabic})
            </button>
          </div>
        </div>

        {/* Quiet Editorial Strip: Auto 10 PM Schedule + Element Filters */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
            marginBottom: "1.35rem",
            padding: "0.75rem 1.15rem",
            borderRadius: "14px",
            background: "var(--bg-surface)",
            border: "1px solid var(--hairline)",
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
            <Clock size={14} style={{ color: "var(--gold)" }} />
            <span>{liveWindow.nextPublishLabelAr}</span>
          </div>

          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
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

        {/* 12 Museum-Grade Sculpted 3D Medallion Zodiac Cards */}
        <div className="zodiac-anime-grid">
          {visibleSigns.map((sign) => {
            const h = activeHoroscopes.find((item) => item.signSlug === sign.slug) || activeHoroscopes[0];
            const wc = liveWindow.wordCountMap[sign.slug] || 950;

            return (
              <Link
                key={sign.slug}
                href={`/articles/daily-${sign.slug}-${activeDateIso}`}
                className="zodiac-anime-card"
                onClick={() => triggerHaptic("light")}
              >
                <div className="zodiac-anime-top">
                  <img
                    src={assetPath(getZodiacImage(sign.slug, theme))}
                    alt={`ميدالية ${sign.fullNameAr} 3D`}
                    className="zodiac-anime-avatar"
                    loading="lazy"
                  />
                  <div style={{ minWidth: 0 }}>
                    <span className="eyebrow" style={{ fontSize: "0.7rem", marginBottom: "0.2rem" }}>
                      {sign.element} · {sign.rulingPlanetAr}
                    </span>
                    <h3 className="font-serif" style={{ fontSize: "1.45rem", fontWeight: 700, lineHeight: 1.2 }}>
                      {sign.fullNameAr}
                    </h3>
                    <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)", marginTop: "0.15rem" }}>
                      {sign.dateRangeAr}
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--gold)", lineHeight: 1.45 }}>
                  «{h.headline}»
                </p>

                <p
                  style={{
                    fontSize: "0.82rem",
                    color: "var(--ink-secondary)",
                    lineHeight: 1.68,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {h.generalText}
                </p>

                <div className="zodiac-scores-row">
                  <div className="zodiac-score-pill">
                    <span>العمل</span>
                    <strong>{h.scoreCareer}%</strong>
                  </div>
                  <div className="zodiac-score-pill">
                    <span>العاطفة</span>
                    <strong>{h.scoreLove}%</strong>
                  </div>
                  <div className="zodiac-score-pill">
                    <span>المال</span>
                    <strong>{h.scoreMoney}%</strong>
                  </div>
                  <div className="zodiac-score-pill">
                    <span>الصحة</span>
                    <strong>{h.scoreHealth}%</strong>
                  </div>
                </div>

                <div className="zodiac-card-cta">
                  <span>الملف الشامل والمقالة ({wc} كلمة)</span>
                  <ArrowLeft size={14} />
                </div>
                <span style={{ fontSize: "0.68rem", color: "var(--ink-muted)", textAlign: "center" }}>
                  تحديث {activeDateLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
