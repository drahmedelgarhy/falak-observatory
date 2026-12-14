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

export async function generateMetadata(): Promise<Metadata> {
  const pub = getPublishingWindow();
  const roundup = buildDailyRoundupArticle(pub.activeHeadlineDateIso);
  return {
    title: "حظك اليوم والأبراج اليومية — تحديث يومي الساعة 10 مساءً",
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
      {
        "@type": "Article",
        headline: featured.titleAr,
        description: featured.metaDescription,
        image: `${SITE_URL}${ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover}`,
        datePublished: featured.dateIso,
        dateModified: featured.dateIso,
        wordCount: featured.wordCount,
        inLanguage: "ar",
        publisher: { "@type": "Organization", name: `${BRAND_NAME_AR} (${BRAND_DOMAIN})`, url: SITE_URL },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "حظك اليوم والأبراج اليومية", item: `${SITE_URL}/daily-horoscopes/` },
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
