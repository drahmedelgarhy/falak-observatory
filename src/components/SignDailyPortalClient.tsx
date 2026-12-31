"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, Clock, Heart, Briefcase, Wallet, Activity, ShieldCheck } from "lucide-react";
import { DailyHoroscopeRecord, ZodiacSign, buildDailyHoroscope, getZodiacImage } from "@/data/zodiac";
import { GeneratedLongArticle, buildFullDailyZodiacArticle } from "@/lib/free-article-engine";
import { getPublishingWindow } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { triggerHaptic } from "@/lib/native-bridge";
import { BookmarkButton } from "./BookmarkButton";
import { useFalakTheme } from "./ThemeProvider";

interface SignDailyPortalClientProps {
  sign: ZodiacSign;
  todayDaily: DailyHoroscopeRecord;
  tomorrowDaily: DailyHoroscopeRecord;
  todayArticle: GeneratedLongArticle;
  tomorrowArticle: GeneratedLongArticle;
  defaultTomorrow: boolean;
  nextPublishLabelAr: string;
  hideQuickAnswer?: boolean;
  bookmarkHref?: string;
}

export function SignDailyPortalClient({
  sign,
  todayDaily,
  tomorrowDaily,
  todayArticle,
  tomorrowArticle,
  defaultTomorrow,
  nextPublishLabelAr,
  hideQuickAnswer = false,
  bookmarkHref,
}: SignDailyPortalClientProps) {
  const { theme } = useFalakTheme();
  const [livePortal, setLivePortal] = useState(() => ({
    todayDaily,
    tomorrowDaily,
    todayArticle,
    tomorrowArticle,
    nextPublishLabelAr,
  }));
  const [dayMode, setDayMode] = useState<"today" | "tomorrow">(defaultTomorrow ? "tomorrow" : "today");

  useEffect(() => {
    const win = getPublishingWindow(new Date());
    const hasTomorrowParam =
      typeof window !== "undefined" && new URLSearchParams(window.location.search).get("day") === "tomorrow";

    if (win.todayIso !== todayDaily.dateIso || win.isTomorrowPublished !== defaultTomorrow) {
      setLivePortal({
        todayDaily: buildDailyHoroscope(sign.slug, win.todayIso),
        tomorrowDaily: buildDailyHoroscope(sign.slug, win.tomorrowIso),
        todayArticle: buildFullDailyZodiacArticle(sign.slug, win.todayIso),
        tomorrowArticle: buildFullDailyZodiacArticle(sign.slug, win.tomorrowIso),
        nextPublishLabelAr: win.nextPublishLabelAr,
      });
    }
    // Always sync dayMode to Egypt local time (Africa/Cairo) so builds from 10 PM never get stuck on tomorrow the next morning
    setDayMode(hasTomorrowParam || win.isTomorrowPublished ? "tomorrow" : "today");
  }, [sign.slug, todayDaily.dateIso, defaultTomorrow]);

  const daily = dayMode === "tomorrow" ? livePortal.tomorrowDaily : livePortal.todayDaily;
  const article = dayMode === "tomorrow" ? livePortal.tomorrowArticle : livePortal.todayArticle;

  return (
    <div>
      {/* Today vs Tomorrow (10:00 PM Scheduled) Switcher Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          padding: "0.95rem 1.25rem",
          borderRadius: "24px",
          background: "var(--bg-surface)",
          border: "1px solid var(--hairline-strong)",
          marginBottom: "1.25rem",
        }}
      >
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`filter-chip${dayMode === "today" ? " active" : ""}`}
            onClick={() => {
              triggerHaptic("light");
              setDayMode("today");
            }}
          >
            <Calendar size={14} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
            حظك اليوم ({livePortal.todayArticle.dateArabic})
          </button>
          <button
            type="button"
            className={`filter-chip${dayMode === "tomorrow" ? " active" : ""}`}
            onClick={() => {
              triggerHaptic("light");
              setDayMode("tomorrow");
            }}
          >
            <Clock size={14} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
            مقالة الغد — نشر 10 مساءً ({livePortal.tomorrowArticle.dateArabic})
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap" }}>
          <span className="zero-prediction-pill">
            <ShieldCheck size={14} />
            <span>{article.wordCount} كلمة · 0% تنبؤ مستقبلي</span>
          </span>
          <BookmarkButton
            href={bookmarkHref || `/daily-horoscopes/${sign.slug}`}
            title={`${sign.fullNameAr} — ${article.dateArabic}`}
            category="حظك اليوم"
          />
        </div>
      </div>

      {/* GEO Front-Loaded Quick Answer Box (omitted when parent page already renders it) */}
      {!hideQuickAnswer && (
        <div className="quick-answer-box">
          <span className="quick-answer-label">
            الخلاصة السريعة · {sign.fullNameAr} ({article.dateArabic})
          </span>
          <p className="quick-answer-text">{article.quickAnswerAr}</p>
        </div>
      )}

      {/* Interactive Daily Sign Dashboard (3D Sculpted Medallion + Live Daily Scores) */}
      <div className="editorial-split-2" style={{ marginTop: "1.25rem" }}>
        <div className="editorial-pane">
          <div style={{ display: "flex", alignItems: "center", gap: "1.1rem", flexWrap: "wrap" }}>
            <img
              src={assetPath(getZodiacImage(sign.slug, theme))}
              alt={`ميدالية ${sign.fullNameAr} 3D`}
              style={{
                width: "104px",
                height: "104px",
                borderRadius: "50%",
                objectFit: "contain",
                filter:
                  theme === "obsidian"
                    ? "drop-shadow(0 12px 24px rgba(0, 0, 0, 0.72))"
                    : "drop-shadow(0 12px 24px rgba(4, 12, 32, 0.45))",
              }}
            />
            <div style={{ flex: 1, minWidth: "200px" }}>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                {dayMode === "tomorrow" ? "إصدار الساعة 10 مساءً لليوم التالي" : "التحديث اليومي الكامل"} · {article.dateArabic}
              </span>
              <h2 className="font-serif" style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.25rem)", lineHeight: 1.25, marginTop: "0.25rem", marginBottom: 0 }}>
                {article.titleAr}
              </h2>
            </div>
          </div>

          <p className="forecast-headline" style={{ marginTop: "0.75rem" }}>
            «{daily.headline}»
          </p>
          <p className="forecast-copy">{daily.generalText}</p>

          <blockquote className="advice-quote">
            <strong style={{ color: "var(--gold)", display: "block", fontSize: "0.84rem", fontStyle: "normal" }}>
              نصيحة اليوم الذهبية لـ {sign.fullNameAr}
            </strong>
            {daily.advice}
          </blockquote>
        </div>

        <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.85rem" }}>
            <div style={{ padding: "0.95rem", borderRadius: "18px", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>تواريخ الميلاد</div>
              <strong style={{ color: "var(--gold)" }}>{sign.dateRangeAr}</strong>
            </div>
            <div style={{ padding: "0.95rem", borderRadius: "18px", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>العنصر والطبيعة</div>
              <strong>{sign.element} · {sign.modalityAr}</strong>
            </div>
            <div style={{ padding: "0.95rem", borderRadius: "18px", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>لون ورقم الإلهام</div>
              <strong style={{ color: "var(--gold)" }}>{daily.luckyColor} · {daily.luckyNumber}</strong>
            </div>
            <div style={{ padding: "0.95rem", borderRadius: "18px", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>حالة النشر التلقائي</div>
              <strong style={{ fontSize: "0.84rem" }}>محدّث يومياً 10 مساءً</strong>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "0.75rem" }}>
            {[
              { label: "العمل والإنتاجية", v: daily.scoreCareer },
              { label: "العاطفة والتواصل", v: daily.scoreLove },
              { label: "المال والتنظيم", v: daily.scoreMoney },
              { label: "الصحة والنشاط", v: daily.scoreHealth },
            ].map((m) => (
              <div key={m.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", marginBottom: "0.3rem" }}>
                  <span>{m.label}</span>
                  <strong style={{ color: "var(--gold)" }}>{m.v}%</strong>
                </div>
                <div className="metric-bar-track" style={{ borderRadius: "9999px", overflow: "hidden" }}>
                  <div className="metric-bar-fill" style={{ width: `${m.v}%`, borderRadius: "9999px" }} />
                </div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "0.5rem" }}>
            <Clock size={13} style={{ display: "inline", color: "var(--gold)", marginInlineEnd: "0.3rem" }} />
            {livePortal.nextPublishLabelAr}
          </div>
        </div>
      </div>

      {/* 4 Daily Interactive Aspect Cards: Love / Career / Money / Health */}
      <div className="hairline-grid-4" style={{ marginTop: "1.5rem" }}>
        <div className="hairline-cell">
          <span className="eyebrow">
            <Heart size={15} /> العاطفة والعلاقات
          </span>
          <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.8 }}>{daily.loveText}</p>
        </div>
        <div className="hairline-cell">
          <span className="eyebrow">
            <Briefcase size={15} /> العمل والمهنة
          </span>
          <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.8 }}>{daily.careerText}</p>
        </div>
        <div className="hairline-cell">
          <span className="eyebrow">
            <Wallet size={15} /> المال والميزانية
          </span>
          <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.8 }}>{daily.moneyText}</p>
        </div>
        <div className="hairline-cell">
          <span className="eyebrow">
            <Activity size={15} /> الصحة والنشاط
          </span>
          <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.8 }}>{daily.healthText}</p>
        </div>
      </div>

      {/* FULL LONG-FORM DAILY ARTICLE (>= 750 WORDS) WITH UNIFIED PROFESSIONAL LIBRARY COVER */}
      <article
        className="editorial-pane prose-editorial"
        style={{
          marginTop: "2rem",
          padding: "clamp(1.35rem, 3vw, 2.5rem)",
        }}
      >
        <div
          className="photo-frame"
          style={{ aspectRatio: "16 / 9", maxHeight: "440px", marginBottom: "1.6rem", position: "relative" }}
        >
          <img
            src={assetPath(article.coverImage)}
            alt={article.titleAr}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div className="photo-overlay-caption">
            <span className="tag-pill tag-pill-gold" style={{ width: "fit-content", marginBottom: "0.5rem" }}>
              {sign.fullNameAr} · {article.dateArabic}
            </span>
            <h2 style={{ margin: 0, color: "#ffffff", fontSize: "clamp(1.35rem, 2.4vw, 2rem)" }}>
              {article.titleAr}
            </h2>
            <span style={{ fontSize: "0.8rem", color: "#bae6fd", marginTop: "0.35rem" }}>
              {article.publishedRuleAr}
            </span>
          </div>
        </div>

        {article.sections.map((sec) => (
          <section key={sec.heading} style={{ marginBottom: "1.5rem" }}>
            <h2 style={{ color: "var(--gold-bright)", fontSize: "1.45rem", marginTop: "1.25rem" }}>
              {sec.heading}
            </h2>
            <p>{sec.body}</p>
          </section>
        ))}

        {/* Actionable Daily Checklist */}
        <div
          style={{
            marginTop: "1.75rem",
            padding: "1.35rem",
            borderRadius: "22px",
            background: "var(--bg-canvas)",
            border: "1px solid var(--hairline-strong)",
          }}
        >
          <h3 className="font-serif" style={{ fontSize: "1.25rem", color: "var(--gold)", marginBottom: "0.8rem" }}>
            خطواتك العملية الـ 5 ليوم مثمر ({sign.fullNameAr})
          </h3>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            {article.actionChecklist.map((step) => (
              <li key={step} style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem", fontSize: "0.94rem", color: "var(--ink-secondary)" }}>
                <CheckCircle2 size={18} style={{ color: "var(--emerald)", flexShrink: 0, marginTop: "0.2rem" }} />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Sign-Specific Navigation CTA */}
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
          <Link href={`/horoscope/${sign.slug}`} className="btn-primary btn-sm">
            ملف وصفات {sign.fullNameAr} الكامل
          </Link>
          <Link href="/compatibility" className="btn-outline btn-sm">
            توافق {sign.fullNameAr} مع الأبراج
          </Link>
        </div>
      </article>
    </div>
  );
}
