import type { Metadata } from "next";
import Link from "next/link";
import {
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  SITE_URL,
  getPublishingWindow,
} from "@/lib/abrag-config";
import { buildDailyRoundupArticle } from "@/lib/free-article-engine";
import { DailyHoroscopesLiveClient } from "@/components/DailyHoroscopesLiveClient";
import { JsonLd } from "@/components/JsonLd";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { buildBreadcrumbNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export async function generateMetadata(): Promise<Metadata> {
  const pub = getPublishingWindow();
  const roundup = buildDailyRoundupArticle(pub.activeHeadlineDateIso);
  return {
    title: "حظك اليوم والأبراج اليومية — تحديث يومي لجميع الأبراج",
    description: roundup.metaDescription,
    alternates: {
      canonical: `${SITE_URL}/daily-horoscopes/`,
    },
    openGraph: {
      title: roundup.titleAr,
      description: roundup.metaDescription,
      images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675 }],
    },
  };
}

export default function DailyHoroscopesRoundupPage() {
  const pub = getPublishingWindow();
  const featured = buildDailyRoundupArticle(pub.activeHeadlineDateIso);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: `${SITE_URL}/daily-horoscopes/`,
        name: "حظك اليوم والأبراج اليومية — تحديث يومي لجميع الأبراج",
        description: featured.metaDescription,
        dateModified: featured.dateIso,
        speakableSelectors: ["h1", ".quick-answer-text"],
      }),
      {
        "@type": "Article",
        headline: featured.titleAr,
        description: featured.metaDescription,
        image: `${SITE_URL}${ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover}`,
        datePublished: featured.dateIso,
        dateModified: featured.dateIso,
        wordCount: featured.wordCount,
        inLanguage: "ar",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "ItemList",
        name: "الأبراج اليومية الاثنا عشر",
        itemListElement: ZODIAC_SIGNS.map((sign, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: `${sign.fullNameAr} — حظك اليوم`,
          url: `${SITE_URL}/horoscope/${sign.slug}/`,
        })),
      },
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "حظك اليوم والأبراج اليومية", url: `${SITE_URL}/daily-horoscopes/` },
      ]),
    ],
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={schema} />

      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>حظك اليوم والأبراج اليومية الشاملة</strong>
      </nav>

      <DailyHoroscopesLiveClient
        initialTodayIso={pub.todayIso}
        initialTomorrowIso={pub.tomorrowIso}
        initialIsTomorrowPublished={pub.isTomorrowPublished}
      />
    </div>
  );
}
