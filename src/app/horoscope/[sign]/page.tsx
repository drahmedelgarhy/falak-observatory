import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { ZODIAC_SIGNS, getPeriodicForecasts, getSignBySlug, getSignSecrets, getZodiacImage } from "@/data/zodiac";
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
import { SignDailyPortalClient } from "@/components/SignDailyPortalClient";

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ sign: s.slug }));
}

type PageProps = { params: Promise<{ sign: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { sign: slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) return { title: "البرج غير موجود" };
  const pub = getPublishingWindow();
  const activeArt = buildFullDailyZodiacArticle(sign.slug, pub.activeHeadlineDateIso);

  return {
    title: activeArt.titleAr,
    description: activeArt.metaDescription,
    openGraph: {
      title: activeArt.titleAr,
      description: activeArt.metaDescription,
      images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675 }],
    },
  };
}

export default async function SignPortalPage({ params }: PageProps) {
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
  const periodic = getPeriodicForecasts(sign.slug);
  const secrets = getSignSecrets(sign.slug);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: activeArticle.titleAr,
    description: activeArticle.metaDescription,
    image: `${SITE_URL}${ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover}`,
    datePublished: activeArticle.dateIso,
    dateModified: activeArticle.dateIso,
    wordCount: activeArticle.wordCount,
    inLanguage: "ar",
    author: { "@type": "Person", name: "فريق تحرير أبراج نت", jobTitle: "قسم تحليل الشخصيات والنصائح اليومية" },
    publisher: { "@type": "Organization", name: `${BRAND_NAME_AR} (${BRAND_DOMAIN})`, url: SITE_URL },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: activeArticle.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={schema} />
      <JsonLd data={faqSchema} />

      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <span>الأبراج اليومية</span>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>{sign.fullNameAr}</strong>
      </nav>

      {/* Main Daily Interface + Full >= 750-word Daily / Next-Day (10 PM) Article */}
      <SignDailyPortalClient
        sign={sign}
        todayDaily={todayDaily}
        tomorrowDaily={tomorrowDaily}
        todayArticle={todayArticle}
        tomorrowArticle={tomorrowArticle}
        defaultTomorrow={pub.isTomorrowPublished}
        nextPublishLabelAr={pub.nextPublishLabelAr}
      />

      {/* Traits, Strengths, Flaws & Hidden Secrets Section */}
      <div className="section-header-bar" style={{ marginTop: "1rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            موسوعة الشخصية · صفات وعيوب ومميزات وأسرار {sign.fullNameAr}
          </span>
          <h2 className="section-title">كل ما تريد معرفته عن شخصية {sign.fullNameAr}</h2>
        </div>
      </div>

      <div className="editorial-split-3">
        <div className="editorial-pane">
          <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)" }}>
            أبرز المميزات ونقاط القوة
          </h3>
          <ul style={{ paddingInlineStart: "1.2rem", display: "flex", flexDirection: "column", gap: "0.55rem", color: "var(--ink-secondary)" }}>
            {sign.strengths.map((st) => (
              <li key={st}>{st}</li>
            ))}
          </ul>
        </div>

        <div className="editorial-pane">
          <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)" }}>
            التحديات والعيوب وطريقة تطويرها
          </h3>
          <ul style={{ paddingInlineStart: "1.2rem", display: "flex", flexDirection: "column", gap: "0.55rem", color: "var(--ink-secondary)" }}>
            {sign.challenges.map((ch) => (
              <li key={ch}>{ch}</li>
            ))}
          </ul>
        </div>

        <div className="editorial-pane">
          <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)" }}>
            أسرار خفية عن {sign.fullNameAr}
          </h3>
          <ul style={{ paddingInlineStart: "1.2rem", display: "flex", flexDirection: "column", gap: "0.55rem", color: "var(--ink-secondary)" }}>
            {secrets.map((sec) => (
              <li key={sec}>{sec}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Periodic Self-Development Guides: Weekly / Monthly / Yearly (Zero Predictions) */}
      <div className="section-header-bar" style={{ marginTop: "1rem" }}>
        <div>
          <span className="eyebrow">
            <Sparkles size={14} /> الأدلة الدورية لتطوير الذات
          </span>
          <h2 className="section-title">الدليل الأسبوعي والشهري والسنوي لـ {sign.fullNameAr}</h2>
        </div>
      </div>
      <div className="editorial-split-3">
        {(["weekly", "monthly", "yearly"] as const).map((period) => (
          <div key={period} className="editorial-pane">
            <span className="eyebrow">{periodic[period].timeframeAr}</span>
            <h3 className="font-serif" style={{ fontSize: "1.3rem" }}>{periodic[period].titleAr}</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{periodic[period].summaryAr}</p>
            <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
              <strong style={{ color: "var(--gold)" }}>العمل والمال: </strong>
              {periodic[period].careerAr}
            </p>
            <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
              <strong style={{ color: "var(--gold)" }}>العاطفة: </strong>
              {periodic[period].loveAr}
            </p>
          </div>
        ))}
      </div>

      {/* All 12 Compatibility Links with 3D Anime Avatars */}
      <div className="section-header-bar" style={{ marginTop: "1rem" }}>
        <div>
          <span className="eyebrow">روابط التوافق الترفيهي</span>
          <h2 className="section-title">توافق {sign.fullNameAr} مع جميع الأبراج الـ 12</h2>
        </div>
      </div>
      <div className="hairline-grid-4">
        {ZODIAC_SIGNS.map((other) => (
          <Link key={other.slug} href={`/compatibility/${sign.slug}-${other.slug}`} className="hairline-cell">
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <img
                src={assetPath(getZodiacImage(other.slug))}
                alt={other.fullNameAr}
                style={{ width: "44px", height: "44px", borderRadius: "14px", objectFit: "cover", border: "1.5px solid var(--hairline-strong)" }}
              />
              <div>
                <strong className="font-serif" style={{ fontSize: "1.08rem", display: "block" }}>
                  {sign.nameAr} و{other.nameAr}
                </strong>
                <span style={{ fontSize: "0.78rem", color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  اقرأ دليل التوافق <ArrowLeft size={12} />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* FAQs */}
      <div style={{ marginTop: "2.5rem", maxWidth: "860px" }}>
        <span className="eyebrow">أسئلة شائعة</span>
        {activeArticle.faqs.map((f) => (
          <div key={f.q} className="faq-item">
            <h3 className="faq-q">{f.q}</h3>
            <p className="faq-a">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
