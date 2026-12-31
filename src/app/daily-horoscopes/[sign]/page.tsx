import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Calendar, Heart, ShieldCheck } from "lucide-react";
import { ZODIAC_SIGNS, getSignBySlug, getZodiacGlassImage } from "@/data/zodiac";
import { ensureDailyHoroscopesForDate } from "@/lib/db";
import {
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  SITE_URL,
  getPublishingWindow,
} from "@/lib/abrag-config";
import { buildFullDailyZodiacArticle } from "@/lib/free-article-engine";
import { assetPath } from "@/lib/asset-path";
import { JsonLd } from "@/components/JsonLd";
import { ProArticleReaderBar } from "@/components/ProArticleReaderBar";
import { NativeAdSlot } from "@/components/NativeAdSlot";
import { SignDailyPortalClient } from "@/components/SignDailyPortalClient";
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildWebPageNode,
  getSignKeywordCluster,
  getSignWikidataUri,
} from "@/lib/seo-geo-aeo";

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ sign: s.slug }));
}

type PageProps = { params: Promise<{ sign: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { sign: slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) return { title: "البرج غير موجود" };

  const pub = getPublishingWindow();
  const activeDateAr = pub.activeHeadlineDateArabic;
  const title = `حظك اليوم ${sign.fullNameAr} (${activeDateAr}) — العمل والحب والمال | ${BRAND_NAME_AR}`;
  const description = `قراءة حظك اليوم لـ ${sign.fullNameAr} بتاريخ ${activeDateAr} بتوقيت القاهرة: مؤشرات العمل والعاطفة والمال والصحة، ونصيحة اليوم العملية مع إصدار الغد.`;

  return {
    title: { absolute: title },
    description,
    keywords: getSignKeywordCluster(sign),
    alternates: {
      canonical: `${SITE_URL}/daily-horoscopes/${sign.slug}/`,
    },
    openGraph: {
      type: "article",
      locale: "ar_AR",
      url: `${SITE_URL}/daily-horoscopes/${sign.slug}/`,
      siteName: BRAND_NAME_AR,
      title,
      description,
      images: [
        {
          url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover,
          width: 1200,
          height: 675,
          alt: `حظك اليوم ${sign.fullNameAr} — ${BRAND_NAME_AR}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover],
    },
  };
}

export default async function PermanentDailySignPage({ params }: PageProps) {
  const { sign: slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) notFound();

  const pub = getPublishingWindow();
  const todayAll = ensureDailyHoroscopesForDate(pub.todayIso);
  const tomorrowAll = ensureDailyHoroscopesForDate(pub.tomorrowIso);
  const todayDaily = todayAll.find((h) => h.signSlug === sign.slug) || todayAll[0];
  const tomorrowDaily = tomorrowAll.find((h) => h.signSlug === sign.slug) || tomorrowAll[0];

  const todayArticle = buildFullDailyZodiacArticle(sign.slug, pub.todayIso);
  const tomorrowArticle = buildFullDailyZodiacArticle(sign.slug, pub.tomorrowIso);
  const activeArticle = pub.isTomorrowPublished ? tomorrowArticle : todayArticle;
  const pageUrl = `${SITE_URL}/daily-horoscopes/${sign.slug}/`;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...buildWebPageNode({
          url: pageUrl,
          name: `حظك اليوم ${sign.fullNameAr} (${activeArticle.dateArabic}) — ${BRAND_NAME_AR}`,
          description: activeArticle.metaDescription,
          dateModified: activeArticle.dateIso,
          mainEntityId: `${pageUrl}#article`,
          speakableSelectors: ["h1", ".quick-answer-text", ".faq-q", ".faq-a"],
        }),
        significantLink: `${SITE_URL}/horoscope/${sign.slug}/`,
      },
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "حظك اليوم والأبراج اليومية", url: `${SITE_URL}/daily-horoscopes/` },
        { name: `حظك اليوم ${sign.fullNameAr}`, url: pageUrl },
      ]),
      {
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
        headline: `حظك اليوم ${sign.fullNameAr} — ${activeArticle.dateArabic}`,
        description: activeArticle.metaDescription,
        image: `${SITE_URL}${ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover}`,
        datePublished: activeArticle.dateIso,
        dateModified: activeArticle.dateIso,
        wordCount: activeArticle.wordCount,
        inLanguage: "ar",
        about: {
          "@type": "DefinedTerm",
          "@id": `${SITE_URL}/horoscope/${sign.slug}/#entity`,
          name: sign.fullNameAr,
          alternateName: sign.nameEn,
          sameAs: getSignWikidataUri(sign.slug),
        },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      buildFaqNode(activeArticle.faqs),
    ],
  };

  return (
    <div className="container pro-reader-page" style={{ paddingBottom: "4.5rem" }}>
      <JsonLd data={schema} />
      <ProArticleReaderBar
        title={`حظك اليوم ${sign.fullNameAr}`}
        categoryLabel={`حظك اليوم · ${sign.fullNameAr}`}
        href={`/daily-horoscopes/${sign.slug}`}
        fallbackBackHref={`/horoscope/${sign.slug}`}
        shareUrl={pageUrl}
      />

      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/daily-horoscopes">حظك اليوم والأبراج اليومية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>حظك اليوم {sign.fullNameAr}</strong>
      </nav>

      {/* Permanent Daily Sign Hero Header */}
      <section className="encyclopedia-hero-card" style={{ marginBottom: "1.5rem" }}>
        <div className="encyclopedia-hero-main">
          <div className="encyclopedia-glass-badge">
            <img
              src={assetPath(getZodiacGlassImage(sign.slug))}
              alt={`أيقونة ${sign.fullNameAr} الزجاجية ثلاثية الأبعاد`}
              className="encyclopedia-glass-img"
            />
          </div>

          <div style={{ flex: 1, minWidth: "250px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
              <span className="eyebrow" style={{ margin: 0 }}>
                <span className="eyebrow-rule" />
                رابط ثابت محدّث يومياً · {BRAND_NAME_AR} ({BRAND_DOMAIN})
              </span>
              <span className="zero-prediction-pill">
                <ShieldCheck size={13} />
                <span>0% تنبؤات مستقبلية</span>
              </span>
            </div>

            <h1 className="font-serif encyclopedia-h1">
              حظك اليوم {sign.fullNameAr} — {activeArticle.dateArabic}
            </h1>

            <div className="encyclopedia-pill-row" style={{ marginTop: "0.6rem" }}>
              <span className="tag-pill tag-pill-gold">
                <Calendar size={12} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                {sign.dateRangeAr}
              </span>
              <span className="tag-pill">العنصر: {sign.element}</span>
              <span className="tag-pill">الحاكم الرمزي: {sign.rulingPlanetAr}</span>
              <span className="tag-pill">الإصدار النشط: {activeArticle.dateArabic}</span>
            </div>

            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "1rem" }}>
              <Link
                href={`/horoscope/${sign.slug}`}
                className="btn-outline btn-sm"
                style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
              >
                <BookOpen size={14} />
                <span>ملف {sign.fullNameAr} الكامل والصفات</span>
                <ArrowLeft size={13} />
              </Link>
              <Link
                href="/compatibility"
                className="btn-outline btn-sm"
                style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
              >
                <Heart size={13} />
                <span>توافق {sign.fullNameAr}</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="quick-answer-box" style={{ marginTop: "1.25rem", marginBottom: 0 }}>
          <span className="quick-answer-label">
            الخلاصة اليومية السريعة · حظك اليوم {sign.fullNameAr} ({activeArticle.dateArabic})
          </span>
          <p className="quick-answer-text">{activeArticle.quickAnswerAr}</p>
        </div>
      </section>

      {/* Live Today/Tomorrow Cairo Auto-Synced Portal */}
      <SignDailyPortalClient
        sign={sign}
        todayDaily={todayDaily}
        tomorrowDaily={tomorrowDaily}
        todayArticle={todayArticle}
        tomorrowArticle={tomorrowArticle}
        defaultTomorrow={pub.isTomorrowPublished}
        nextPublishLabelAr={pub.nextPublishLabelAr}
        hideQuickAnswer
        bookmarkHref={`/daily-horoscopes/${sign.slug}`}
      />

      {/* Native Ad #2 (Middle of Daily Sign Page) */}
      <div className="native-ad-page-band">
        <NativeAdSlot slotKey="page-mid" size="small" />
      </div>

      {/* Switcher to the Other 11 Permanent Daily Sign Pages */}
      <section className="encyclopedia-section" style={{ marginTop: "2.25rem" }}>
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">تصفّح حظك اليوم لباقي الأبراج</span>
            <h2 className="section-title">صفحات حظك اليوم الثابتة للأبراج الاثني عشر</h2>
          </div>
        </div>
        <div className="other-signs-ribbon">
          {ZODIAC_SIGNS.map((s) => (
            <Link
              key={s.slug}
              href={`/daily-horoscopes/${s.slug}`}
              className={`other-sign-pill${s.slug === sign.slug ? " active" : ""}`}
            >
              <img
                src={assetPath(getZodiacGlassImage(s.slug))}
                alt={s.fullNameAr}
                style={{ width: "30px", height: "30px", borderRadius: "50%", objectFit: "contain" }}
              />
              <span>{s.fullNameAr}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
