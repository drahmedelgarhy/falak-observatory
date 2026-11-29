import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAll366BirthdaySlugs, getBirthdayProfile } from "@/data/articles";
import { JsonLd } from "@/components/JsonLd";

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
  };
}

export default async function BirthdayDetailPage({ params }: PageProps) {
  const { mmdd } = await params;
  const profile = getBirthdayProfile(mmdd);
  if (!profile) notFound();

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `مواليد ${profile.arabicDateLabel}: ${profile.signNameAr}`,
          description: profile.personalitySummaryAr,
          inLanguage: "ar",
        }}
      />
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
