import type { MetadataRoute } from "next";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { getAll144CompatibilityPairs } from "@/data/compatibility";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { EDITORIAL_ARTICLES, getAll366BirthdaySlugs } from "@/data/articles";
import { getGeneratedArticles } from "@/lib/db";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://drahmedelgarhy.github.io/falak-observatory";
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/dreams`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/coffee-reading`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/compatibility`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/articles`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/vip`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
  ];

  // 12 Zodiac Sign Portals (Daily refreshed)
  for (const sign of ZODIAC_SIGNS) {
    entries.push({
      url: `${baseUrl}/horoscope/${sign.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    });
  }

  // 144 Zodiac Compatibility Pages
  for (const pair of getAll144CompatibilityPairs()) {
    entries.push({
      url: `${baseUrl}/compatibility/${pair.pairSlug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  }

  // Seeded Dreams Encyclopedia
  for (const dream of DREAM_ENTRIES) {
    entries.push({
      url: `${baseUrl}/dreams/${dream.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  // Seeded Coffee Cup Symbols
  for (const sym of COFFEE_SYMBOLS) {
    entries.push({
      url: `${baseUrl}/coffee-reading/${sym.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  // Flagship Magazine Articles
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

  // Dynamically Generated Articles from 100K Content Factory (up to 45,000 per sitemap chunk)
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
