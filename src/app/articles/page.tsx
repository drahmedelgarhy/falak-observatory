import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, CheckCircle2, Sparkles } from "lucide-react";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { assetPath } from "@/lib/asset-path";
import { BRAND_DOMAIN, BRAND_NAME_AR } from "@/lib/abrag-config";
import { getGeneratedArticles } from "@/lib/db";
import {
  getAutoPublishedDailySignArticles,
  getAutoPublishedGeneralArticles,
  getDailyAutoPublishingStats,
} from "@/lib/free-article-engine";

export const metadata: Metadata = {
  title: `مجلة ${BRAND_NAME_AR} التحريرية — 15 مقالاً يومياً عن الأبراج، العلاقات، والصفات`,
  description: `اقرأ أحدث المقالات المنشورة تلقائياً يومياً في مجلة ${BRAND_NAME_AR} (${BRAND_DOMAIN}): 12 مقالة يومية منفردة لكل برج + المقال الشامل اليومي + مقالتان عامتان جديدتان يومياً عن صفات الأبراج والتوافق.`,
};

export default function ArticlesIndexPage() {
  const stats = getDailyAutoPublishingStats();
  const dailySignArticles = getAutoPublishedDailySignArticles(stats.activeDateIso);
  const autoGeneralArticles = getAutoPublishedGeneralArticles(stats.activeDateIso);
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
            <Sparkles size={13} />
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
