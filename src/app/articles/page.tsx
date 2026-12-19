import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, CheckCircle2, Clock } from "lucide-react";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { assetPath } from "@/lib/asset-path";
import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { getGeneratedArticles } from "@/lib/db";
import {
  getDailyAutoPublishingStats,
} from "@/lib/free-article-engine";
import { ArticlesDailyLiveSection } from "@/components/ArticlesDailyLiveSection";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "مجلة أبراج — مقالات يومية في صفات الأبراج والعلاقات",
  description:
    "اقرأ أحدث المقالات اليومية في مجلة أبراج حول صفات وأسرار الأبراج الـ 12، توافق الشخصيات، ونصائح الحياة العملية بأسلوب ثقافي إيجابي.",
  alternates: {
    canonical: `${SITE_URL}/articles/`,
  },
};

export default function ArticlesIndexPage() {
  const stats = getDailyAutoPublishingStats();
  const generatedZodiac = getGeneratedArticles("zodiac", 24, 0);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `مجلة ${BRAND_NAME_AR} — مقالات يومية في صفات الأبراج والعلاقات`,
        url: `${SITE_URL}/articles/`,
        inLanguage: "ar",
        description:
          "اقرأ أحدث المقالات اليومية في مجلة أبراج حول صفات وأسرار الأبراج الـ 12 وتوافق الشخصيات.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "مجلة أبراج", item: `${SITE_URL}/articles/` },
        ],
      },
    ],
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={schema} />
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>مجلة {BRAND_NAME_AR} التحريرية</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <Clock size={13} />
            مجلة {BRAND_DOMAIN} · تحديث تحريري يومي
          </span>
          <h1 className="section-title">مجلة {BRAND_NAME_AR} الثقافية للأبراج والشخصيات</h1>
          <p className="section-subtitle">
            مقالات يومية متجددة وملفات معمّقة في صفات الأبراج وتوافق الشخصيات ونصائح الحياة العملية بأسلوب ثقافي إيجابي.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
          <span className="zero-prediction-pill">
            <CheckCircle2 size={14} />
            <span>تحديث يومي الساعة 10:00 مساءً</span>
          </span>
          <Link href="/daily-horoscopes" className="btn-primary btn-sm">
            <Calendar size={14} />
            <span>الدليل اليومي الشامل</span>
          </Link>
        </div>
      </div>

      {/* Section 1 & 2: Live Cairo Synced General + Daily Sign Articles */}
      <ArticlesDailyLiveSection initialDateIso={stats.activeDateIso} />

      {/* Section 3: Curated Editorial Feature Articles */}
      <section style={{ marginTop: "3rem" }}>
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">مختارات هيئة التحرير</span>
            <h2 className="section-title">ملفات وتحليلات مجلة {BRAND_NAME_AR} المختارة</h2>
          </div>
        </div>
        <div className="hairline-grid-3">
          {EDITORIAL_ARTICLES.map((art) => (
            <Link key={art.slug} href={`/articles/${art.slug}`} className="hairline-cell" style={{ padding: 0 }}>
              <div
                className="photo-frame"
                style={{ aspectRatio: "16 / 10", border: "none", borderBottom: "1px solid var(--hairline)" }}
              >
                <img src={assetPath(art.image)} alt={art.titleAr} />
              </div>
              <div style={{ padding: "1.35rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <span className="eyebrow">
                  {art.categoryLabelAr} · {art.readingMinutes} دقائق
                </span>
                <h3 className="font-serif" style={{ fontSize: "1.25rem", lineHeight: 1.38, fontWeight: 700 }}>
                  {art.titleAr}
                </h3>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>{art.subtitleAr}</p>
                <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)", marginTop: "0.4rem" }}>
                  بقلم {art.authorAr} · {art.publishedAt}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {generatedZodiac.length > 0 && (
        <section style={{ marginTop: "3rem" }}>
          <div className="section-header-bar">
            <h2 className="section-title">مقالات مختارة إضافية</h2>
          </div>
          <div className="hairline-grid-3">
            {generatedZodiac.map((g) => (
              <Link key={g.slug} href={`/articles/${g.slug}`} className="hairline-cell">
                <span className="tag-pill tag-pill-gold">{g.subcategory || "الأبراج"}</span>
                <strong className="font-serif" style={{ fontSize: "1.16rem" }}>
                  {g.titleAr}
                </strong>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{g.excerptAr}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
