import type { MetadataRoute } from "next";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { getAll144CompatibilityPairs } from "@/data/compatibility";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import { SEED_MEMBERS, SEED_POSTS } from "@/data/community-seed";
import { getGeneratedArticles } from "@/lib/db";
import { SITE_URL, getPublishingWindow } from "@/lib/abrag-config";
import {
  getAutoPublishedGeneralArticles,
} from "@/lib/free-article-engine";

export const dynamic = "force-static";

/** Real Git-verified content modification dates per section (never mass-stamped with build time) */
const CONTENT_DATES = {
  evergreenSigns: new Date("2026-12-31T00:00:00Z"),
  compatibility: new Date("2026-12-14T00:00:00Z"),
  dreams: new Date("2026-12-07T00:00:00Z"),
  coffee: new Date("2026-12-10T00:00:00Z"),
  astrologers: new Date("2026-12-10T00:00:00Z"),
  studios: new Date("2026-12-19T00:00:00Z"),
  sleep: new Date("2026-12-30T00:00:00Z"),
  wellness: new Date("2026-12-24T00:00:00Z"),
  birthChart: new Date("2026-12-26T00:00:00Z"),
  madar: new Date("2026-12-31T00:00:00Z"),
  articlesHub: new Date("2026-12-31T00:00:00Z"),
  communityHub: new Date("2026-12-14T00:00:00Z"),
  toolsAndMore: new Date("2026-12-25T00:00:00Z"),
  institutional: new Date("2026-12-14T00:00:00Z"),
} as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL.replace(/\/+$/, "");
  const pageUrl = (routePath: string) => {
    const clean = routePath.startsWith("/") ? routePath : `/${routePath}`;
    return `${baseUrl}${clean.endsWith("/") ? clean : `${clean}/`}`;
  };
  const pub = getPublishingWindow();
  const dailyDate = new Date(`${pub.activeHeadlineDateIso}T00:00:00Z`);

  const entries: MetadataRoute.Sitemap = [
    { url: pageUrl("/"), lastModified: dailyDate, changeFrequency: "daily", priority: 1.0 },
    { url: pageUrl("/daily-horoscopes"), lastModified: dailyDate, changeFrequency: "daily", priority: 0.98 },
    { url: pageUrl("/community"), lastModified: CONTENT_DATES.communityHub, changeFrequency: "weekly", priority: 0.8 },
    { url: pageUrl("/astrologers"), lastModified: CONTENT_DATES.astrologers, changeFrequency: "monthly", priority: 0.9 },
    { url: pageUrl("/face-reading"), lastModified: CONTENT_DATES.studios, changeFrequency: "monthly", priority: 0.88 },
    { url: pageUrl("/palm-reading"), lastModified: CONTENT_DATES.studios, changeFrequency: "monthly", priority: 0.88 },
    { url: pageUrl("/coffee-reading"), lastModified: CONTENT_DATES.coffee, changeFrequency: "monthly", priority: 0.9 },
    { url: pageUrl("/compatibility"), lastModified: CONTENT_DATES.compatibility, changeFrequency: "monthly", priority: 0.94 },
    { url: pageUrl("/dreams"), lastModified: CONTENT_DATES.dreams, changeFrequency: "monthly", priority: 0.92 },
    { url: pageUrl("/sleep"), lastModified: CONTENT_DATES.sleep, changeFrequency: "monthly", priority: 0.9 },
    { url: pageUrl("/wellness"), lastModified: CONTENT_DATES.wellness, changeFrequency: "monthly", priority: 0.86 },
    { url: pageUrl("/birth-chart"), lastModified: CONTENT_DATES.birthChart, changeFrequency: "monthly", priority: 0.92 },
    { url: pageUrl("/madar"), lastModified: CONTENT_DATES.madar, changeFrequency: "monthly", priority: 0.88 },
    { url: pageUrl("/more"), lastModified: CONTENT_DATES.toolsAndMore, changeFrequency: "monthly", priority: 0.82 },
    { url: pageUrl("/tools"), lastModified: CONTENT_DATES.toolsAndMore, changeFrequency: "monthly", priority: 0.86 },
    { url: pageUrl("/articles"), lastModified: CONTENT_DATES.articlesHub, changeFrequency: "weekly", priority: 0.92 },
    { url: pageUrl("/about"), lastModified: CONTENT_DATES.institutional, changeFrequency: "monthly", priority: 0.78 },
    { url: pageUrl("/contact"), lastModified: CONTENT_DATES.institutional, changeFrequency: "monthly", priority: 0.68 },
    { url: pageUrl("/vip"), lastModified: CONTENT_DATES.institutional, changeFrequency: "monthly", priority: 0.68 },
    { url: pageUrl("/privacy"), lastModified: CONTENT_DATES.institutional, changeFrequency: "yearly", priority: 0.5 },
    { url: pageUrl("/terms"), lastModified: CONTENT_DATES.institutional, changeFrequency: "yearly", priority: 0.5 },
  ];

  // Community Posts & Official Reels (Google SEO DiscussionForumPosting / VideoObject)
  for (const post of SEED_POSTS) {
    entries.push({
      url: pageUrl(`/community/post/${post.slug}`),
      lastModified: new Date(post.createdAt),
      changeFrequency: "weekly",
      priority: 0.88,
    });
  }

  // Public Community Member Profiles (include only profiles with substantive bio content; exclude empty seed stubs)
  for (const m of SEED_MEMBERS) {
    if (m.bio && m.bio.trim().length >= 30) {
      entries.push({
        url: pageUrl(`/community/member/${m.username}`),
        lastModified: new Date(m.joinedAt),
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
  }

  // 12 Evergreen Zodiac Sign Encyclopedia Portals (use actual evergreen content modification date, not daily clock)
  for (const sign of ZODIAC_SIGNS) {
    entries.push({
      url: pageUrl(`/horoscope/${sign.slug}`),
      lastModified: CONTENT_DATES.evergreenSigns,
      changeFrequency: "weekly",
      priority: 0.98,
    });
  }

  // 12 Permanent Daily Horoscope Pages (genuinely refreshed daily at 10 PM Cairo time)
  for (const sign of ZODIAC_SIGNS) {
    entries.push({
      url: pageUrl(`/daily-horoscopes/${sign.slug}`),
      lastModified: dailyDate,
      changeFrequency: "daily",
      priority: 0.98,
    });
  }

  // Frozen Verified Evergreen General Magazine Articles (56 preserved URLs, zero future repetitive generation)
  for (const g of getAutoPublishedGeneralArticles()) {
    entries.push({
      url: pageUrl(`/articles/${g.slug}`),
      lastModified: new Date(`${g.dateIso}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.84,
    });
  }

  // 8 Famous Astrologers Cultural Pages
  for (const ex of FAMOUS_ASTROLOGERS) {
    entries.push({
      url: pageUrl(`/astrologers/${ex.slug}`),
      lastModified: CONTENT_DATES.astrologers,
      changeFrequency: "monthly",
      priority: 0.86,
    });
  }

  // 144 Compatibility Pairs
  for (const pair of getAll144CompatibilityPairs()) {
    entries.push({
      url: pageUrl(`/compatibility/${pair.pairSlug}`),
      lastModified: CONTENT_DATES.compatibility,
      changeFrequency: "monthly",
      priority: 0.84,
    });
  }

  // Dreams Encyclopedia
  for (const dream of DREAM_ENTRIES) {
    entries.push({
      url: pageUrl(`/dreams/${dream.slug}`),
      lastModified: CONTENT_DATES.dreams,
      changeFrequency: "monthly",
      priority: 0.82,
    });
  }

  // Coffee Cup Symbols
  for (const sym of COFFEE_SYMBOLS) {
    entries.push({
      url: pageUrl(`/coffee-reading/${sym.slug}`),
      lastModified: CONTENT_DATES.coffee,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  // Magazine Articles
  for (const art of EDITORIAL_ARTICLES) {
    entries.push({
      url: pageUrl(`/articles/${art.slug}`),
      lastModified: new Date(art.publishedAt),
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  // Note: 366 /birthdays/[mmdd]/ pages remain live HTTP 200 and internally linked from every sign hub,
  // but are intentionally omitted from sitemap.xml so Google concentrates crawl budget & authority
  // on the ~320 flagship high-value editorial pages.

  // Dynamic Free Factory Generated Articles (only if present in SQLite)
  const generated = getGeneratedArticles(undefined, 10000, 0);
  for (const g of generated) {
    const prefix = g.category === "dreams" ? "dreams" : g.category === "coffee" ? "coffee-reading" : "articles";
    entries.push({
      url: pageUrl(`/${prefix}/${g.slug}`),
      lastModified: new Date(g.publishedAt || CONTENT_DATES.articlesHub),
      changeFrequency: "monthly",
      priority: 0.78,
    });
  }

  return entries;
}
