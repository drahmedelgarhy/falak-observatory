import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { JsonLd } from "@/components/JsonLd";
import { ProArticleReaderBar } from "@/components/ProArticleReaderBar";
import { MadarWellnessClient } from "@/components/MadarWellnessClient";
import { buildBreadcrumbNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export const metadata: Metadata = {
  title: { absolute: `الهدوء وتطوير الذات: التنفس والتركيز والمفكرة | ${BRAND_NAME_AR}` },
  description:
    "مساحة الهدوء وتطوير الذات في أبراج نت: تمارين التنفس الموجهة، مؤقت التركيز العميق، المفكرة الخاصة، اختبار الشخصية MBTI، وبوصلة القرار الموضوعي.",
  alternates: {
    canonical: `${SITE_URL}/wellness/`,
  },
};

export default function WellnessMorePage() {
  const pageUrl = `${SITE_URL}/wellness/`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: pageUrl,
        name: `مساحة الهدوء وتطوير الذات | ${BRAND_NAME_AR}`,
        description:
          "تمارين التنفس للنوم والتركيز، مؤقت العمل العميق، المفكرة الخاصة، اختبار MBTI، وبوصلة اتخاذ القرار.",
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "الهدوء وتطوير الذات", url: pageUrl },
      ]),
    ],
  };

  return (
    <div className="container pro-reader-page" style={{ paddingBottom: "4.5rem" }}>
      <JsonLd data={schema} />
      <ProArticleReaderBar
        title="مساحة الهدوء وتطوير الذات"
        categoryLabel="المزيد · الهدوء والتركيز"
        href="/wellness"
        fallbackBackHref="/"
        shareUrl={pageUrl}
      />

      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>المزيد · الهدوء وتطوير الذات</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            أدوات الهدوء والتركيز وتطوير الذات
          </span>
          <h1 className="section-title">التنفس، التركيز، المفكرة الخاصة، وبوصلة القرار</h1>
          <p className="section-subtitle">
            أدوات عملية يومية للهدوء النفسي وتنظيم الذهن تعمل بالكامل بدون إنترنت، إلى جانب مكتبة أصوات النوم العميق.
          </p>
        </div>
        <Link href="/sleep" className="btn-primary btn-sm">
          أصوات النوم (20 صوتاً) ←
        </Link>
      </div>

      <MadarWellnessClient />
    </div>
  );
}
