import { NextResponse } from "next/server";
import { getGeneratedArticles, getPlatformStats } from "@/lib/db";

export async function GET() {
  try {
    const stats = getPlatformStats();
    const recentArticles = getGeneratedArticles(undefined, 12, 0).map((a) => ({
      slug: a.slug,
      category: a.category,
      subcategory: a.subcategory,
      titleAr: a.titleAr,
      provider: a.provider,
      publishedAt: a.publishedAt,
    }));
    return NextResponse.json({
      ok: true,
      stats,
      recentArticles,
      aiKeysConfigured: {
        gemini: Boolean(process.env.GEMINI_API_KEY),
        openai: Boolean(process.env.OPENAI_API_KEY),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Stats failed" },
      { status: 500 }
    );
  }
}
