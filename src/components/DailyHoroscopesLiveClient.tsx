"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { ZODIAC_SIGNS, getZodiacImage } from "@/data/zodiac";
import {
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  getPublishingWindow,
} from "@/lib/abrag-config";
import { buildDailyRoundupArticle } from "@/lib/free-article-engine";
import { assetPath } from "@/lib/asset-path";
import { useFalakTheme } from "./ThemeProvider";

interface DailyHoroscopesLiveClientProps {
  initialTodayIso: string;
  initialTomorrowIso: string;
  initialIsTomorrowPublished: boolean;
}

export function DailyHoroscopesLiveClient({
  initialTodayIso,
  initialTomorrowIso,
  initialIsTomorrowPublished,
}: DailyHoroscopesLiveClientProps) {
  const { theme } = useFalakTheme();
  const [windowState, setWindowState] = useState(() => ({
    todayIso: initialTodayIso,
    tomorrowIso: initialTomorrowIso,
    isTomorrowPublished: initialIsTomorrowPublished,
  }));
  const [dayMode, setDayMode] = useState<"today" | "tomorrow">(
    initialIsTomorrowPublished ? "tomorrow" : "today"
  );

  useEffect(() => {
    const live = getPublishingWindow(new Date());
    setWindowState({
      todayIso: live.todayIso,
      tomorrowIso: live.tomorrowIso,
      isTomorrowPublished: live.isTomorrowPublished,
    });
    setDayMode(live.isTomorrowPublished ? "tomorrow" : "today");
  }, []);

  const todayRoundup = buildDailyRoundupArticle(windowState.todayIso);
  const tomorrowRoundup = buildDailyRoundupArticle(windowState.tomorrowIso);
  const activeRoundup = dayMode === "tomorrow" ? tomorrowRoundup : todayRoundup;

  const scheduleNotice = windowState.isTomorrowPublished
    ? `تم نشر مقالات الغد (${tomorrowRoundup.dateArabic}) تلقائياً الساعة 10:00 مساءً`
    : `تُنشر مقالات الغد (${tomorrowRoundup.dateArabic}) تلقائياً اليوم الساعة 10:00 مساءً بتوقيت القاهرة`;

  return (
    <>
      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            النشر التلقائي اليومي الساعة 10:00 مساءً · {BRAND_DOMAIN}
          </span>
          <h1 className="section-title">{activeRoundup.titleAr}</h1>
          <p className="section-subtitle">{scheduleNotice}</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
          <span className="zero-prediction-pill">
            <ShieldCheck size={14} />
            <span>{activeRoundup.wordCount} كلمة · 0% تنبؤ مستقبلي</span>
          </span>
          <Link href="/community" className="btn-outline btn-sm">
            <Clock size={14} /> شارك برجك في المجتمع
          </Link>
        </div>
      </div>

      {/* Interactive Day Switcher matching Today & Nightly 10 PM Tomorrow edition */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <button
          type="button"
          className={`filter-chip${dayMode === "today" ? " active" : ""}`}
          onClick={() => setDayMode("today")}
        >
          <Calendar size={13} style={{ display: "inline", marginInlineEnd: "0.35rem" }} />
          اليوم ({todayRoundup.dateArabic})
        </button>
        <button
          type="button"
          className={`filter-chip${dayMode === "tomorrow" ? " active" : ""}`}
          onClick={() => setDayMode("tomorrow")}
        >
          <Clock size={13} style={{ display: "inline", marginInlineEnd: "0.35rem" }} />
          إصدار الغد — الساعة 10 مساءً ({tomorrowRoundup.dateArabic})
        </button>
      </div>

      <div className="quick-answer-box">
        <span className="quick-answer-label">
          الخلاصة السريعة · {activeRoundup.dateArabic}
        </span>
        <p className="quick-answer-text">{activeRoundup.quickAnswerAr}</p>
      </div>

      <article
        className="editorial-pane prose-editorial"
        style={{ marginTop: "1.5rem", padding: "clamp(1.25rem, 3vw, 2.5rem)" }}
      >
        <div className="photo-frame" style={{ aspectRatio: "16 / 9", maxHeight: "460px", marginBottom: "1.75rem" }}>
          <img
            src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)}
            alt={activeRoundup.titleAr}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div className="photo-overlay-caption">
            <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
              نشرة {activeRoundup.dateArabic} · {BRAND_DOMAIN}
            </span>
            <h2 style={{ margin: "0.4rem 0 0", color: "#fff" }}>
              ملف اليوم ({todayRoundup.dateArabic}) + إصدار الغد ({tomorrowRoundup.dateArabic})
            </h2>
          </div>
        </div>

        {/* 12 Direct Daily Article Cards linked to /articles/daily-[sign]-[YYYY-MM-DD]/ */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(215px, 1fr))",
            gap: "0.85rem",
            marginBottom: "2rem",
          }}
        >
          {ZODIAC_SIGNS.map((sign) => (
            <div
              key={sign.slug}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                padding: "0.85rem 0.95rem",
                borderRadius: "18px",
                background: "var(--bg-canvas)",
                border: "1px solid var(--hairline)",
              }}
            >
              <Link
                href={`/articles/daily-${sign.slug}-${activeRoundup.dateIso}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.7rem",
                }}
              >
                <img
                  src={assetPath(getZodiacImage(sign.slug, theme))}
                  alt={sign.fullNameAr}
                  style={{ width: "44px", height: "44px", borderRadius: "12px", objectFit: "cover", flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: "0.95rem", display: "block" }}>{sign.fullNameAr}</strong>
                  <span style={{ fontSize: "0.74rem", color: "var(--gold)", fontWeight: 600 }}>
                    مقالة حظك اليوم ({activeRoundup.dateArabic}) ←
                  </span>
                </div>
              </Link>
              <Link
                href={`/horoscope/${sign.slug}`}
                style={{
                  fontSize: "0.72rem",
                  color: "var(--ink-muted)",
                  borderTop: "1px solid var(--hairline)",
                  paddingTop: "0.4rem",
                }}
              >
                موسوعة صفات وأسرار {sign.nameAr} الكاملة
              </Link>
            </div>
          ))}
        </div>

        {activeRoundup.sections.map((sec) => (
          <section key={sec.heading} style={{ marginBottom: "1.35rem" }}>
            <h2 style={{ color: "var(--gold-bright)", fontSize: "1.38rem" }}>{sec.heading}</h2>
            <p>{sec.body}</p>
          </section>
        ))}

        <div
          style={{
            padding: "1.25rem",
            borderRadius: "20px",
            background: "var(--bg-canvas)",
            border: "1px solid var(--hairline-strong)",
            marginTop: "1.5rem",
          }}
        >
          <h3 className="font-serif" style={{ color: "var(--gold)", marginBottom: "0.65rem" }}>
            كيف تستفيد يومياً من {BRAND_NAME_AR}؟
          </h3>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {activeRoundup.actionChecklist.map((c) => (
              <li
                key={c}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.92rem",
                  color: "var(--ink-secondary)",
                }}
              >
                <CheckCircle2 size={16} style={{ color: "var(--emerald)", flexShrink: 0 }} />
                <span>{c}</span>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: "1rem", display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <Link href="/articles" className="btn-outline btn-sm">
              <span>مجلة المقالات اليومية (15 مقالاً/يوم)</span>
            </Link>
            <Link href="/" className="btn-primary btn-sm">
              <span>العودة لكروت الأبراج الـ 12</span>
              <ArrowLeft size={14} />
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
