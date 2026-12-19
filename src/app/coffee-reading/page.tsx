import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { CoffeeStudioWidget } from "@/components/CoffeeStudioWidget";
import { AdBannerSlot } from "@/components/AdBannerSlot";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { getGeneratedArticles } from "@/lib/db";

export const metadata: Metadata = {
  title: "قراءة الفنجان الترفيهية وموسوعة رموز الفنجان",
  description:
    "صوّر فنجان قهوتك لتحليل الرموز عبر الرؤية الحاسوبية أو اختر رموز القاع والوسط والحافة وتصفّح موسوعة رموز الفنجان التراثية.",
  alternates: {
    canonical: `${SITE_URL}/coffee-reading/`,
  },
};

export default function CoffeeReadingHubPage() {
  const generatedCoffee = getGeneratedArticles("coffee", 12, 0);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `استوديو قراءة الفنجان ورموز الفنجان — ${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
        url: `${SITE_URL}/coffee-reading/`,
        inLanguage: "ar",
        description:
          "استوديو قراءة الفنجان الترفيهي وموسوعة رموز الفنجان التراثية باللغة العربية.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "قراءة الفنجان", item: `${SITE_URL}/coffee-reading/` },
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
        <strong style={{ color: "var(--gold)" }}>استوديو قراءة الفنجان</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            تراث ثقافي وترفيه · {BRAND_NAME_AR}
          </span>
          <h1 className="section-title">قراءة الفنجان الترفيهية وموسوعة رموز الفنجان</h1>
          <p className="section-subtitle">
            اكتشف الدلالات التراثية لرموز فنجان قهوتك عبر الكاميرا أو خريطة المناطق الثلاث بأسلوب ثقافي ترفيهي وإيجابي.
          </p>
        </div>
      </div>

      <div style={{ borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
        <CoffeeStudioWidget />
      </div>

      <div style={{ marginTop: "1.25rem" }}>
        <AdBannerSlot variant="rewarded" slotId="abrag-coffee-reward" />
      </div>

      {/* Complete 24-Symbol Encyclopedia */}
      <div className="section-header-bar" style={{ marginTop: "1.5rem" }}>
        <div>
          <span className="eyebrow">الموسوعة التراثية لرموز الفنجان</span>
          <h2 className="section-title">دليل أشهر {COFFEE_SYMBOLS.length} رمزاً في قراءة الفنجان</h2>
        </div>
      </div>

      <div className="hairline-grid-4">
        {COFFEE_SYMBOLS.map((sym) => (
          <Link key={sym.slug} href={`/coffee-reading/${sym.slug}`} className="hairline-cell">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="tag-pill tag-pill-gold">{sym.energyAr}</span>
              <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>{sym.categoryAr}</span>
            </div>
            <h3 className="font-serif" style={{ fontSize: "1.3rem", marginTop: "0.25rem" }}>
              رمز {sym.nameAr}
            </h3>
            <p style={{ fontSize: "0.83rem", color: "var(--ink-secondary)" }}>{sym.summaryAr}</p>
            <span style={{ marginTop: "auto", fontSize: "0.78rem", color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              القاع · الوسط · الحافة <ArrowLeft size={12} />
            </span>
          </Link>
        ))}
      </div>

      {generatedCoffee.length > 0 && (
        <section style={{ marginTop: "3rem" }}>
          <div className="section-header-bar">
            <h2 className="section-title">تفاسير رموز فنجان إضافية من مكتبة أبراج</h2>
          </div>
          <div className="hairline-grid-3">
            {generatedCoffee.map((g) => (
              <Link key={g.slug} href={`/coffee-reading/${g.slug}`} className="hairline-cell">
                <strong className="font-serif" style={{ fontSize: "1.15rem" }}>{g.titleAr}</strong>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{g.excerptAr}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
