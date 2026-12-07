import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/**
 * SEO + GEO Compliant robots.txt (per Google Search Central & seo-geo guidelines)
 * Explicitly allows Search & AI Citability Crawlers (Googlebot, OAI-SearchBot, Claude-SearchBot,
 * PerplexityBot, Applebot) while keeping training bots cleanly documented and /api & /admin restricted.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://drahmedelgarhy.github.io/falak-observatory";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin"],
      },
      // Search & AI Search Citability Crawlers (Explicit Allow)
      {
        userAgent: ["Googlebot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "Applebot", "Bingbot"],
        allow: "/",
        disallow: ["/api/", "/admin"],
      },
      // Model Training Crawlers (Managed separately from search citability)
      {
        userAgent: ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended"],
        allow: "/",
        disallow: ["/api/", "/admin"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
