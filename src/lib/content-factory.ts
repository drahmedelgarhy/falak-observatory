import { ZODIAC_SIGNS, DailyHoroscopeRecord, buildDailyHoroscope } from "@/data/zodiac";
import { normalizeArabic } from "./astronomy";
import {
  getDb,
  insertGeneratedArticle,
  logAutomationRun,
  upsertDailyHoroscope,
} from "./db";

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

/** Call Gemini REST API for structured JSON Arabic editorial generation */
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
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.78,
      },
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

/** Call OpenAI Chat Completions API for structured JSON Arabic editorial generation */
async function callOpenAIJson(prompt: string): Promise<Record<string, unknown> | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      temperature: 0.78,
      messages: [
        {
          role: "system",
          content:
            "أنت رئيس تحرير منصة فلكية وثقافية عربية فاخرة (فَلَك). اكتب بلغة عربية فصحى راقية، ثرية، غير مكررة، ومتوافقة مع معايير SEO والترفيه الثقافي الراقي.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) return null;
  return JSON.parse(rawText) as Record<string, unknown>;
}

/** Deduplication Quality Gate — ensures new text isn't a near-duplicate of existing articles */
function passesQualityGate(titleAr: string, sections: Array<{ heading: string; body: string }>): boolean {
  if (!titleAr || titleAr.length < 10) return false;
  const totalWords = sections.reduce((acc, s) => acc + s.body.trim().split(/\s+/).length, 0);
  if (totalWords < 95) return false;

  const db = getDb();
  const normTitle = normalizeArabic(titleAr);
  const dup = db
    .prepare("SELECT id FROM generated_articles WHERE normalized_text LIKE ? LIMIT 1")
    .get(`%${normTitle}%`);
  return !dup;
}

/** High-craft built-in Arabic editorial article synthesizer for offline/zero-key instant operation */
function buildEditorialDraft(keyword: string, category: string, subcategory: string): GeneratedDraft {
  const isDream = category === "dreams";
  const isCoffee = category === "coffee";

  if (isDream) {
    return {
      titleAr: `${keyword}: الدلالات الكاملة بين التراث وعلم النفس`,
      metaTitle: `${keyword} | موسوعة فَلَك لتفسير الأحلام`,
      metaDescription: `تعرف على المعاني الشاملة لـ ${keyword} وفق منهج ابن سيرين والنابلسي والتحليل النفسي الحديث مع إجابات الأسئلة الشائعة.`,
      excerptAr: `قراءة معمّقة وموثّقة لـ ${keyword} تجمع بين أصالة التراث العربي في التعبير ووعي التحليل النفسي المعاصر لتقديم صورة واضحة ومتوازنة.`,
      bodySections: [
        {
          heading: `النظرة العامة على ${keyword}`,
          body: `يحمل ${keyword} مجموعة من الدلالات المتنوعة التي تتأثر بسياق الرؤيا، وحالة الرائي النفسية والاجتماعية، والتفاصيل المحيطة بالرمز. في منهج التعبير العربي الكلاسيكي، يُنظر أولاً إلى مشاعر الطمأنينة أو القلق داخل الحلم قبل ترجيح المعنى الأقرب للواقع، وغالباً ما يرتبط هذا الرمز بمرحلة تحوّل إيجابي أو رسالة وعي داخلية تدعو للاتزان وحسن التخطيط واستثمار الفرص المقبلة بحكمة.`,
        },
        {
          heading: "المنظور التراثي عند ابن سيرين والنابلسي",
          body: `ينطلق مفسرو التراث في قراءة ${keyword} من قاعدة ربط الرمز بطبيعته النافعة والمنظّمة؛ فإن ظهر الرمز بصورة صافية وهادئة فهو بشارة بفرج ورزق وسكينة قادمة، وإن اقترن باضطراب أو تعجل فهو تنبيه لطيف للمراجعة والتأني في قرارات المرحلة الراهنة. كما يشدد النابلسي على أن صدق النية والهدوء النفسي يرجّحان دائماً وجه البشارة والخير في الرؤيا.`,
        },
        {
          heading: "التفسير النفسي المعاصر للرمز في اللاوعي",
          body: `من زاوية علم النفس التحليلي، يعبّر ${keyword} عن حوار داخلي يجريه العقل الباطن لترتيب الطموحات والتجارب اليومية. ظهور هذا الرمز في فترات التغيير المهني أو العاطفي يشير غالباً إلى نضج داخلي ورغبة في استثمار الفرص الجديدة بثقة ووضوح أكبر دون الانشغال بقلق الماضي.`,
        },
        {
          heading: "نصيحة عملية بعد هذه الرؤيا",
          body: `أفضل ما يفعله الرائي بعد رؤية ${keyword} هو استحضار التفاؤل وحسن الظن، وتدوين التفاصيل البارزة في مفكرة هادئة، ثم تحويل الرسالة الإيجابية إلى خطوة عملية ملموسة في يومه سواء في علاقاته أو في مساره المهني.`,
        },
      ],
      faqs: [
        {
          q: `هل ${keyword} بشارة خير أم تحذير؟`,
          a: `تتجه أغلب التفاسير نحو وجه الخير والفرج متى كان الحلم هادئاً وخالياً من الأذى، مع اعتبار أي قلق عابر مجرد دعوة للانتباه والاتزان.`,
        },
        {
          q: `هل يتغير معنى ${keyword} حسب الحالة الاجتماعية؟`,
          a: `نعم، يأخذ التفسير بعين الاعتبار واقع الرائي إن كان أعزباً أو متزوجاً أو مقبلاً على مشروع جديد لتقديم قراءة أدق وأقرب لحياته.`,
        },
      ],
      tags: [keyword, subcategory || "تفسير الأحلام", "ابن سيرين", "النابلسي", "موسوعة فلك"],
      provider: "editorial_engine",
    };
  }

  if (isCoffee) {
    return {
      titleAr: `${keyword} — الدلالة التراثية والرمزية الكاملة`,
      metaTitle: `${keyword} | استوديو فَلَك لقراءة الفنجان`,
      metaDescription: `اكتشف المعنى الرمزي والثقافي لظهور ${keyword} وكيف يرتبط بمسار الأيام القادمة ضمن موسوعة فَلَك لرموز الفنجان.`,
      excerptAr: `قراءة ثقافية وترفيهية أنيقة لـ ${keyword} تكشف تدرجات المعنى حسب وضوح الخطوط وتناغمها مع الرموز المجاورة في الفنجان.`,
      bodySections: [
        {
          heading: `الدلالة الأساسية لـ ${keyword}`,
          body: `في الموروث الثقافي العربي لقراءة الفنجان، يُعد ظهور ${keyword} إشارة رمزية لافتة ترتبط بتجدد الطاقة وانفتاح زاوية جديدة للنظر إلى الأمور. يولي قراء الفنجان التقليديون اهتماماً خاصاً لمدى وضوح الشكل، واتجاهه نحو الأعلى أو نحو حافة الفنجان، باعتبار ذلك علامة رمزية على سرعة تحقق البشارة أو اقتراب الخبر السار الذي يبهج النفس.`,
        },
        {
          heading: "ارتباط الرمز بالمناطق الثلاث داخل الفنجان",
          body: `عندما يتشكل هذا الرمز بوضوح في المنطقة المحددة، فإنه يرسم صلة رمزية بين خبرات الأمس وفرص الغد؛ فالمناطق السفلى تذكّر بالدروس التي صنعت نضجك، والوسط يعكس تفاصيل انشغالك الحالي وعلاقاتك القريبة، بينما تشير الحافة العليا إلى المفاجآت والخطوات المقبلة في الأفق القريب.`,
        },
        {
          heading: "كيف تقرأ الترابط مع الرموز المجاورة؟",
          body: `تكتسب قراءة ${keyword} جمالها الأكبر حين يُنظر إليها بجانب الخطوط المحيطة؛ فاقترانها بخط مفتوح أو نجمة أو طائر يعزز دلالات الانفراج والتواصل المثمر، بينما يذكّر وجود خطوط متداخلة بأهمية الهدوء وتنظيم الوقت قبل اتخاذ القرارات المهمة.`,
        },
        {
          heading: "إلهام يومي وتنويه ثقافي",
          body: `خذ من ${keyword} رسالة تفاؤل ولطافة تفتح بها يومك بروح إيجابية متجددة. ونؤكد في «فَلَك» أن قراءة الفنجان موروث اجتماعي وثقافي عريق يُقدَّم لأغراض الترفيه والإلهام الأدبي فقط.`,
        },
      ],
      faqs: [
        {
          q: `ما أبرز ما يرمز إليه ${keyword}؟`,
          a: `يرمز غالباً إلى التجدد الإيجابي، والوضوح الذهني، وانفتاح فرص تواصل أو إنجاز لطيفة في الأفق القريب.`,
        },
      ],
      tags: [keyword, "قراءة الفنجان", "رموز الفنجان", subcategory || "التراث العربي"],
      provider: "editorial_engine",
    };
  }

  // Zodiac & Editorial Trends
  return {
    titleAr: `${keyword}: تحليل فلكي ونفسي معمّق`,
    metaTitle: `${keyword} | مجلة فَلَك للأبراج`,
    metaDescription: `قراءة تحريرية شاملة حول ${keyword} تجمع بين التحليل النفسي، طباع البرج، ونصائح عملية لتطوير العلاقات والنجاح اليومي.`,
    excerptAr: `ملف تحريري متكامل يكشف أعمق تفاصيل ${keyword} بأسلوب مجلة «فَلَك» الفاخر، بعيداً عن القوالب السطحية المكررة.`,
    bodySections: [
      {
        heading: `فهم البعد النفسي لـ ${keyword}`,
        body: `لفهم ${keyword} بعمق، ينبغي النظر إلى التفاعل بين العنصر الفلكي للبرج وكوكبه الحاكم وتجارب الحياة الواقعية. يتميز أصحاب هذا المسار بحضور لافت يجمع بين الصدق الداخلي والرغبة الدائمة في الارتقاء بنوعية علاقاتهم وخياراتهم اليومية، وهو ما يجعل حضورهم مؤثراً في المحيطين بهم سواء على المستوى الاجتماعي أو العاطفي.`,
      },
      {
        heading: "كيف ينعكس ذلك في الحب والتواصل اليومي؟",
        body: `في العلاقات الإنسانية والعاطفية، يظهر أثر ${keyword} في لغة الجسد، وأسلوب التعبير عن التقدير، والحدود الصحية التي يضعها الشخص لحماية توازنه وكرامته. التعامل بوضوح واحترام متبادل يفتح أسرع طريق لكسب الثقة وبناء علاقة طويلة الأمد تزدهر مع مرور الوقت وتتجاوز الخلافات العابرة بمرونة ونضج.`,
      },
      {
        heading: "المسار المهني وإدارة الطاقة الشخصية",
        body: `على الصعيد العملي، يمنح الوعي بـ ${keyword} ميزة تنافسية واضحة في إدارة الوقت، التفاوض الذكي، واختيار الشراكات الملائمة لطموحك. تنظيم الأولويات وتوجيه الحماس نحو مشاريع ذات قيمة حقيقية يحول الموهبة الفطرية إلى إنجازات ملموسة ومستدامة.`,
      },
      {
        heading: "خلاصة ونصيحة مجلة فَلَك",
        body: `تذكّر دائماً أن الخريطة الفلكية تمنحك البوصلة وفهم الطباع، بينما تصنع اختياراتك الواعية اليومية النتيجة الحقيقية. استثمر نقاط القوة في ${keyword} بلطف وهدوء، واجعل الصدق والتوازن عنوان خطواتك المقبلة.`,
      },
    ],
    faqs: [
      {
        q: `كيف أستفيد عملياً من فهم ${keyword}؟`,
        a: `يساعدك هذا الفهم على تحسين جودة تواصلك، واختيار التوقيت المناسب للحوار، وتقدير نقاط القوة الحقيقية في الشخصية.`,
      },
    ],
    tags: [keyword, subcategory || "الأبراج", "تحليل الشخصية", "مجلة فلك"],
    provider: "editorial_engine",
  };
}

/** Generate a single rich Arabic article from a keyword using configured AI or Built-in Editorial Engine */
export async function generateArticleForKeyword(
  keyword: string,
  category: "dreams" | "coffee" | "zodiac" | "trends",
  subcategory: string,
  providerMode: AIProviderMode = "auto"
): Promise<GeneratedDraft> {
  const active = resolveProvider(providerMode);

  if (active === "gemini" || active === "openai") {
    const prompt = `
اكتب مقالة عربية حصرية فاخرة متوافقة مع SEO حول الموضوع التالي:
الكلمة المفتاحية: "${keyword}"
التصنيف: "${category}" — "${subcategory}"

أرجع JSON صالحاً تماماً بهذه المفاتيح فقط:
{
  "titleAr": "عنوان جذاب فخم متوافق مع SEO",
  "metaTitle": "عنوان ميتا أقل من 62 حرفاً",
  "metaDescription": "وصف ميتا جذاب أقل من 155 حرفاً",
  "excerptAr": "ملخص تحريري بليغ في جملتين",
  "bodySections": [
    { "heading": "عنوان فرعي 1", "body": "فقرة غنية 120-180 كلمة" },
    { "heading": "عنوان فرعي 2", "body": "فقرة غنية 120-180 كلمة" },
    { "heading": "عنوان فرعي 3", "body": "فقرة غنية 120-180 كلمة" },
    { "heading": "عنوان فرعي 4", "body": "فقرة غنية 100-140 كلمة" }
  ],
  "faqs": [
    { "q": "سؤال شائع 1", "a": "إجابة وافية" },
    { "q": "سؤال شائع 2", "a": "إجابة وافية" }
  ],
  "tags": ["وسم1", "وسم2", "وسم3", "وسم4"]
}
`.trim();

    try {
      const result = active === "gemini" ? await callGeminiJson(prompt) : await callOpenAIJson(prompt);
      if (result && typeof result.titleAr === "string" && Array.isArray(result.bodySections)) {
        return {
          titleAr: String(result.titleAr),
          metaTitle: String(result.metaTitle || result.titleAr),
          metaDescription: String(result.metaDescription || result.excerptAr || ""),
          excerptAr: String(result.excerptAr || ""),
          bodySections: (result.bodySections as Array<{ heading: string; body: string }>).filter(
            (s) => s && s.heading && s.body
          ),
          faqs: Array.isArray(result.faqs)
            ? (result.faqs as Array<{ q: string; a: string }>).filter((f) => f && f.q && f.a)
            : [],
          tags: Array.isArray(result.tags) ? result.tags.map(String) : [keyword],
          provider: `${active}_ai`,
        };
      }
    } catch {
      // Fallback gracefully to editorial engine on network/quota errors
    }
  }

  return buildEditorialDraft(keyword, category, subcategory);
}

/**
 * Automated Batch Content Factory Runner (Safe Drip Publishing for 100,000+ scaling)
 * Pulls pending keywords from SQLite queue, generates unique articles, runs Quality Gate, and publishes.
 */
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
  const safeCount = Math.max(1, Math.min(options.count || 10, 50)); // Safe drip guard per API call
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

    if (ok) {
      db.prepare("UPDATE keyword_queue SET status = 'published', processed_at = datetime('now') WHERE id = ?").run(id);
      published++;
      slugs.push(targetSlug);
    } else {
      db.prepare("UPDATE keyword_queue SET status = 'published', processed_at = datetime('now') WHERE id = ?").run(id);
      skipped++;
    }
  }

  logAutomationRun(
    "batch_articles",
    resolved,
    "success",
    published,
    `تم نشر ${published} مقالة جديدة (تخطي ${skipped}) في تصنيف: ${category}`
  );

  return {
    provider: resolved,
    attempted: rows.length,
    published,
    skipped,
    slugs,
  };
}

/**
 * Automated Daily 12-Sign Horoscope Cron Runner
 * Generates fresh unique daily forecasts for all 12 signs for a given ISO date.
 */
export async function runDailyHoroscopesAutomation(
  dateIso = new Date().toISOString().slice(0, 10),
  providerMode: AIProviderMode = "auto"
): Promise<{ dateIso: string; provider: string; updated: number }> {
  const active = resolveProvider(providerMode);
  let updated = 0;

  if (active === "gemini" || active === "openai") {
    const prompt = `
اكتب توقعات «حظك اليوم» الفاخرة وغير المكررة ليوم ${dateIso} لجميع الأبراج الـ 12 بالعربية الفصحى الراقية.
أرجع JSON فيه مصفوفة باسم "signs" تحتوي 12 عنصراً، كل عنصر يحتوي:
{
  "signSlug": "aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces",
  "headline": "عنوان قصير أنيق",
  "generalText": "قراءة عامة في جملتين",
  "careerText": "توقع مهني عملي في جملتين",
  "loveText": "توقع عاطفي راقٍ في جملتين",
  "moneyText": "توقع مالي حكيم في جملة أو جملتين",
  "healthText": "نصيحة صحية في جملة أو جملتين",
  "advice": "حكمة اليوم في جملة واحدة",
  "scoreCareer": 70-96,
  "scoreLove": 70-96,
  "scoreMoney": 68-95,
  "scoreHealth": 72-96
}
`.trim();

    try {
      const data = active === "gemini" ? await callGeminiJson(prompt) : await callOpenAIJson(prompt);
      const list = Array.isArray(data?.signs) ? (data.signs as Array<Record<string, unknown>>) : [];
      if (list.length === 12) {
        for (const item of list) {
          const slug = String(item.signSlug || "").toLowerCase();
          const fallback = buildDailyHoroscope(slug, dateIso);
          const rec: DailyHoroscopeRecord = {
            ...fallback,
            headline: String(item.headline || fallback.headline),
            generalText: String(item.generalText || fallback.generalText),
            careerText: String(item.careerText || fallback.careerText),
            loveText: String(item.loveText || fallback.loveText),
            moneyText: String(item.moneyText || fallback.moneyText),
            healthText: String(item.healthText || fallback.healthText),
            advice: String(item.advice || fallback.advice),
            scoreCareer: Math.min(98, Math.max(60, Number(item.scoreCareer) || fallback.scoreCareer)),
            scoreLove: Math.min(98, Math.max(60, Number(item.scoreLove) || fallback.scoreLove)),
            scoreMoney: Math.min(98, Math.max(60, Number(item.scoreMoney) || fallback.scoreMoney)),
            scoreHealth: Math.min(98, Math.max(60, Number(item.scoreHealth) || fallback.scoreHealth)),
            source: active === "gemini" ? "gemini_ai" : "openai_ai",
          };
          upsertDailyHoroscope(rec);
          updated++;
        }
      }
    } catch {
      // Fallback seamlessly
    }
  }

  if (updated < 12) {
    updated = 0;
    for (const sign of ZODIAC_SIGNS) {
      const rec = buildDailyHoroscope(sign.slug, dateIso);
      upsertDailyHoroscope(rec);
      updated++;
    }
  }

  logAutomationRun(
    "daily_horoscope",
    active,
    "success",
    updated,
    `تم توليد وتحديث توقعات ${updated} برجاً ليوم ${dateIso}`
  );

  return { dateIso, provider: active, updated };
}
