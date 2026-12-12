import type { MetadataRoute } from "next";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { getAll144CompatibilityPairs } from "@/data/compatibility";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { EDITORIAL_ARTICLES, getAll366BirthdaySlugs } from "@/data/articles";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import { SEED_MEMBERS, SEED_POSTS } from "@/data/community-seed";
import { getGeneratedArticles } from "@/lib/db";
import { SITE_URL } from "@/lib/abrag-config";
import {
  getAutoPublishedDailySignArticles,
  getAutoPublishedGeneralArticles,
} from "@/lib/free-article-engine";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/community`, lastModified: now, changeFrequency: "hourly", priority: 0.96 },
    { url: `${baseUrl}/daily-horoscopes`, lastModified: now, changeFrequency: "daily", priority: 0.98 },
    { url: `${baseUrl}/astrologers`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/face-reading`, lastModified: now, changeFrequency: "weekly", priority: 0.92 },
    { url: `${baseUrl}/palm-reading`, lastModified: now, changeFrequency: "weekly", priority: 0.92 },
    { url: `${baseUrl}/coffee-reading`, lastModified: now, changeFrequency: "daily", priority: 0.92 },
    { url: `${baseUrl}/compatibility`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/dreams`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/articles`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/vip`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
  ];

  // Community Posts & Official Reels (Google SEO DiscussionForumPosting / VideoObject)
  for (const post of SEED_POSTS) {
    entries.push({
      url: `${baseUrl}/community/post/${post.slug}`,
      lastModified: new Date(post.createdAt),
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  // Public Community Member Instagram-style Profiles
  for (const m of SEED_MEMBERS) {
    entries.push({
      url: `${baseUrl}/community/member/${m.username}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.84,
    });
  }

  // 12 Zodiac Sign Daily Portals (+750-word articles refreshed nightly at 10 PM)
  for (const sign of ZODIAC_SIGNS) {
    entries.push({
      url: `${baseUrl}/horoscope/${sign.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.96,
    });
  }

  // 12 Auto-Published Standalone Daily Sign Articles + 2 New General Zodiac Articles/Day (15 articles/day total)
  for (const d of getAutoPublishedDailySignArticles()) {
    entries.push({
      url: `${baseUrl}/articles/${d.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.92,
    });
  }
  for (const g of getAutoPublishedGeneralArticles()) {
    entries.push({
      url: `${baseUrl}/articles/${g.slug}`,
      lastModified: new Date(g.dateIso),
      changeFrequency: "monthly",
      priority: 0.86,
    });
  }

  // 8 Famous Astrologers Cultural Pages
  for (const ex of FAMOUS_ASTROLOGERS) {
    entries.push({
      url: `${baseUrl}/astrologers/${ex.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.88,
    });
  }

  // 144 Compatibility Pairs
  for (const pair of getAll144CompatibilityPairs()) {
    entries.push({
      url: `${baseUrl}/compatibility/${pair.pairSlug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  // Dreams Encyclopedia
  for (const dream of DREAM_ENTRIES) {
    entries.push({
      url: `${baseUrl}/dreams/${dream.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.82,
    });
  }

  // Coffee Cup Symbols
  for (const sym of COFFEE_SYMBOLS) {
    entries.push({
      url: `${baseUrl}/coffee-reading/${sym.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  // Magazine Articles
  for (const art of EDITORIAL_ARTICLES) {
    entries.push({
      url: `${baseUrl}/articles/${art.slug}`,
      lastModified: new Date(art.publishedAt),
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  // 366 Birthday Pages
  for (const mmdd of getAll366BirthdaySlugs()) {
    entries.push({
      url: `${baseUrl}/birthdays/${mmdd}`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.72,
    });
  }

  // Dynamic Free Factory Generated Articles (toward 5,000–100,000 articles)
  const generated = getGeneratedArticles(undefined, 10000, 0);
  for (const g of generated) {
    const prefix = g.category === "dreams" ? "dreams" : g.category === "coffee" ? "coffee-reading" : "articles";
    entries.push({
      url: `${baseUrl}/${prefix}/${g.slug}`,
      lastModified: new Date(g.publishedAt || now),
      changeFrequency: "monthly",
      priority: 0.78,
    });
  }

  return entries;
}
