import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { JsonLd } from "@/components/JsonLd";
import { ProArticleReaderBar } from "@/components/ProArticleReaderBar";
import { SleepMixerClient } from "@/components/SleepMixerClient";
import { buildBreadcrumbNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export const metadata: Metadata = {
  title: { absolute: `أصوات النوم العميق والاسترخاء (20 صوتاً) | ${BRAND_NAME_AR}` },
  description:
    "استمع وامزج 20 صوتاً طبيعياً وهادئاً للنوم العميق والاسترخاء: المطر، أمواج البحر، بابور الجاز، المروحة، الغسالة، والضوضاء البيضاء مع معاينة 5 ثوانٍ ومؤقت نوم.",
  alternates: {
    canonical: `${SITE_URL}/sleep/`,
  },
};

export default function SleepSoundsPage() {
  const pageUrl = `${SITE_URL}/sleep/`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: pageUrl,
        name: `أصوات النوم العميق والاسترخاء | ${BRAND_NAME_AR}`,
        description:
          "مكتبة مجانية تضم 20 صوتاً طبيعياً وهادئاً للنوم العميق والاسترخاء مع إمكانية الدمج المباشر ومؤقت الإيقاف التلقائي.",
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "أصوات النوم والاسترخاء", url: pageUrl },
      ]),
    ],
  };

  return (
    <div className="container pro-reader-page" style={{ paddingBottom: "4.5rem" }}>
      <JsonLd data={schema} />
      <ProArticleReaderBar
        title="أصوات النوم العميق والاسترخاء"
        categoryLabel="النوم والاسترخاء"
        href="/sleep"
        fallbackBackHref="/"
        shareUrl={pageUrl}
      />

      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/wellness">المزيد والهدوء</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>أصوات النوم العميق</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            مكتبة النوم العميق والاسترخاء · 20 صوتاً
          </span>
          <h1 className="section-title">أصوات النوم العميق والضوضاء البيضاء</h1>
          <p className="section-subtitle">
            امزج صوت المطر والبحر وبابور الجاز والمدفأة والمروحة والضوضاء البيضاء مع معاينة 5 ثوانٍ ومؤقت نوم ذكي.
          </p>
        </div>
        <Link href="/wellness" className="btn-outline btn-sm">
          التنفس والتركيز والمفكرة ←
        </Link>
      </div>

      <SleepMixerClient />
    </div>
  );
}
