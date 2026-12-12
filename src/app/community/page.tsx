import type { Metadata } from "next";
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
      <CommunityHub />
    </div>
  );
}
