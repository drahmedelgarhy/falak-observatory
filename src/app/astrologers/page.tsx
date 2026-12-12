import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Award, BookOpen, ShieldCheck } from "lucide-react";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import { JsonLd } from "@/components/JsonLd";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

export const metadata: Metadata = {
  title: `أشهر علماء وخبراء الأبراج العرب والعالميين | ${BRAND_NAME_AR}`,
  description: `موسوعة ${BRAND_DOMAIN} التعريفية والثقافية لأشهر خبراء وعلماء الأبراج: ماغي فرح، كارمن شماس، جاكلين عقيقي، نجلاء قباني، عبير فؤاد، هالة عمر، سوزان ميلر، ود. سمير طنب — تحليل لمنهجهم وأسلوبهم بدون تنبؤات مستقبلية.`,
  alternates: {
    canonical: `${SITE_URL}/astrologers/`,
  },
  openGraph: {
    images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675 }],
  },
};

export default function AstrologersHubPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `أشهر علماء وخبراء الأبراج — ${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
        url: `${SITE_URL}/astrologers/`,
        inLanguage: "ar",
        description:
          "موسوعة ثقافية تعريفية بأشهر خبراء وعلماء الأبراج العرب والعالميين ومنهجهم التحريري.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "علماء الأبراج", item: `${SITE_URL}/astrologers/` },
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
        <strong style={{ color: "var(--gold)" }}>علماء وخبراء الأبراج المشهورين</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            موسوعة الشخصيات والمدارس التحريرية · {BRAND_DOMAIN}
          </span>
          <h1 className="section-title">أشهر علماء وخبراء الأبراج العرب والعالميين</h1>
          <p className="section-subtitle">
            تغطية ثقافية وإعلامية شاملة تستعرض السيرة المهنية والأسلوب التحريري لأبرز الأسماء المعروفة في عالم ثقافة الأبراج، مع التركيز على القيمة المعرفية وتحليل الشخصيات دون أي تنبؤات مستقبلية.
          </p>
        </div>
        <span className="zero-prediction-pill">
          <ShieldCheck size={14} />
          <span>تحليل ثقافي وإعلامي مستقل</span>
        </span>
      </div>

      <div className="editorial-split-2">
        {FAMOUS_ASTROLOGERS.map((ex) => (
          <Link key={ex.slug} href={`/astrologers/${ex.slug}`} className="editorial-pane" style={{ gap: "0.85rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <span className="tag-pill tag-pill-gold">
                <Award size={13} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                {ex.countryAr}
              </span>
              <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>{ex.eraAr}</span>
            </div>

            <h2 className="font-serif" style={{ fontSize: "1.55rem", color: "var(--ink-primary)" }}>
              {ex.nameAr} <span style={{ fontSize: "0.9rem", color: "var(--ink-muted)", fontWeight: 500 }}>({ex.nameEn})</span>
            </h2>

            <div style={{ fontSize: "0.86rem", color: "var(--gold)", fontWeight: 700 }}>{ex.specialtyAr}</div>

            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.8 }}>{ex.bioAr}</p>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: "0.75rem", borderTop: "1px solid var(--hairline)" }}>
              <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <BookOpen size={14} /> قراءة المنهج والملف الكامل
              </span>
              <span style={{ color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.25rem", fontWeight: 700, fontSize: "0.84rem" }}>
                عرض التفاصيل <ArrowLeft size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
