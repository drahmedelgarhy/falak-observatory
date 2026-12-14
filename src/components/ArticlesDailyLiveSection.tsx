"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getPublishingWindow } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import {
  getAutoPublishedDailySignArticles,
  getAutoPublishedGeneralArticles,
  getDailyAutoPublishingStats,
} from "@/lib/free-article-engine";

interface ArticlesDailyLiveSectionProps {
  initialDateIso: string;
}

export function ArticlesDailyLiveSection({ initialDateIso }: ArticlesDailyLiveSectionProps) {
  const [activeDateIso, setActiveDateIso] = useState(initialDateIso);

  useEffect(() => {
    setActiveDateIso(getPublishingWindow(new Date()).activeHeadlineDateIso);
  }, []);

  const stats = getDailyAutoPublishingStats(activeDateIso);
  const autoGeneralArticles = getAutoPublishedGeneralArticles(activeDateIso);
  const dailySignArticles = getAutoPublishedDailySignArticles(activeDateIso);

  return (
    <>
      {/* Section 1: Daily Auto-Published General Zodiac Articles (+2 Permanent Articles/Day) */}
      <section style={{ marginTop: "1.75rem" }}>
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">نمو أرشيفي دائم · +2 مقالتان عامتان كل يوم</span>
            <h2 className="section-title">أحدث المقالات العامة المنشورة تلقائياً عن الأبراج</h2>
          </div>
          <span className="tag-pill tag-pill-gold">
            منشور حتى الآن: {stats.totalGeneralPublishedToDate} من {stats.totalBlueprintCapacity.toLocaleString("ar-EG")} موضوع
          </span>
        </div>
        <div className="hairline-grid-3">
          {autoGeneralArticles.slice(0, 12).map((art) => (
            <Link key={art.slug} href={`/articles/${art.slug}`} className="hairline-cell" style={{ padding: 0 }}>
              <div
                className="photo-frame"
                style={{ aspectRatio: "16 / 10", border: "none", borderBottom: "1px solid var(--hairline)" }}
              >
                <img src={assetPath(art.coverImage)} alt={art.titleAr} />
              </div>
              <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <span className="tag-pill tag-pill-gold">{art.categoryLabelAr}</span>
                  <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>{art.wordCount} كلمة</span>
                </div>
                <h3 className="font-serif" style={{ fontSize: "1.18rem", lineHeight: 1.4, fontWeight: 700 }}>
                  {art.titleAr}
                </h3>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", lineHeight: 1.65 }}>
                  {art.quickAnswerAr.slice(0, 135)}...
                </p>
                <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)", marginTop: "0.25rem" }}>
                  نشر تلقائي · {art.dateArabic}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 2: 12 Dedicated Individual Daily Zodiac Articles */}
      <section style={{ marginTop: "3rem" }}>
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">12 مقالة يومية منفردة · {stats.activeDateArabic}</span>
            <h2 className="section-title">مقالة يومية مخصصة لكل برج (+750 كلمة)</h2>
          </div>
          <Link href="/daily-horoscopes" className="btn-outline btn-sm">
            قراءة المقال الشامل للأبراج الـ 12
          </Link>
        </div>
        <div className="hairline-grid-3">
          {dailySignArticles.map((art) => (
            <Link key={art.slug} href={`/articles/${art.slug}`} className="hairline-cell">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                <span className="tag-pill tag-pill-gold">{art.categoryLabelAr}</span>
                <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>{art.wordCount} كلمة</span>
              </div>
              <strong className="font-serif" style={{ fontSize: "1.14rem", lineHeight: 1.45, marginTop: "0.35rem" }}>
                {art.titleAr}
              </strong>
              <p style={{ fontSize: "0.83rem", color: "var(--ink-secondary)", lineHeight: 1.65 }}>
                {art.quickAnswerAr.slice(0, 125)}...
              </p>
              <span style={{ fontSize: "0.74rem", color: "var(--gold)", fontWeight: 600 }}>اقرأ المقال الكامل ←</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
