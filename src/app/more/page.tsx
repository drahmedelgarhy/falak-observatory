import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { JsonLd } from "@/components/JsonLd";
import { ProArticleReaderBar } from "@/components/ProArticleReaderBar";
import { MoreHubClient } from "@/components/MoreHubClient";
import { buildBreadcrumbNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export const metadata: Metadata = {
  title: {
    absolute: `المزيد: أسرار وصفات وعيوب الأبراج، الطالع، واختبارات الشخصية | ${BRAND_NAME_AR}`,
  },
  description:
    "دليل شامل لكل أقسام أبراج نت: أسرار الأبراج، صفات ومميزات وعيوب كل برج، حاسبة طالع الأبراج والبرج الصيني، اختبارات حقيقية لتحليل الشخصية (MBTI، العنصر الطاغي، لغة الحب)، والاستوديوهات التفاعلية.",
  alternates: {
    canonical: `${SITE_URL}/more/`,
  },
};

export default function MoreHubPage() {
  const pageUrl = `${SITE_URL}/more/`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: pageUrl,
        name: `المزيد: أسرار وصفات الأبراج وطالع البرج واختبارات تحليل الشخصية | ${BRAND_NAME_AR}`,
        description:
          "استكشف أسرار وصفات ومميزات وعيوب الأبراج الاثني عشر، احسب برجك الطالع، وخض 3 اختبارات حقيقية لتحليل الشخصية بدون تنبؤات مستقبلية.",
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "المزيد وكل الأقسام", url: pageUrl },
      ]),
    ],
  };

  return (
    <div className="container pro-reader-page" style={{ paddingBottom: "4.5rem" }}>
      <JsonLd data={schema} />
      <ProArticleReaderBar
        title="المزيد · كل أقسام أبراج"
        categoryLabel="المزيد · كل الأقسام"
        href="/more"
        fallbackBackHref="/"
        shareUrl={pageUrl}
      />

      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>المزيد وكل الأقسام</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.45rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            موسوعة الأبراج · الطالع · اختبارات تحليل الشخصية
          </span>
          <h1 className="section-title">أسرار وصفات الأبراج واختبارات الشخصية</h1>
          <p className="section-subtitle">
            كل مميزات أبراج نت في مكان واحد: أسرار ومميزات وعيوب كل برج، حاسبة الطالع الفلكي، 3 اختبارات حقيقية لتحليل الشخصية، والاستوديوهات وأدوات الهدوء.
          </p>
        </div>
      </div>

      <MoreHubClient />
    </div>
  );
}
