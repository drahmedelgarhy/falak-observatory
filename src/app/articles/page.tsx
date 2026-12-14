import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, CheckCircle2, Clock } from "lucide-react";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { assetPath } from "@/lib/asset-path";
import { BRAND_DOMAIN, BRAND_NAME_AR } from "@/lib/abrag-config";
import { getGeneratedArticles } from "@/lib/db";
import {
  getDailyAutoPublishingStats,
} from "@/lib/free-article-engine";
import { ArticlesDailyLiveSection } from "@/components/ArticlesDailyLiveSection";

export const metadata: Metadata = {
  title: `مجلة ${BRAND_NAME_AR} التحريرية — 15 مقالاً يومياً عن الأبراج، العلاقات، والصفات`,
  description: `اقرأ أحدث المقالات المنشورة تلقائياً يومياً في مجلة ${BRAND_NAME_AR} (${BRAND_DOMAIN}): 12 مقالة يومية منفردة لكل برج + المقال الشامل اليومي + مقالتان عامتان جديدتان يومياً عن صفات الأبراج والتوافق.`,
};

export default function ArticlesIndexPage() {
  const stats = getDailyAutoPublishingStats();
  const generatedZodiac = getGeneratedArticles("zodiac", 24, 0);

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>مجلة {BRAND_NAME_AR} التحريرية</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <Clock size={13} />
            النشر التلقائي اليومي الساعة 10:00 مساءً · {BRAND_DOMAIN}
          </span>
          <h1 className="section-title">مجلة {BRAND_NAME_AR}: 15 مقالاً جديداً كل يوم</h1>
          <p className="section-subtitle">
            يُنشر تلقائياً كل مساء: <strong>12 مقالة خاصة بكل برج (+750 كلمة)</strong> +{" "}
            <strong>1 مقالة شاملة جامعة (+1,100 كلمة)</strong> +{" "}
            <strong>2 مقالتان عامتان دائمتان جديدتان</strong> عن صفات وتوافق وأسرار الأبراج (بدون أي تنبؤات مستقبلية).
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
          <span className="zero-prediction-pill">
            <CheckCircle2 size={14} />
            <span>معدل النشر: {stats.totalArticlesPerDay} مقالاً / يومياً</span>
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
            <span className="eyebrow">التحرير الفاخر · GOOGLE DISCOVER</span>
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
            <h2 className="section-title">ملفات إضافية من مصنع المقالات</h2>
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
