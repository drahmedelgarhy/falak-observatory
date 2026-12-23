import type { Metadata } from "next";
import Link from "next/link";
import { CommunityHub } from "@/components/CommunityHub";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

export const metadata: Metadata = {
  title: `المجتمع — ${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
  description:
    "تصفح أحدث المنشورات والصور والريلز وشارك يومياتك وأصدقاءك على منصة أبراج.",
  alternates: {
    canonical: `${SITE_URL}/community/`,
  },
};

export default function CommunityPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `مجتمع ${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
        url: `${SITE_URL}/community/`,
        inLanguage: "ar",
        description:
          "مساحة اجتماعية هادئة للمنشورات والصور والريلز والأصدقاء على منصة أبراج.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "مجتمع أبراج", item: `${SITE_URL}/community/` },
        ],
      },
    ],
  };

  return (
    <div className="container feed-page-shell">
      <JsonLd data={schema} />
      <div
        className="editorial-pane"
        style={{
          marginBottom: "1.25rem",
          padding: "1rem 1.25rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
        }}
      >
        <div>
          <span className="eyebrow">مساحة نقاش ثقافية تحت الإشراف البشري · {BRAND_DOMAIN}</span>
          <h1 className="font-serif" style={{ fontSize: "clamp(1.25rem, 2vw, 1.55rem)", margin: "0.2rem 0 0" }}>
            مجتمع {BRAND_NAME_AR} التفاعلي
          </h1>
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
            <strong>قواعد النشر والإشراف البشري:</strong> يلتزم الأعضاء بالاحترام المتبادل ومشاركة المحتوى الأصلي الإيجابي؛ وتُراجع البلاغات والمنشورات وفق{" "}
            <Link href="/terms" style={{ color: "var(--gold)", textDecoration: "underline" }}>شروط الاستخدام</Link>.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <Link href="/daily-horoscopes" className="btn-outline btn-sm">حظك اليوم</Link>
          <Link href="/articles" className="btn-outline btn-sm">مجلة المقالات</Link>
        </div>
      </div>
      <CommunityHub />
    </div>
  );
}
