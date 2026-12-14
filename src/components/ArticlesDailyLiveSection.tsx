"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getPublishingWindow } from "@/lib/abrag-config";
import { getAutoPublishedDailySignArticles } from "@/lib/free-article-engine";

interface ArticlesDailyLiveSectionProps {
  initialDateIso: string;
}

export function ArticlesDailyLiveSection({ initialDateIso }: ArticlesDailyLiveSectionProps) {
  const [activeDateIso, setActiveDateIso] = useState(initialDateIso);

  useEffect(() => {
    setActiveDateIso(getPublishingWindow(new Date()).activeHeadlineDateIso);
  }, []);

  const dailySignArticles = getAutoPublishedDailySignArticles(activeDateIso);
  const activeDateArabic = dailySignArticles[0]?.dateArabic || "";

  return (
    <section style={{ marginTop: "3rem" }}>
      <div className="section-header-bar">
        <div>
          <span className="eyebrow">12 مقالة يومية منفردة · {activeDateArabic}</span>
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
  );
}
