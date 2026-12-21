import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAll366BirthdaySlugs, getBirthdayProfile } from "@/data/articles";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/abrag-config";
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildWebPageNode,
  getSignWikidataUri,
} from "@/lib/seo-geo-aeo";

export function generateStaticParams() {
  return getAll366BirthdaySlugs().map((mmdd) => ({ mmdd }));
}

type PageProps = { params: Promise<{ mmdd: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { mmdd } = await params;
  const profile = getBirthdayProfile(mmdd);
  if (!profile) return { title: "التاريخ غير موجود" };
  return {
    title: `مواليد ${profile.arabicDateLabel}: أي برج وما أسرار شخصيتهم؟`,
    description: profile.personalitySummaryAr,
    alternates: {
      canonical: `${SITE_URL}/birthdays/${profile.mmdd}/`,
    },
  };
}

export default async function BirthdayDetailPage({ params }: PageProps) {
  const { mmdd } = await params;
  const profile = getBirthdayProfile(mmdd);
  if (!profile) notFound();

  const pageUrl = `${SITE_URL}/birthdays/${profile.mmdd}/`;
  const faqs = [
    {
      q: `مواليد ${profile.arabicDateLabel} ينتمون إلى أي برج؟`,
      a: `ينتمي مواليد ${profile.arabicDateLabel} إلى ${profile.signNameAr}، ويُعرفون بطابع «${profile.archetypeTitleAr}».`,
    },
    {
      q: `ما أبرز صفات مواليد ${profile.arabicDateLabel} في الحب؟`,
      a: profile.loveStyleAr,
    },
    {
      q: `ما هو الحجر المفضل ومجالات النجاح لمواليد ${profile.arabicDateLabel}؟`,
      a: `${profile.careerStrengthAr} الحجر الرمزي المرتبط بهذا اليوم هو: ${profile.luckyStoneAr}.`,
    },
  ];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: pageUrl,
        name: `مواليد ${profile.arabicDateLabel}: ${profile.signNameAr}`,
        description: profile.personalitySummaryAr,
        mainEntityId: `${pageUrl}#article`,
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "موسوعة مواليد الأيام", url: `${SITE_URL}/tools/` },
        { name: `مواليد ${profile.arabicDateLabel}`, url: pageUrl },
      ]),
      {
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
        headline: `مواليد ${profile.arabicDateLabel}: ${profile.signNameAr}`,
        description: profile.personalitySummaryAr,
        inLanguage: "ar",
        about: {
          "@type": "DefinedTerm",
          name: profile.signNameAr,
          sameAs: getSignWikidataUri(profile.signSlug),
        },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      buildFaqNode(faqs),
    ],
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={schema} />
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/tools">موسوعة مواليد الأيام</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>مواليد {profile.arabicDateLabel}</strong>
      </nav>

      <article style={{ maxWidth: "900px" }}>
        <span className="eyebrow">موسوعة أيام الميلاد الـ 366 · {profile.signNameAr}</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.8vw, 3.1rem)", marginTop: "0.4rem" }}>
          مواليد {profile.arabicDateLabel}: {profile.archetypeTitleAr}
        </h1>
        <div className="quick-answer-box" style={{ marginTop: "1rem" }}>
          <span className="quick-answer-label">
            الإجابة المباشرة · مواليد {profile.arabicDateLabel} أي برج؟
          </span>
          <p className="quick-answer-text">
            مواليد <strong>{profile.arabicDateLabel}</strong> ينتمون إلى <strong>{profile.signNameAr}</strong>، ويتميزون بطابع «{profile.archetypeTitleAr}». {profile.personalitySummaryAr}
          </p>
        </div>
        <p style={{ fontSize: "1.05rem", color: "var(--ink-secondary)", marginTop: "0.85rem", lineHeight: 1.9 }}>
          {profile.personalitySummaryAr}
        </p>

        <div className="editorial-split-2" style={{ marginTop: "2rem", borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
          <div className="editorial-pane">
            <h2 className="font-serif" style={{ fontSize: "1.35rem", color: "var(--gold)" }}>في الحب والعلاقات</h2>
            <p style={{ color: "var(--ink-secondary)" }}>{profile.loveStyleAr}</p>
          </div>
          <div className="editorial-pane">
            <h2 className="font-serif" style={{ fontSize: "1.35rem", color: "var(--gold)" }}>في العمل والنجاح</h2>
            <p style={{ color: "var(--ink-secondary)" }}>{profile.careerStrengthAr}</p>
          </div>
        </div>

        <blockquote className="advice-quote" style={{ marginTop: "1.5rem" }}>
          {profile.lifeThemeAr} — الحجر المفضل لمواليد هذا اليوم: {profile.luckyStoneAr}
        </blockquote>

        <div style={{ marginTop: "2rem" }}>
          <span className="eyebrow">الأسئلة الشائعة</span>
          {faqs.map((f) => (
            <div key={f.q} className="faq-item">
              <h3 className="faq-q">{f.q}</h3>
              <p className="faq-a">{f.a}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: "1.75rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href={`/horoscope/${profile.signSlug}`} className="btn-primary">
            اقرأ حظك اليوم لـ {profile.signNameAr}
          </Link>
          <Link href="/tools" className="btn-outline">
            احسب برجك الطالع والصيني
          </Link>
        </div>
      </article>
    </div>
  );
}
