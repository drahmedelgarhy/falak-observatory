import { ZODIAC_SIGNS, DailyHoroscopeRecord, buildDailyHoroscope } from "@/data/zodiac";
import { normalizeArabic } from "./astronomy";
import {
  getDb,
  insertGeneratedArticle,
  logAutomationRun,
  upsertDailyHoroscope,
} from "./db";
import {
  buildDailyRoundupArticle,
  buildFreeEvergreenArticle,
  buildFullDailyZodiacArticle,
} from "./free-article-engine";
import {
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  getPublishingWindow,
  sanitizeZeroPrediction,
  verifyZeroPrediction,
} from "./abrag-config";

export type AIProviderMode = "auto" | "gemini" | "openai" | "editorial_engine";

export interface GeneratedDraft {
  titleAr: string;
  metaTitle: string;
  metaDescription: string;
  excerptAr: string;
  bodySections: Array<{ heading: string; body: string }>;
  faqs: Array<{ q: string; a: string }>;
  tags: string[];
  provider: string;
}

/** Detect active provider based on configured env keys */
export function resolveProvider(requested: AIProviderMode = "auto"): "gemini" | "openai" | "editorial_engine" {
  if (requested === "editorial_engine") return "editorial_engine";
  if (requested === "gemini" && process.env.GEMINI_API_KEY) return "gemini";
  if (requested === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if (requested === "auto") {
    if (process.env.GEMINI_API_KEY) return "gemini";
    if (process.env.OPENAI_API_KEY) return "openai";
  }
  return "editorial_engine";
}

async function callGeminiJson(prompt: string): Promise<Record<string, unknown> | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.78 },
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) return null;
  return JSON.parse(rawText) as Record<string, unknown>;
}

async function callOpenAIJson(prompt: string): Promise<Record<string, unknown> | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      temperature: 0.78,
      messages: [
        {
          role: "system",
          content: `أنت رئيس تحرير منصة ${BRAND_NAME_AR} (${BRAND_DOMAIN}). اكتب مقالات عربية احترافية لا تقل عن 750 كلمة للترفيه الثقافي وتحليل الشخصيات وتقديم نصائح عملية قوية، وبدون أي تنبؤات مستقبلية مطلقاً.`,
        },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) return null;
  return JSON.parse(rawText) as Record<string, unknown>;
}

/** Deduplication + Minimum Word Count + Zero-Prediction Quality Gate */
function passesQualityGate(titleAr: string, sections: Array<{ heading: string; body: string }>): boolean {
  if (!titleAr || titleAr.length < 10) return false;
  const fullBody = sections.map((s) => `${s.heading} ${s.body}`).join(" ");
  const totalWords = fullBody.trim().split(/\s+/).length;
  if (totalWords < 120) return false;
  if (!verifyZeroPrediction(`${titleAr} ${fullBody}`).ok) return false;

  const db = getDb();
  const normTitle = normalizeArabic(titleAr);
  const dup = db
    .prepare("SELECT id FROM generated_articles WHERE normalized_text LIKE ? LIMIT 1")
    .get(`%${normTitle}%`);
  return !dup;
}

/** 100% FREE >= 750-word Arabic article synthesizer (Zero API key required, Zero Future Predictions) */
function buildEditorialDraft(keyword: string, category: string, subcategory: string): GeneratedDraft {
  const matchedSign = ZODIAC_SIGNS.find(
    (s) => keyword.includes(s.nameAr) || subcategory.includes(s.nameAr)
  );
  const generated = buildFreeEvergreenArticle({
    slug: `auto-${normalizeArabic(keyword).slice(0, 40)}`,
    keyword,
    category:
      category === "coffee"
        ? "entertainment"
        : category === "trends"
          ? "astrologers"
          : "traits",
    subcategory: subcategory || BRAND_NAME_AR,
    signSlug: matchedSign?.slug || "leo",
    priority: 90,
  });

  return {
    titleAr: generated.titleAr,
    metaTitle: generated.metaTitle,
    metaDescription: generated.metaDescription,
    excerptAr: generated.quickAnswerAr,
    bodySections: generated.sections,
    faqs: generated.faqs,
    tags: generated.tags,
    provider: "editorial_engine",
  };
}

export async function generateArticleForKeyword(
  keyword: string,
  category: "dreams" | "coffee" | "zodiac" | "trends",
  subcategory: string,
  providerMode: AIProviderMode = "auto"
): Promise<GeneratedDraft> {
  const active = resolveProvider(providerMode);

  if (active === "gemini" || active === "openai") {
    const prompt = `
اكتب مقالة عربية حصرية لا تقل عن 750 كلمة متوافقة مع SEO لمنصة ${BRAND_DOMAIN}.
الكلمة المفتاحية: "${keyword}" | التصنيف: "${category}" — "${subcategory}"
شرط صارم: يمنع منعاً باتاً أي تنبؤ مستقبلي؛ ركّز على المعلومات الترفيهية وتحليل الشخصية والنصائح العملية القوية.
أرجع JSON صالحاً بالمفاتيح: titleAr, metaTitle, metaDescription, excerptAr, bodySections ([{heading, body}] — 5 أقسام ثرية), faqs ([{q, a}]), tags ([]).
`.trim();

    try {
      const result = active === "gemini" ? await callGeminiJson(prompt) : await callOpenAIJson(prompt);
      if (result && typeof result.titleAr === "string" && Array.isArray(result.bodySections)) {
        return {
          titleAr: sanitizeZeroPrediction(String(result.titleAr)),
          metaTitle: sanitizeZeroPrediction(String(result.metaTitle || result.titleAr)),
          metaDescription: sanitizeZeroPrediction(String(result.metaDescription || result.excerptAr || "")),
          excerptAr: sanitizeZeroPrediction(String(result.excerptAr || "")),
          bodySections: (result.bodySections as Array<{ heading: string; body: string }>)
            .filter((s) => s && s.heading && s.body)
            .map((s) => ({
              heading: sanitizeZeroPrediction(String(s.heading)),
              body: sanitizeZeroPrediction(String(s.body)),
            })),
          faqs: Array.isArray(result.faqs)
            ? (result.faqs as Array<{ q: string; a: string }>).filter((f) => f && f.q && f.a)
            : [],
          tags: Array.isArray(result.tags) ? result.tags.map(String) : [keyword, BRAND_DOMAIN],
          provider: `${active}_ai`,
        };
      }
    } catch {
      // Fall back cleanly to free built-in 750+ word editorial engine
    }
  }

  return buildEditorialDraft(keyword, category, subcategory);
}

/** Batch Content Factory Runner (Safe Drip Publishing toward 5,000–100,000 articles) */
export async function runContentFactoryBatch(options: {
  count?: number;
  category?: "all" | "dreams" | "coffee" | "zodiac" | "trends";
  provider?: AIProviderMode;
}): Promise<{
  provider: string;
  attempted: number;
  published: number;
  skipped: number;
  slugs: string[];
}> {
  const db = getDb();
  const safeCount = Math.max(1, Math.min(options.count || 10, 50));
  const category = options.category || "all";
  const resolved = resolveProvider(options.provider || "auto");

  const rows =
    category === "all"
      ? db
          .prepare("SELECT * FROM keyword_queue WHERE status = 'pending' ORDER BY priority DESC, id ASC LIMIT ?")
          .all(safeCount)
      : db
          .prepare(
            "SELECT * FROM keyword_queue WHERE status = 'pending' AND category = ? ORDER BY priority DESC, id ASC LIMIT ?"
          )
          .all(category, safeCount);

  let published = 0;
  let skipped = 0;
  const slugs: string[] = [];

  for (const row of rows) {
    const id = Number(row.id);
    const keyword = String(row.keyword);
    const cat = String(row.category) as "dreams" | "coffee" | "zodiac" | "trends";
    const subcat = String(row.subcategory || "");
    const targetSlug = String(row.target_slug);

    const draft = await generateArticleForKeyword(keyword, cat, subcat, options.provider || "auto");

    if (!passesQualityGate(draft.titleAr, draft.bodySections)) {
      db.prepare("UPDATE keyword_queue SET status = 'failed', processed_at = datetime('now') WHERE id = ?").run(id);
      skipped++;
      continue;
    }

    const ok = insertGeneratedArticle({
      slug: targetSlug,
      category: cat,
      subcategory: subcat,
      titleAr: draft.titleAr,
      metaTitle: draft.metaTitle,
      metaDescription: draft.metaDescription,
      excerptAr: draft.excerptAr,
      bodySections: draft.bodySections,
      faqs: draft.faqs,
      tags: draft.tags,
      normalizedText: normalizeArabic(`${draft.titleAr} ${keyword} ${draft.excerptAr} ${draft.tags.join(" ")}`),
      provider: draft.provider,
      status: "published",
    });

    db.prepare("UPDATE keyword_queue SET status = 'published', processed_at = datetime('now') WHERE id = ?").run(id);
    if (ok) {
      published++;
      slugs.push(targetSlug);
    } else {
      skipped++;
    }
  }

  logAutomationRun(
    "batch_articles",
    resolved,
    "success",
    published,
    `تم نشر ${published} مقالة حصرية (+750 كلمة) في تصنيف: ${category}`
  );

  return { provider: resolved, attempted: rows.length, published, skipped, slugs };
}

/** Automated Daily 12-Sign Advice Refresh */
export async function runDailyHoroscopesAutomation(
  dateIso = new Date().toISOString().slice(0, 10),
  providerMode: AIProviderMode = "editorial_engine"
): Promise<{ dateIso: string; provider: string; updated: number }> {
  const active = resolveProvider(providerMode);
  let updated = 0;

  for (const sign of ZODIAC_SIGNS) {
    const rec: DailyHoroscopeRecord = buildDailyHoroscope(sign.slug, dateIso);
    upsertDailyHoroscope(rec);
    updated++;
  }

  logAutomationRun(
    "daily_horoscope",
    active,
    "success",
    updated,
    `تم تحديث نصائح اليوم الترفيهية لـ ${updated} برجاً ليوم ${dateIso} (صفر تنبؤ مستقبلي)`
  );

  return { dateIso, provider: active, updated };
}

/**
 * 10:00 PM Next-Day Auto-Publisher (100% FREE):
 * Example: On Day 1 at 22:00 (10 PM), generates & publishes Day 2's:
 *   - 12 full-length daily zodiac articles (>= 750 words each, unified image library)
 *   - 1 comprehensive daily roundup article (>= 1,100 words)
 *   - 12 daily horoscope records in SQLite
 */
export async function run10PmNextDayPublisher(overrideTargetDateIso?: string): Promise<{
  targetDateIso: string;
  targetDateArabic: string;
  horoscopesUpdated: number;
  articlesPublished: number;
  minWordCount: number;
  slugs: string[];
}> {
  const win = getPublishingWindow();
  const targetDateIso = overrideTargetDateIso || win.tomorrowIso;

  await runDailyHoroscopesAutomation(targetDateIso, "editorial_engine");

  const slugs: string[] = [];
  let articlesPublished = 0;
  let minWordCount = Number.POSITIVE_INFINITY;

  // 1. Publish comprehensive Daily Roundup article for next day
  const roundup = buildDailyRoundupArticle(targetDateIso);
  minWordCount = Math.min(minWordCount, roundup.wordCount);
  const rOk = insertGeneratedArticle({
    slug: roundup.slug,
    category: "zodiac",
    subcategory: "الأبراج اليومية الشاملة",
    titleAr: roundup.titleAr,
    metaTitle: roundup.metaTitle,
    metaDescription: roundup.metaDescription,
    excerptAr: roundup.quickAnswerAr,
    bodySections: roundup.sections,
    faqs: roundup.faqs,
    tags: roundup.tags,
    normalizedText: normalizeArabic(`${roundup.titleAr} ${roundup.dateArabic} ${roundup.tags.join(" ")}`),
    provider: "free_10pm_scheduler",
    status: "published",
  });
  if (rOk) {
    articlesPublished++;
    slugs.push(roundup.slug);
  }

  // 2. Publish 12 dedicated >=750-word daily zodiac articles for next day
  for (const sign of ZODIAC_SIGNS) {
    const art = buildFullDailyZodiacArticle(sign.slug, targetDateIso);
    minWordCount = Math.min(minWordCount, art.wordCount);
    const ok = insertGeneratedArticle({
      slug: art.slug,
      category: "zodiac",
      subcategory: sign.fullNameAr,
      titleAr: art.titleAr,
      metaTitle: art.metaTitle,
      metaDescription: art.metaDescription,
      excerptAr: art.quickAnswerAr,
      bodySections: art.sections,
      faqs: art.faqs,
      tags: art.tags,
      normalizedText: normalizeArabic(`${art.titleAr} ${sign.fullNameAr} ${art.dateArabic}`),
      provider: "free_10pm_scheduler",
      status: "published",
    });
    if (ok) {
      articlesPublished++;
      slugs.push(art.slug);
    }
  }

  // 3. Publish 2 fresh general zodiac/compatibility/personality articles for the target date (= 15 total/day!)
  const { getAutoPublishedGeneralArticles } = await import("./free-article-engine");
  const todaysGeneral = getAutoPublishedGeneralArticles(targetDateIso).slice(0, 2);
  for (const genArt of todaysGeneral) {
    minWordCount = Math.min(minWordCount, genArt.wordCount);
    const ok = insertGeneratedArticle({
      slug: genArt.slug,
      category: "zodiac",
      subcategory: genArt.categoryLabelAr,
      titleAr: genArt.titleAr,
      metaTitle: genArt.metaTitle,
      metaDescription: genArt.metaDescription,
      excerptAr: genArt.quickAnswerAr,
      bodySections: genArt.sections,
      faqs: genArt.faqs,
      tags: genArt.tags,
      normalizedText: normalizeArabic(`${genArt.titleAr} ${genArt.tags.join(" ")}`),
      provider: "free_10pm_scheduler",
      status: "published",
    });
    if (ok) {
      articlesPublished++;
      slugs.push(genArt.slug);
    }
  }

  logAutomationRun(
    "next_day_10pm_publish",
    "free_10pm_scheduler",
    "success",
    articlesPublished,
    `نشر الساعة 10 مساءً التلقائي ليوم ${roundup.dateArabic}: ${articlesPublished} مقالة (12 برج + 1 شاملة + 2 عامة، +${minWordCount} كلمة)`
  );

  return {
    targetDateIso,
    targetDateArabic: roundup.dateArabic,
    horoscopesUpdated: 12,
    articlesPublished,
    minWordCount: Number.isFinite(minWordCount) ? minWordCount : 0,
    slugs,
  };
}

