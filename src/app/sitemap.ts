import type { MetadataRoute } from "next";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { getAll144CompatibilityPairs } from "@/data/compatibility";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import { SEED_MEMBERS, SEED_POSTS } from "@/data/community-seed";
import { getGeneratedArticles } from "@/lib/db";
import { SITE_URL } from "@/lib/abrag-config";
import {
  getAutoPublishedGeneralArticles,
} from "@/lib/free-article-engine";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL.replace(/\/+$/, "");
  const pageUrl = (routePath: string) => {
    const clean = routePath.startsWith("/") ? routePath : `/${routePath}`;
    return `${baseUrl}${clean.endsWith("/") ? clean : `${clean}/`}`;
  };
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: pageUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: pageUrl("/community"), lastModified: now, changeFrequency: "hourly", priority: 0.96 },
    { url: pageUrl("/daily-horoscopes"), lastModified: now, changeFrequency: "daily", priority: 0.98 },
    { url: pageUrl("/astrologers"), lastModified: now, changeFrequency: "weekly", priority: 0.94 },
    { url: pageUrl("/face-reading"), lastModified: now, changeFrequency: "weekly", priority: 0.92 },
    { url: pageUrl("/palm-reading"), lastModified: now, changeFrequency: "weekly", priority: 0.92 },
    { url: pageUrl("/coffee-reading"), lastModified: now, changeFrequency: "daily", priority: 0.92 },
    { url: pageUrl("/compatibility"), lastModified: now, changeFrequency: "weekly", priority: 0.96 },
    { url: pageUrl("/dreams"), lastModified: now, changeFrequency: "daily", priority: 0.94 },
    { url: pageUrl("/sleep"), lastModified: now, changeFrequency: "weekly", priority: 0.92 },
    { url: pageUrl("/wellness"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: pageUrl("/birth-chart"), lastModified: now, changeFrequency: "weekly", priority: 0.94 },
    { url: pageUrl("/more"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: pageUrl("/tools"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: pageUrl("/articles"), lastModified: now, changeFrequency: "daily", priority: 0.94 },
    { url: pageUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: pageUrl("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: pageUrl("/vip"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: pageUrl("/privacy"), lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: pageUrl("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.5 },
  ];

  // Community Posts & Official Reels (Google SEO DiscussionForumPosting / VideoObject)
  for (const post of SEED_POSTS) {
    entries.push({
      url: pageUrl(`/community/post/${post.slug}`),
      lastModified: new Date(post.createdAt),
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  // Public Community Member Instagram-style Profiles
  for (const m of SEED_MEMBERS) {
    entries.push({
      url: pageUrl(`/community/member/${m.username}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.84,
    });
  }

  // 12 Zodiac Sign Daily Portals (+750-word articles refreshed nightly at 10 PM)
  for (const sign of ZODIAC_SIGNS) {
    entries.push({
      url: pageUrl(`/horoscope/${sign.slug}`),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.98,
    });
  }

  // 12 Permanent Evergreen Daily Horoscope Pages (same URL forever, refreshed nightly at 10 PM)
  for (const sign of ZODIAC_SIGNS) {
    entries.push({
      url: pageUrl(`/daily-horoscopes/${sign.slug}`),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.98,
    });
  }

  // Permanent General Magazine Articles (+2 new evergreen articles/day)
  for (const g of getAutoPublishedGeneralArticles()) {
    entries.push({
      url: pageUrl(`/articles/${g.slug}`),
      lastModified: new Date(g.dateIso),
      changeFrequency: "monthly",
      priority: 0.86,
    });
  }

  // 8 Famous Astrologers Cultural Pages
  for (const ex of FAMOUS_ASTROLOGERS) {
    entries.push({
      url: pageUrl(`/astrologers/${ex.slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.88,
    });
  }

  // 144 Compatibility Pairs
  for (const pair of getAll144CompatibilityPairs()) {
    entries.push({
      url: pageUrl(`/compatibility/${pair.pairSlug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  // Dreams Encyclopedia
  for (const dream of DREAM_ENTRIES) {
    entries.push({
      url: pageUrl(`/dreams/${dream.slug}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.82,
    });
  }

  // Coffee Cup Symbols
  for (const sym of COFFEE_SYMBOLS) {
    entries.push({
      url: pageUrl(`/coffee-reading/${sym.slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  // Magazine Articles
  for (const art of EDITORIAL_ARTICLES) {
    entries.push({
      url: pageUrl(`/articles/${art.slug}`),
      lastModified: new Date(art.publishedAt),
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  // Note: 366 /birthdays/[mmdd]/ pages remain live HTTP 200 and internally linked from every sign hub,
  // but are intentionally omitted from sitemap.xml so Google concentrates crawl budget & authority
  // on the ~300 flagship high-value editorial pages (eliminating Discovered - not indexed dilution).

  // Dynamic Free Factory Generated Articles (toward 5,000–100,000 articles)
  const generated = getGeneratedArticles(undefined, 10000, 0);
  for (const g of generated) {
    const prefix = g.category === "dreams" ? "dreams" : g.category === "coffee" ? "coffee-reading" : "articles";
    entries.push({
      url: pageUrl(`/${prefix}/${g.slug}`),
      lastModified: new Date(g.publishedAt || now),
      changeFrequency: "monthly",
      priority: 0.78,
    });
  }

  return entries;
}
