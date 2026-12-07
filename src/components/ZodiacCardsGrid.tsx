"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { DailyHoroscopeRecord, ZODIAC_SIGNS, ZodiacElement, getZodiacImage } from "@/data/zodiac";
import { assetPath } from "@/lib/asset-path";
import { triggerHaptic } from "@/lib/native-bridge";

interface ZodiacCardsGridProps {
  todayDateArabic: string;
  tomorrowDateArabic: string;
  todayHoroscopes: DailyHoroscopeRecord[];
  tomorrowHoroscopes: DailyHoroscopeRecord[];
  isTomorrowPublished: boolean;
  nextPublishLabelAr: string;
  wordCountMap: Record<string, number>;
}

export function ZodiacCardsGrid({
  todayDateArabic,
  tomorrowDateArabic,
  todayHoroscopes,
  tomorrowHoroscopes,
  isTomorrowPublished,
  nextPublishLabelAr,
  wordCountMap,
}: ZodiacCardsGridProps) {
  const [dayMode, setDayMode] = useState<"today" | "tomorrow">(isTomorrowPublished ? "tomorrow" : "today");
  const [elementFilter, setElementFilter] = useState<"الكل" | ZodiacElement>("الكل");

  const activeHoroscopes = dayMode === "tomorrow" ? tomorrowHoroscopes : todayHoroscopes;
  const activeDateLabel = dayMode === "tomorrow" ? tomorrowDateArabic : todayDateArabic;

  const visibleSigns =
    elementFilter === "الكل" ? ZODIAC_SIGNS : ZODIAC_SIGNS.filter((s) => s.element === elementFilter);

  return (
    <section className="arch-section" id="zodiac-3d-cards">
      <div className="container">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-rule" />
              كروت الأبراج اليومية · 3D ANIME EDITION · abrag.net
            </span>
            <h2 className="section-title">اختر برجك لقراءة مقالة اليوم الكاملة (+750 كلمة)</h2>
            <p className="section-subtitle">
              اضغط على أي كارت برج للدخول إلى واجهة التحديث اليومي الكاملة (العاطفة، المال، العمل، الصحة، الصفات والأسرار) — محتوى ترفيهي ونصائح عملية قوية بدون أي تنبؤ مستقبلي.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", alignItems: "flex-end" }}>
            <span className="zero-prediction-pill">
              <ShieldCheck size={14} />
              <span>ترفيه ونصائح عملية قوية · 0% تنبؤ مستقبلي</span>
            </span>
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
                اليوم ({todayDateArabic})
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
                أبراج الغد — نشر 10 مساءً ({tomorrowDateArabic})
              </button>
            </div>
          </div>
        </div>

        {/* Auto-10PM Status + Element Filter Strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
            marginBottom: "1.4rem",
            padding: "0.85rem 1.2rem",
            borderRadius: "20px",
            background: "var(--bg-surface)",
            border: "1px solid var(--hairline)",
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
            <Sparkles size={15} style={{ color: "var(--gold)" }} />
            <span>{nextPublishLabelAr}</span>
          </div>

          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {(["الكل", "ناري", "ترابي", "هوائي", "مائي"] as const).map((el) => (
              <button
                key={el}
                type="button"
                className={`filter-chip${elementFilter === el ? " active" : ""}`}
                onClick={() => setElementFilter(el)}
              >
                {el === "الكل" ? "كل الأبراج (12)" : `أبراج ${el}ة`}
              </button>
            ))}
          </div>
        </div>

        {/* 12 Rounded 3D Anime Zodiac Cards */}
        <div className="zodiac-anime-grid">
          {visibleSigns.map((sign) => {
            const h = activeHoroscopes.find((item) => item.signSlug === sign.slug) || activeHoroscopes[0];
            const wc = wordCountMap[sign.slug] || 820;

            return (
              <Link
                key={sign.slug}
                href={`/horoscope/${sign.slug}${dayMode === "tomorrow" ? "?day=tomorrow" : ""}`}
                className="zodiac-anime-card"
                onClick={() => triggerHaptic("light")}
              >
                <div className="zodiac-anime-top">
                  <img
                    src={assetPath(getZodiacImage(sign.slug))}
                    alt={`أيقونة ${sign.fullNameAr} 3D Anime`}
                    className="zodiac-anime-avatar"
                    loading="lazy"
                  />
                  <div style={{ minWidth: 0 }}>
                    <span className="tag-pill tag-pill-gold" style={{ fontSize: "0.68rem", marginBottom: "0.3rem" }}>
                      {sign.element} · {sign.rulingPlanetAr}
                    </span>
                    <h3 className="font-serif" style={{ fontSize: "1.28rem", fontWeight: 800, lineHeight: 1.2 }}>
                      {sign.fullNameAr}
                    </h3>
                    <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)", marginTop: "0.15rem" }}>
                      {sign.dateRangeAr}
                    </div>
                  </div>
                </div>

                <p
                  style={{
                    fontSize: "0.86rem",
                    fontWeight: 700,
                    color: "var(--gold-bright)",
                    lineHeight: 1.45,
                  }}
                >
                  «{h.headline}»
                </p>

                <p
                  style={{
                    fontSize: "0.82rem",
                    color: "var(--ink-secondary)",
                    lineHeight: 1.65,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {h.generalText}
                </p>

                {/* Daily 4 Aspects Snapshot */}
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
                  <span>
                    اقرأ المقالة الكاملة ({wc} كلمة)
                  </span>
                  <ArrowLeft size={15} />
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
