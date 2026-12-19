import type { Metadata } from "next";
import Link from "next/link";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { getCompatibilityReport } from "@/data/compatibility";
import { SynastryLabWidget } from "@/components/SynastryLabWidget";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

export const metadata: Metadata = {
  title: "توافق الأبراج في الحب والزواج والعمل",
  description:
    "اختبر نسبة التوافق بين أي برجين في الحب والزواج والتواصل والعمل واستعرض مصفوفة التوافق الكاملة لجميع الأبراج الاثني عشر على موقع أبراج.",
  alternates: {
    canonical: `${SITE_URL}/compatibility/`,
  },
};

export default function CompatibilityHubPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `توافق الأبراج في الحب والزواج — ${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
        url: `${SITE_URL}/compatibility/`,
        inLanguage: "ar",
        description:
          "موسوعة ومختبر توافق الأبراج الاثني عشر في الحب والزواج والعمل — 144 ثنائياً مفصلاً.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "توافق الأبراج", item: `${SITE_URL}/compatibility/` },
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
        <strong style={{ color: "var(--gold)" }}>توافق الأبراج (144 ثنائياً)</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            مختبر التوافق · {BRAND_NAME_AR}
          </span>
          <h1 className="section-title">توافق الأبراج في الحب والزواج والعمل</h1>
          <p className="section-subtitle">
            اختر أي برجين لاكتشاف نسبة التفاهم العاطفي والعملي ونصائح تحسين التواصل بين جميع الأبراج الاثني عشر.
          </p>
        </div>
      </div>

      <div style={{ borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
        <SynastryLabWidget initialA="leo" initialB="libra" />
      </div>

      {/* Complete 12x12 = 144 SEO Matrix */}
      <div className="section-header-bar" style={{ marginTop: "2rem" }}>
        <div>
          <span className="eyebrow">المصفوفة الكاملة · توافق الأبراج الاثني عشر</span>
          <h2 className="section-title">جدول توافق جميع الأبراج الاثني عشر</h2>
          <p className="section-subtitle">
            اضغط على أي تقاطع بين برجين لفتح التقرير المفصّل للتوافق في الحب، الزواج، الشراكة المهنية، والأسئلة الشائعة.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "2rem", marginTop: "1.5rem" }}>
        {ZODIAC_SIGNS.map((signA) => (
          <section key={signA.slug}>
            <h3 className="font-serif" style={{ fontSize: "1.45rem", color: "var(--gold)", marginBottom: "0.75rem" }}>
              {signA.symbol} توافق {signA.fullNameAr} مع باقي الأبراج
            </h3>
            <div className="hairline-grid-4">
              {ZODIAC_SIGNS.map((signB) => {
                const rep = getCompatibilityReport(signA.slug, signB.slug)!;
                return (
                  <Link key={rep.pairSlug} href={`/compatibility/${rep.pairSlug}`} className="hairline-cell">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 600 }}>
                        {signA.nameAr} × {signB.nameAr}
                      </span>
                      <strong style={{ color: "var(--gold)" }}>{rep.overallScore}%</strong>
                    </div>
                    <div className="metric-bar-track">
                      <div className="metric-bar-fill" style={{ width: `${rep.overallScore}%` }} />
                    </div>
                    <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>{rep.harmonyTitleAr}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
