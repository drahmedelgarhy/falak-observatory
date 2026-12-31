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
  const featuredGeneral = autoGeneralArticles.slice(0, 12);
  const archiveGeneral = autoGeneralArticles.slice(12);
  const archiveByCategory = archiveGeneral.reduce<Record<string, typeof archiveGeneral>>((acc, item) => {
    const key = item.categoryLabelAr || "أدلة الأبراج";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
  const dailySignArticles = getAutoPublishedDailySignArticles(activeDateIso);

  return (
    <>
      {/* Section 1: Featured Guides + Structured Archive Navigation (Zero Orphan Articles) */}
      <section style={{ marginTop: "1.75rem" }}>
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">أدلة الشخصيات والأبراج · مكتبة أبراج</span>
            <h2 className="section-title">أحدث مقالات الأبراج والشخصيات</h2>
          </div>
          <span className="tag-pill tag-pill-gold">
            {autoGeneralArticles.length} دليلاً تحريرياً
          </span>
        </div>
        <div className="hairline-grid-3">
          {featuredGeneral.map((art) => (
            <Link key={art.slug} href={`/articles/${art.slug}`} className="hairline-cell" style={{ padding: 0 }}>
              <div
                className="photo-frame"
                style={{ aspectRatio: "16 / 10", border: "none", borderBottom: "1px solid var(--hairline)" }}
              >
                <img src={assetPath(art.coverImage)} alt={art.titleAr} loading="lazy" />
              </div>
              <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <span className="tag-pill tag-pill-gold">{art.categoryLabelAr}</span>
                  <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>{art.dateArabic}</span>
                </div>
                <h3 className="font-serif" style={{ fontSize: "1.18rem", lineHeight: 1.4, fontWeight: 700 }}>
                  {art.titleAr}
                </h3>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", lineHeight: 1.65 }}>
                  {art.quickAnswerAr.slice(0, 135)}...
                </p>
                <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)", marginTop: "0.25rem" }}>
                  هيئة التحرير · {art.dateArabic}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Structured Archive Index ensuring every published guide article is internally linked & crawlable */}
        {archiveGeneral.length > 0 && (
          <nav
            aria-label="أرشيف أدلة الأبراج والشخصيات"
            style={{
              marginTop: "2rem",
              padding: "1.4rem",
              borderRadius: "20px",
              border: "1px solid var(--hairline)",
              background: "var(--bg-surface)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              <div>
                <span className="eyebrow" style={{ margin: 0 }}>فهرس المكتبة الكامل</span>
                <h3 className="font-serif" style={{ fontSize: "1.25rem", margin: "0.25rem 0 0" }}>
                  أرشيف أدلة الأبراج والشخصيات ({archiveGeneral.length} دليلاً إضافياً)
                </h3>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.25rem" }}>
              {Object.entries(archiveByCategory).map(([groupLabel, items]) => (
                <div key={groupLabel}>
                  <h4 style={{ fontSize: "0.95rem", color: "var(--gold)", margin: "0 0 0.6rem", fontWeight: 700 }}>
                    {groupLabel} ({items.length})
                  </h4>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                    {items.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/articles/${item.slug}`}
                          style={{
                            fontSize: "0.86rem",
                            color: "var(--ink-secondary)",
                            lineHeight: 1.5,
                            display: "inline-block",
                          }}
                        >
                          {item.titleAr}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        )}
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
