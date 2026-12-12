import type { Metadata } from "next";
import Link from "next/link";
import { DreamInterpreterWidget } from "@/components/DreamInterpreterWidget";
import { JsonLd } from "@/components/JsonLd";
import { assetPath } from "@/lib/asset-path";
import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { getGeneratedArticles } from "@/lib/db";

export const metadata: Metadata = {
  title: "موسوعة تفسير الأحلام الكبرى لابن سيرين والنابلسي ومفسر الأحلام الذكي",
  description:
    "ابحث في موسوعة أبراج الشاملة لتفسير الأحلام بالعربية حسب الحروف الأبجدية (ابن سيرين، النابلسي، التحليل النفسي) واستخدم مفسر الأحلام الذكي الفوري.",
  alternates: {
    canonical: `${SITE_URL}/dreams/`,
  },
};

export default function DreamsHubPage() {
  const generatedDreams = getGeneratedArticles("dreams", 18, 0);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `موسوعة تفسير الأحلام الكبرى — ${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
        url: `${SITE_URL}/dreams/`,
        inLanguage: "ar",
        description:
          "موسوعة تفسير الأحلام بالعربية حسب ابن سيرين والنابلسي والتحليل النفسي.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "تفسير الأحلام", item: `${SITE_URL}/dreams/` },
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
        <strong style={{ color: "var(--gold)" }}>موسوعة تفسير الأحلام</strong>
      </nav>

      <div className="photo-frame" style={{ height: "280px", marginBottom: "2rem" }}>
        <img src={assetPath("/images/dreams-night.jpg")} alt="موسوعة تفسير الأحلام الكبرى" />
        <div className="photo-overlay-caption">
          <span className="eyebrow" style={{ color: "#E7CB8F" }}>
            موسوعة أبراج التراثية والنفسية · ابن سيرين × النابلسي × علم النفس
          </span>
          <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.8vw, 3.2rem)", marginTop: "0.35rem" }}>
            موسوعة تفسير الأحلام الكبرى
          </h1>
          <p style={{ fontSize: "0.94rem", opacity: 0.88, maxWidth: "62ch", marginTop: "0.4rem" }}>
            تصفّح أشهر الرموز المصنفة أبجدياً وحسب الحالة الاجتماعية، أو اكتب حلمك الكامل ليحلله المفسر الذكي في ثوانٍ.
          </p>
        </div>
      </div>

      <DreamInterpreterWidget />

      {generatedDreams.length > 0 && (
        <section style={{ marginTop: "3rem" }}>
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">أحدث إضافات مصنع الموسوعة (100K Library)</span>
              <h2 className="section-title">تفاسير أحلام مضافة حديثاً</h2>
            </div>
          </div>
          <div className="hairline-grid-3">
            {generatedDreams.map((g) => (
              <Link key={g.slug} href={`/dreams/${g.slug}`} className="hairline-cell">
                <span className="tag-pill tag-pill-gold">{g.subcategory || "موسوعة الأحلام"}</span>
                <h3 className="font-serif" style={{ fontSize: "1.18rem", marginTop: "0.2rem" }}>
                  {g.titleAr}
                </h3>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{g.excerptAr}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
