import { EDITORIAL_ARTICLES } from "@/data/articles";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { SITE_URL, getPublishingWindow } from "@/lib/abrag-config";
import { buildDailyRoundupArticle, buildFullDailyZodiacArticle } from "@/lib/free-article-engine";
import { SITE_DESCRIPTION_AR, SITE_TITLE_AR } from "@/lib/seo-geo-aeo";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(dateIso: string): string {
  const dt = new Date(`${dateIso.slice(0, 10)}T20:00:00Z`);
  return Number.isNaN(dt.getTime()) ? new Date().toUTCString() : dt.toUTCString();
}

export async function GET() {
  const pub = getPublishingWindow();
  const roundup = buildDailyRoundupArticle(pub.activeHeadlineDateIso);

  interface FeedItem {
    title: string;
    link: string;
    description: string;
    pubDate: string;
    category: string;
  }

  const items: FeedItem[] = [
    {
      title: roundup.titleAr,
      link: `${SITE_URL}/daily-horoscopes/`,
      description: roundup.metaDescription,
      pubDate: toRfc822(roundup.dateIso),
      category: "حظك اليوم والأبراج اليومية",
    },
    ...ZODIAC_SIGNS.map((sign) => {
      const art = buildFullDailyZodiacArticle(sign.slug, pub.activeHeadlineDateIso);
      return {
        title: `حظك اليوم ${sign.fullNameAr} (${pub.activeHeadlineDateArabic})`,
        link: `${SITE_URL}/daily-horoscopes/${sign.slug}/`,
        description: art.metaDescription,
        pubDate: toRfc822(art.dateIso),
        category: sign.fullNameAr,
      };
    }),
    ...EDITORIAL_ARTICLES.slice(0, 8).map((art) => ({
      title: art.titleAr,
      link: `${SITE_URL}/articles/${art.slug}/`,
      description: art.subtitleAr,
      pubDate: toRfc822(art.publishedAt),
      category: art.categoryLabelAr,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE_AR)}</title>
    <link>${escapeXml(`${SITE_URL}/`)}</link>
    <description>${escapeXml(SITE_DESCRIPTION_AR)}</description>
    <language>ar</language>
    <lastBuildDate>${escapeXml(new Date().toUTCString())}</lastBuildDate>
    <atom:link href="${escapeXml(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml" />
${items
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="true">${escapeXml(item.link)}</guid>
      <description>${escapeXml(item.description)}</description>
      <category>${escapeXml(item.category)}</category>
      <pubDate>${escapeXml(item.pubDate)}</pubDate>
    </item>`
  )
  .join("\n")}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
