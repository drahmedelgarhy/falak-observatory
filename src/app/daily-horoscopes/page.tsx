import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { ZODIAC_SIGNS, getZodiacImage } from "@/data/zodiac";
import {
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  SITE_URL,
  getPublishingWindow,
} from "@/lib/abrag-config";
import { buildDailyRoundupArticle } from "@/lib/free-article-engine";
import { assetPath } from "@/lib/asset-path";
import { JsonLd } from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const pub = getPublishingWindow();
  const roundup = buildDailyRoundupArticle(pub.tomorrowIso);
  return {
    title: "حظك اليوم والأبراج اليومية — تحديث يومي الساعة 10 مساءً",
    description: roundup.metaDescription,
    alternates: {
      canonical: `${SITE_URL}/daily-horoscopes/`,
    },
    openGraph: {
      title: roundup.titleAr,
      description: roundup.metaDescription,
      images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675 }],
    },
  };
}

export default function DailyHoroscopesRoundupPage() {
  const pub = getPublishingWindow();
  const todayRoundup = buildDailyRoundupArticle(pub.todayIso);
  const tomorrowRoundup = buildDailyRoundupArticle(pub.tomorrowIso);
  const featured = pub.isTomorrowPublished ? tomorrowRoundup : todayRoundup;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: featured.titleAr,
        description: featured.metaDescription,
        image: `${SITE_URL}${ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover}`,
        datePublished: featured.dateIso,
        dateModified: featured.dateIso,
        wordCount: featured.wordCount,
        inLanguage: "ar",
        publisher: { "@type": "Organization", name: `${BRAND_NAME_AR} (${BRAND_DOMAIN})`, url: SITE_URL },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "حظك اليوم والأبراج اليومية", item: `${SITE_URL}/daily-horoscopes/` },
        ],
      },
    ],
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={schema} />

      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>حظك اليوم والأبراج اليومية الشاملة</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            النشر التلقائي اليومي الساعة 10:00 مساءً · {BRAND_DOMAIN}
          </span>
          <h1 className="section-title">{featured.titleAr}</h1>
          <p className="section-subtitle">{pub.nextPublishLabelAr}</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <span className="zero-prediction-pill">
            <ShieldCheck size={14} />
            <span>{featured.wordCount} كلمة · 0% تنبؤ مستقبلي</span>
          </span>
          <Link href="/community" className="btn-outline btn-sm">
            <Clock size={14} /> شارك برجك في المجتمع
          </Link>
        </div>
      </div>

      <div className="quick-answer-box">
        <span className="quick-answer-label">الخلاصة السريعة · دليل اليوم التالي ({tomorrowRoundup.dateArabic})</span>
        <p className="quick-answer-text">{tomorrowRoundup.quickAnswerAr}</p>
      </div>

      {/* Unified Professional Cover Image from Library */}
      <article className="editorial-pane prose-editorial" style={{ marginTop: "1.5rem", padding: "clamp(1.25rem, 3vw, 2.5rem)" }}>
        <div className="photo-frame" style={{ aspectRatio: "16 / 9", maxHeight: "460px", marginBottom: "1.75rem" }}>
          <img
            src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)}
            alt={featured.titleAr}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div className="photo-overlay-caption">
            <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
              صورة مكتبة المقالات الموحدة · {BRAND_DOMAIN}
            </span>
            <h2 style={{ margin: "0.4rem 0 0", color: "#fff" }}>
              ملف اليوم ({todayRoundup.dateArabic}) + إصدار الغد ({tomorrowRoundup.dateArabic})
            </h2>
          </div>
        </div>

        {/* Interactive Quick Jump to 12 Signs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))", gap: "0.75rem", marginBottom: "2rem" }}>
          {ZODIAC_SIGNS.map((sign) => (
            <Link
              key={sign.slug}
              href={`/horoscope/${sign.slug}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.65rem",
                padding: "0.65rem 0.85rem",
                borderRadius: "18px",
                background: "var(--bg-canvas)",
                border: "1px solid var(--hairline)",
              }}
            >
              <img
                src={assetPath(getZodiacImage(sign.slug))}
                alt={sign.fullNameAr}
                style={{ width: "40px", height: "40px", borderRadius: "12px", objectFit: "cover" }}
              />
              <div>
                <strong style={{ fontSize: "0.9rem", display: "block" }}>{sign.fullNameAr}</strong>
                <span style={{ fontSize: "0.72rem", color: "var(--gold)" }}>المقالة الكاملة ←</span>
              </div>
            </Link>
          ))}
        </div>

        {tomorrowRoundup.sections.map((sec) => (
          <section key={sec.heading} style={{ marginBottom: "1.35rem" }}>
            <h2 style={{ color: "var(--gold-bright)", fontSize: "1.38rem" }}>{sec.heading}</h2>
            <p>{sec.body}</p>
          </section>
        ))}

        <div style={{ padding: "1.25rem", borderRadius: "20px", background: "var(--bg-canvas)", border: "1px solid var(--hairline-strong)", marginTop: "1.5rem" }}>
          <h3 className="font-serif" style={{ color: "var(--gold)", marginBottom: "0.65rem" }}>
            كيف تستفيد يومياً من {BRAND_NAME_AR}؟
          </h3>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {tomorrowRoundup.actionChecklist.map((c) => (
              <li key={c} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.92rem", color: "var(--ink-secondary)" }}>
                <CheckCircle2 size={16} style={{ color: "var(--emerald)", flexShrink: 0 }} />
                <span>{c}</span>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: "1rem" }}>
            <Link href="/" className="btn-primary btn-sm">
              <span>العودة لكروت الأبراج الـ 12</span>
              <ArrowLeft size={14} />
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
