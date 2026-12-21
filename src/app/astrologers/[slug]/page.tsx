import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, CheckCircle2, ShieldCheck } from "lucide-react";
import { FAMOUS_ASTROLOGERS, getAstrologerBySlug } from "@/data/astrologers";
import { ZODIAC_SIGNS, getZodiacImage } from "@/data/zodiac";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export function generateStaticParams() {
  return FAMOUS_ASTROLOGERS.map((a) => ({ slug: a.slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const expert = getAstrologerBySlug(slug);
  if (!expert) return { title: "غير موجود" };

  return {
    title: `${expert.nameAr} — السيرة والمنهج والأسلوب في ثقافة الأبراج`,
    description: `تعرف على مسيرة ${expert.nameAr} (${expert.countryAr}) وأسلوبه المميز في ${expert.specialtyAr} ضمن موسوعة علماء الأبراج على ${BRAND_DOMAIN}.`,
    alternates: {
      canonical: `${SITE_URL}/astrologers/${expert.slug}/`,
    },
    openGraph: {
      type: "profile",
      url: `${SITE_URL}/astrologers/${expert.slug}/`,
      siteName: BRAND_NAME_AR,
      images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675 }],
    },
  };
}

export default async function AstrologerDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const expert = getAstrologerBySlug(slug);
  if (!expert) notFound();

  const pageUrl = `${SITE_URL}/astrologers/${expert.slug}/`;
  const personSchema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        type: "ProfilePage",
        url: pageUrl,
        name: `${expert.nameAr} — المنهج والأسلوب التحريري`,
        description: expert.bioAr,
        mainEntityId: `${pageUrl}#person`,
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "علماء الأبراج", url: `${SITE_URL}/astrologers/` },
        { name: expert.nameAr, url: pageUrl },
      ]),
      {
        "@type": "Person",
        "@id": `${pageUrl}#person`,
        name: expert.nameAr,
        alternateName: expert.nameEn,
        description: expert.bioAr,
        knowsAbout: expert.specialtyAr,
        url: pageUrl,
      },
    ],
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={personSchema} />

      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/astrologers">علماء الأبراج المشهورين</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>{expert.nameAr}</strong>
      </nav>

      <div className="quick-answer-box">
        <span className="quick-answer-label">الخلاصة السريعة · {expert.nameAr} ({expert.countryAr})</span>
        <p className="quick-answer-text">
          <strong>{expert.nameAr}</strong> ({expert.nameEn}) من أشهر الشخصيات الإعلامية والكتّاب في مجال {expert.specialtyAr}. {expert.signatureStyleAr}
        </p>
      </div>

      <div className="editorial-split-2" style={{ marginTop: "1.25rem" }}>
        <div className="editorial-pane">
          <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
            <Award size={14} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
            {expert.countryAr} · {expert.eraAr}
          </span>
          <h1 className="font-serif" style={{ fontSize: "clamp(1.9rem, 3.4vw, 2.8rem)", marginTop: "0.35rem" }}>
            {expert.nameAr} — المنهج والأسلوب التحريري
          </h1>
          <p style={{ fontSize: "0.96rem", color: "var(--ink-secondary)", lineHeight: 1.9 }}>{expert.bioAr}</p>

          <h2 className="font-serif" style={{ fontSize: "1.35rem", color: "var(--gold)", marginTop: "0.75rem" }}>
            كيف يُميّز القراء أسلوب {expert.nameAr}؟
          </h2>
          <p style={{ fontSize: "0.95rem", color: "var(--ink-secondary)", lineHeight: 1.9 }}>{expert.methodologyAr}</p>
        </div>

        <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
          <div>
            <h2 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)", marginBottom: "0.75rem" }}>
              أبرز الدروس المستفادة من هذا الأسلوب التحريري
            </h2>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
              {expert.keyTakeawaysAr.map((k) => (
                <li key={k} style={{ display: "flex", alignItems: "flex-start", gap: "0.55rem", color: "var(--ink-secondary)", fontSize: "0.92rem" }}>
                  <CheckCircle2 size={17} style={{ color: "var(--emerald)", flexShrink: 0, marginTop: "0.2rem" }} />
                  <span>{k}</span>
                </li>
              ))}
            </ul>

            <h3 className="font-serif" style={{ fontSize: "1.18rem", color: "var(--ink-primary)", marginTop: "1.25rem", marginBottom: "0.55rem" }}>
              أبرز الأعمال والإصدارات المعروفة
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
              {expert.famousWorksAr.map((w) => (
                <span key={w} className="tag-pill">{w}</span>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: "1.2rem",
              padding: "1rem",
              borderRadius: "18px",
              background: "var(--bg-canvas)",
              border: "1px solid var(--hairline)",
              fontSize: "0.82rem",
              color: "var(--ink-muted)",
              display: "flex",
              alignItems: "flex-start",
              gap: "0.5rem",
            }}
          >
            <ShieldCheck size={16} style={{ color: "var(--gold)", flexShrink: 0, marginTop: "0.15rem" }} />
            <span>{expert.editorialNoteAr}</span>
          </div>
        </div>
      </div>

      {/* Links to All 12 Signs */}
      <div className="section-header-bar" style={{ marginTop: "1.5rem" }}>
        <div>
          <span className="eyebrow">استكشف الأبراج الـ 12 اليوم على {BRAND_DOMAIN}</span>
          <h2 className="section-title">اقرأ نصائح اليوم ومقالة كل برج الكاملة (+750 كلمة)</h2>
        </div>
      </div>

      <div className="hairline-grid-4">
        {ZODIAC_SIGNS.map((s) => (
          <Link key={s.slug} href={`/horoscope/${s.slug}`} className="hairline-cell">
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <img
                src={assetPath(getZodiacImage(s.slug))}
                alt={s.fullNameAr}
                style={{ width: "44px", height: "44px", borderRadius: "14px", objectFit: "cover" }}
              />
              <div>
                <strong className="font-serif" style={{ display: "block" }}>{s.fullNameAr}</strong>
                <span style={{ fontSize: "0.76rem", color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  اقرأ المقالة اليومية <ArrowLeft size={12} />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
