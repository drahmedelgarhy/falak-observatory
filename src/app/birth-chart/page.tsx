import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { JsonLd } from "@/components/JsonLd";
import { ProArticleReaderBar } from "@/components/ProArticleReaderBar";
import { NatalChartWheel } from "@/components/NatalChartWheel";
import { buildBreadcrumbNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export const metadata: Metadata = {
  title: {
    absolute: `الخريطة الفلكية الكاملة (خريطة الميلاد 360° والبيوت الـ 12) | ${BRAND_NAME_AR}`,
  },
  description:
    "ارسم خريطتك الفلكية الكاملة 360° بدقة: البيوت الاثنا عشر (I–XII)، مواقع الكواكب السبعة، الطالع (AC)، وسط السماء (MC) والزوايا الهندسية.",
  alternates: {
    canonical: `${SITE_URL}/birth-chart/`,
  },
};

export default function BirthChartPage() {
  const pageUrl = `${SITE_URL}/birth-chart/`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: pageUrl,
        name: `الخريطة الفلكية الكاملة (خريطة الميلاد 360°) | ${BRAND_NAME_AR}`,
        description:
          "أداة تفاعلية لرسم خريطة الميلاد الفلكية الكاملة مع البيوت الاثني عشر ومواقع الكواكب والبرج الطالع وتوازن العناصر الأربعة.",
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "المزيد", url: `${SITE_URL}/more/` },
        { name: "الخريطة الفلكية الكاملة", url: pageUrl },
      ]),
    ],
  };

  return (
    <div className="container pro-reader-page" style={{ paddingBottom: "4.5rem" }}>
      <JsonLd data={schema} />
      <ProArticleReaderBar
        title="الخريطة الفلكية الكاملة"
        categoryLabel="الخريطة الفلكية 360°"
        href="/birth-chart"
        fallbackBackHref="/more"
        shareUrl={pageUrl}
      />

      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/more">المزيد</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>الخريطة الفلكية الكاملة</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.45rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            مرصد خريطة الميلاد · دائرة 360° والبيوت الـ 12
          </span>
          <h1 className="section-title">الخريطة الفلكية الكاملة (خريطة ميلادك)</h1>
          <p className="section-subtitle">
            أدخل تاريخ وساعة ومكان ميلادك لرسم خريطة فلكية كاملة تعرض الأبراج والبيوت الاثني عشر ومواقع الكواكب والزوايا الهندسية بدقة تفاعلية.
          </p>
        </div>
      </div>

      <NatalChartWheel />
    </div>
  );
}
