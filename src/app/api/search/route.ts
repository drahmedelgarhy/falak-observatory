import { NextRequest, NextResponse } from "next/server";
import { normalizeArabic } from "@/lib/astronomy";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { searchGeneratedArticles } from "@/lib/db";

export interface SearchHit {
  type: "zodiac" | "dream" | "coffee" | "article";
  typeLabelAr: string;
  titleAr: string;
  excerptAr: string;
  href: string;
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() || "";
  if (!q) {
    return NextResponse.json({ query: "", hits: [] });
  }

  const normQ = normalizeArabic(q);
  const hits: SearchHit[] = [];

  for (const sign of ZODIAC_SIGNS) {
    const hay = normalizeArabic(`${sign.fullNameAr} ${sign.nameAr} ${sign.element} ${sign.rulingPlanetAr} ${sign.overviewAr}`);
    if (hay.includes(normQ)) {
      hits.push({
        type: "zodiac",
        typeLabelAr: "بوابة برج",
        titleAr: `${sign.fullNameAr} — حظك اليوم وصفاته الكاملة`,
        excerptAr: sign.overviewAr,
        href: `/horoscope/${sign.slug}`,
      });
    }
  }

  for (const dream of DREAM_ENTRIES) {
    const hay = normalizeArabic(`${dream.titleAr} ${dream.symbolAr} ${dream.keywords.join(" ")} ${dream.excerptAr}`);
    if (hay.includes(normQ)) {
      hits.push({
        type: "dream",
        typeLabelAr: "تفسير الأحلام",
        titleAr: dream.titleAr,
        excerptAr: dream.excerptAr,
        href: `/dreams/${dream.slug}`,
      });
    }
  }

  for (const sym of COFFEE_SYMBOLS) {
    const hay = normalizeArabic(`${sym.nameAr} ${sym.keywords.join(" ")} ${sym.summaryAr}`);
    if (hay.includes(normQ)) {
      hits.push({
        type: "coffee",
        typeLabelAr: "رموز الفنجان",
        titleAr: `تفسير رمز ${sym.nameAr} في قراءة الفنجان`,
        excerptAr: sym.summaryAr,
        href: `/coffee-reading/${sym.slug}`,
      });
    }
  }

  for (const art of EDITORIAL_ARTICLES) {
    const hay = normalizeArabic(`${art.titleAr} ${art.subtitleAr} ${art.tags.join(" ")}`);
    if (hay.includes(normQ)) {
      hits.push({
        type: "article",
        typeLabelAr: art.categoryLabelAr,
        titleAr: art.titleAr,
        excerptAr: art.subtitleAr,
        href: `/articles/${art.slug}`,
      });
    }
  }

  // Also search dynamically generated SQLite 100K-factory articles
  const genHits = searchGeneratedArticles(q, 12);
  for (const g of genHits) {
    const href =
      g.category === "dreams"
        ? `/dreams/${g.slug}`
        : g.category === "coffee"
          ? `/coffee-reading/${g.slug}`
          : `/articles/${g.slug}`;
    hits.push({
      type: g.category === "dreams" ? "dream" : g.category === "coffee" ? "coffee" : "article",
      typeLabelAr: g.subcategory || "موسوعة فَلَك",
      titleAr: g.titleAr,
      excerptAr: g.excerptAr,
      href,
    });
  }

  return NextResponse.json({
    query: q,
    total: hits.length,
    hits: hits.slice(0, 18),
  });
}
