"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { DailyHoroscopeRecord, ZodiacSign, buildDailyHoroscope } from "@/data/zodiac";
import { formatArabicFullDate, getPublishingWindow } from "@/lib/abrag-config";

interface SignDailySummaryCardProps {
  sign: ZodiacSign;
  initialTodayDaily: DailyHoroscopeRecord;
  initialTomorrowDaily: DailyHoroscopeRecord;
  initialDateIso: string;
  initialIsTomorrow: boolean;
}

/**
 * Concise (~120-160 word) evergreen-page daily summary card for /horoscope/[sign]/.
 * Syncs cleanly to Africa/Cairo timezone client-side (preventing yesterday/tomorrow drift)
 * and directs readers to the dedicated full reading at /daily-horoscopes/[sign]/.
 */
export function SignDailySummaryCard({
  sign,
  initialTodayDaily,
  initialTomorrowDaily,
  initialDateIso,
  initialIsTomorrow,
}: SignDailySummaryCardProps) {
  const [live, setLive] = useState(() => ({
    daily: initialIsTomorrow ? initialTomorrowDaily : initialTodayDaily,
    dateArabic: formatArabicFullDate(initialDateIso),
    isTomorrow: initialIsTomorrow,
  }));

  useEffect(() => {
    const win = getPublishingWindow(new Date());
    const targetIso = win.activeHeadlineDateIso;
    const nextDaily = buildDailyHoroscope(sign.slug, targetIso);
    setLive({
      daily: nextDaily,
      dateArabic: win.activeHeadlineDateArabic,
      isTomorrow: win.isTomorrowPublished,
    });
  }, [sign.slug]);

  const { daily, dateArabic, isTomorrow } = live;
  const indicators = [
    { label: "العمل والإنتاجية", value: daily.scoreCareer },
    { label: "العاطفة والتواصل", value: daily.scoreLove },
    { label: "المال والتنظيم", value: daily.scoreMoney },
    { label: "الصحة والنشاط", value: daily.scoreHealth },
  ];

  return (
    <div className="editorial-split-2" style={{ marginTop: "1rem" }}>
      <div className="editorial-pane" style={{ justifyContent: "space-between", gap: "0.95rem" }}>
        <div>
          <span className="eyebrow" style={{ marginBottom: "0.4rem" }}>
            <Calendar size={13} />
            {isTomorrow ? "إصدار الغد (10 مساءً بتوقيت القاهرة)" : "ملخص حظك اليوم"} · {dateArabic}
          </span>
          <h3 className="font-serif" style={{ fontSize: "1.35rem", lineHeight: 1.35, margin: "0.2rem 0 0.6rem" }}>
            {sign.fullNameAr} اليوم: «{daily.headline}»
          </h3>
          <p style={{ fontSize: "0.93rem", color: "var(--ink-secondary)", lineHeight: 1.8, margin: 0 }}>
            {daily.generalText}
          </p>
        </div>

        <blockquote className="advice-quote" style={{ margin: 0 }}>
          <strong style={{ color: "var(--gold)", display: "block", fontSize: "0.82rem", fontStyle: "normal" }}>
            خلاصة التوجيه اليومي لمواليد {sign.nameAr}
          </strong>
          {daily.advice}
        </blockquote>

        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", alignItems: "center" }}>
          <Link href={`/daily-horoscopes/${sign.slug}`} className="btn-primary">
            <span>اقرأ حظك اليوم لـ {sign.fullNameAr} كاملاً</span>
            <ArrowLeft size={15} />
          </Link>
          <Link href={`/daily-horoscopes/${sign.slug}?day=tomorrow`} className="btn-outline btn-sm">
            <Clock size={14} />
            <span>قراءة الغد</span>
          </Link>
        </div>
      </div>

      <div className="editorial-pane" style={{ justifyContent: "space-between", gap: "1rem" }}>
        <div>
          <span className="eyebrow" style={{ marginBottom: "0.65rem" }}>
            مؤشرات طاقة {sign.fullNameAr} اليوم ({dateArabic})
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {indicators.map((item) => (
              <div key={item.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.3rem" }}>
                  <span>{item.label}</span>
                  <strong style={{ color: "var(--gold)" }}>{item.value}%</strong>
                </div>
                <div className="metric-bar-track" style={{ borderRadius: "9999px", overflow: "hidden" }}>
                  <div className="metric-bar-fill" style={{ width: `${item.value}%`, borderRadius: "9999px" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.75rem" }}>
          <div style={{ padding: "0.8rem", borderRadius: "14px", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
            <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>لون الإلهام اليوم</div>
            <strong style={{ color: "var(--gold)", fontSize: "0.92rem" }}>{daily.luckyColor}</strong>
          </div>
          <div style={{ padding: "0.8rem", borderRadius: "14px", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
            <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>رقم التحفيز اليوم</div>
            <strong style={{ color: "var(--gold)", fontSize: "0.92rem" }}>{daily.luckyNumber}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
