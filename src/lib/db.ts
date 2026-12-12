import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { ZODIAC_SIGNS, DailyHoroscopeRecord, buildDailyHoroscope } from "@/data/zodiac";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { normalizeArabic } from "./astronomy";

export interface StoredArticle {
  id: number;
  slug: string;
  category: "dreams" | "coffee" | "zodiac" | "trends";
  subcategory: string;
  titleAr: string;
  metaTitle: string;
  metaDescription: string;
  excerptAr: string;
  bodySections: Array<{ heading: string; body: string }>;
  faqs: Array<{ q: string; a: string }>;
  tags: string[];
  normalizedText: string;
  provider: string;
  status: string;
  views: number;
  publishedAt: string;
}

export interface AutomationRunLog {
  id: number;
  runType: string;
  provider: string;
  status: string;
  itemsGenerated: number;
  summary: string;
  createdAt: string;
}

export interface PlatformStats {
  totalIndexablePages: number;
  staticCorePages: number;
  compatibilityPages: number;
  birthdayPages: number;
  seededDreams: number;
  seededCoffeeSymbols: number;
  seededMagazineArticles: number;
  factoryGeneratedArticles: number;
  dailyHoroscopesStored: number;
  keywordQueuePending: number;
  keywordQueuePublished: number;
  pushSubscribers: number;
  recentRuns: AutomationRunLog[];
}

declare global {
  var __falakDb: DatabaseSync | undefined;
}

function getDbPath(): string {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, "falak.db");
}

export function getDb(): DatabaseSync {
  if (globalThis.__falakDb) return globalThis.__falakDb;

  const db = new DatabaseSync(getDbPath());
  db.exec("PRAGMA busy_timeout = 15000;");

  const initSchema = () => {
    db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;

      CREATE TABLE IF NOT EXISTS horoscopes_daily (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sign_slug TEXT NOT NULL,
        date_iso TEXT NOT NULL,
        headline TEXT NOT NULL,
        general_text TEXT NOT NULL,
        career_text TEXT NOT NULL,
        love_text TEXT NOT NULL,
        money_text TEXT NOT NULL,
        health_text TEXT NOT NULL,
        advice TEXT NOT NULL,
        lucky_number INTEGER NOT NULL,
        lucky_color TEXT NOT NULL,
        lucky_color_hex TEXT NOT NULL,
        best_match_slug TEXT NOT NULL,
        score_career INTEGER NOT NULL,
        score_love INTEGER NOT NULL,
        score_money INTEGER NOT NULL,
        score_health INTEGER NOT NULL,
        source TEXT NOT NULL DEFAULT 'editorial_engine',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE(sign_slug, date_iso)
      );

      CREATE TABLE IF NOT EXISTS generated_articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        category TEXT NOT NULL,
        subcategory TEXT NOT NULL DEFAULT '',
        title_ar TEXT NOT NULL,
        meta_title TEXT NOT NULL,
        meta_description TEXT NOT NULL,
        excerpt_ar TEXT NOT NULL,
        sections_json TEXT NOT NULL,
        faqs_json TEXT NOT NULL,
        tags_json TEXT NOT NULL,
        normalized_text TEXT NOT NULL,
        provider TEXT NOT NULL DEFAULT 'editorial_engine',
        status TEXT NOT NULL DEFAULT 'published',
        views INTEGER NOT NULL DEFAULT 0,
        published_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_gen_articles_cat ON generated_articles(category, status);
      CREATE INDEX IF NOT EXISTS idx_gen_articles_norm ON generated_articles(normalized_text);

      CREATE TABLE IF NOT EXISTS keyword_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        keyword TEXT NOT NULL,
        category TEXT NOT NULL,
        subcategory TEXT NOT NULL DEFAULT '',
        target_slug TEXT NOT NULL UNIQUE,
        priority INTEGER NOT NULL DEFAULT 50,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        processed_at TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_kw_status_prio ON keyword_queue(status, priority DESC);

      CREATE TABLE IF NOT EXISTS automation_runs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        run_type TEXT NOT NULL,
        provider TEXT NOT NULL,
        status TEXT NOT NULL,
        items_generated INTEGER NOT NULL DEFAULT 0,
        summary TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS push_subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        platform TEXT NOT NULL,
        token TEXT NOT NULL UNIQUE,
        sign_slug TEXT NOT NULL,
        notify_hour INTEGER NOT NULL DEFAULT 8,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  };

  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      initSchema();
      break;
    } catch (err) {
      const code = (err as { code?: string; errcode?: number })?.errcode;
      if (attempt === 5 || (code !== 5 && code !== 6)) {
        throw err;
      }
      const until = Date.now() + 80 * (attempt + 1);
      while (Date.now() < until) {
        // brief synchronous backoff for Windows multi-worker Next.js build
      }
    }
  }

  globalThis.__falakDb = db;

  // Ensure today's 12 horoscopes exist immediately on cold boot
  const todayIso = new Date().toISOString().slice(0, 10);
  ensureDailyHoroscopesForDate(todayIso);

  return db;
}

export function ensureDailyHoroscopesForDate(dateIso: string): DailyHoroscopeRecord[] {
  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM horoscopes_daily WHERE date_iso = ?")
    .all(dateIso);

  if (existing.length < 12) {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO horoscopes_daily (
        sign_slug, date_iso, headline, general_text, career_text, love_text,
        money_text, health_text, advice, lucky_number, lucky_color, lucky_color_hex,
        best_match_slug, score_career, score_love, score_money, score_health, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const sign of ZODIAC_SIGNS) {
      const h = buildDailyHoroscope(sign.slug, dateIso);
      insert.run(
        h.signSlug,
        h.dateIso,
        h.headline,
        h.generalText,
        h.careerText,
        h.loveText,
        h.moneyText,
        h.healthText,
        h.advice,
        h.luckyNumber,
        h.luckyColor,
        h.luckyColorHex,
        h.bestMatchSlug,
        h.scoreCareer,
        h.scoreLove,
        h.scoreMoney,
        h.scoreHealth,
        h.source
      );
    }
  }

  return getDailyHoroscopesForDate(dateIso);
}

export function getDailyHoroscopesForDate(dateIso: string): DailyHoroscopeRecord[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM horoscopes_daily WHERE date_iso = ?")
    .all(dateIso);

  const bySlug = new Map<string, DailyHoroscopeRecord>();
  for (const row of rows) {
    const rec: DailyHoroscopeRecord = {
      signSlug: String(row.sign_slug),
      dateIso: String(row.date_iso),
      headline: String(row.headline),
      generalText: String(row.general_text),
      careerText: String(row.career_text),
      loveText: String(row.love_text),
      moneyText: String(row.money_text),
      healthText: String(row.health_text),
      advice: String(row.advice),
      luckyNumber: Number(row.lucky_number),
      luckyColor: String(row.lucky_color),
      luckyColorHex: String(row.lucky_color_hex),
      bestMatchSlug: String(row.best_match_slug),
      scoreCareer: Number(row.score_career),
      scoreLove: Number(row.score_love),
      scoreMoney: Number(row.score_money),
      scoreHealth: Number(row.score_health),
      source: (String(row.source) as DailyHoroscopeRecord["source"]) || "editorial_engine",
    };
    bySlug.set(rec.signSlug, rec);
  }

  return ZODIAC_SIGNS.map((s) => bySlug.get(s.slug) || buildDailyHoroscope(s.slug, dateIso));
}

export function upsertDailyHoroscope(record: DailyHoroscopeRecord): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO horoscopes_daily (
      sign_slug, date_iso, headline, general_text, career_text, love_text,
      money_text, health_text, advice, lucky_number, lucky_color, lucky_color_hex,
      best_match_slug, score_career, score_love, score_money, score_health, source
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(sign_slug, date_iso) DO UPDATE SET
      headline = excluded.headline,
      general_text = excluded.general_text,
      career_text = excluded.career_text,
      love_text = excluded.love_text,
      money_text = excluded.money_text,
      health_text = excluded.health_text,
      advice = excluded.advice,
      lucky_number = excluded.lucky_number,
      lucky_color = excluded.lucky_color,
      lucky_color_hex = excluded.lucky_color_hex,
      best_match_slug = excluded.best_match_slug,
      score_career = excluded.score_career,
      score_love = excluded.score_love,
      score_money = excluded.score_money,
      score_health = excluded.score_health,
      source = excluded.source
  `).run(
    record.signSlug,
    record.dateIso,
    record.headline,
    record.generalText,
    record.careerText,
    record.loveText,
    record.moneyText,
    record.healthText,
    record.advice,
    record.luckyNumber,
    record.luckyColor,
    record.luckyColorHex,
    record.bestMatchSlug,
    record.scoreCareer,
    record.scoreLove,
    record.scoreMoney,
    record.scoreHealth,
    record.source
  );
}

export function insertGeneratedArticle(article: Omit<StoredArticle, "id" | "views" | "publishedAt">): boolean {
  const db = getDb();
  const res = db
    .prepare(`
      INSERT OR IGNORE INTO generated_articles (
        slug, category, subcategory, title_ar, meta_title, meta_description,
        excerpt_ar, sections_json, faqs_json, tags_json, normalized_text, provider, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      article.slug,
      article.category,
      article.subcategory,
      article.titleAr,
      article.metaTitle,
      article.metaDescription,
      article.excerptAr,
      JSON.stringify(article.bodySections),
      JSON.stringify(article.faqs),
      JSON.stringify(article.tags),
      article.normalizedText || normalizeArabic(`${article.titleAr} ${article.excerptAr} ${article.tags.join(" ")}`),
      article.provider,
      article.status || "published"
    );
  return Number(res.changes) > 0;
}

function mapArticleRow(row: Record<string, unknown>): StoredArticle {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    category: String(row.category) as StoredArticle["category"],
    subcategory: String(row.subcategory || ""),
    titleAr: String(row.title_ar),
    metaTitle: String(row.meta_title),
    metaDescription: String(row.meta_description),
    excerptAr: String(row.excerpt_ar),
    bodySections: JSON.parse(String(row.sections_json || "[]")),
    faqs: JSON.parse(String(row.faqs_json || "[]")),
    tags: JSON.parse(String(row.tags_json || "[]")),
    normalizedText: String(row.normalized_text || ""),
    provider: String(row.provider || "editorial_engine"),
    status: String(row.status || "published"),
    views: Number(row.views || 0),
    publishedAt: String(row.published_at || ""),
  };
}

export function getGeneratedArticles(category?: string, limit = 50, offset = 0): StoredArticle[] {
  const db = getDb();
  const rows = category
    ? db
        .prepare("SELECT * FROM generated_articles WHERE category = ? AND status = 'published' ORDER BY id DESC LIMIT ? OFFSET ?")
        .all(category, limit, offset)
    : db
        .prepare("SELECT * FROM generated_articles WHERE status = 'published' ORDER BY id DESC LIMIT ? OFFSET ?")
        .all(limit, offset);
  return rows.map(mapArticleRow);
}

export function getGeneratedArticleBySlug(slug: string): StoredArticle | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM generated_articles WHERE slug = ? AND status = 'published' LIMIT 1")
    .get(slug);
  return row ? mapArticleRow(row) : null;
}

export function searchGeneratedArticles(query: string, limit = 20): StoredArticle[] {
  const db = getDb();
  const norm = normalizeArabic(query);
  if (!norm) return [];
  const rows = db
    .prepare("SELECT * FROM generated_articles WHERE status = 'published' AND normalized_text LIKE ? ORDER BY id DESC LIMIT ?")
    .all(`%${norm}%`, limit);
  return rows.map(mapArticleRow);
}

export function logAutomationRun(
  runType: string,
  provider: string,
  status: string,
  itemsGenerated: number,
  summary: string
): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO automation_runs (run_type, provider, status, items_generated, summary)
    VALUES (?, ?, ?, ?, ?)
  `).run(runType, provider, status, itemsGenerated, summary);
}

export function registerPushSubscription(
  platform: "web" | "android" | "ios" | "huawei_hms",
  token: string,
  signSlug: string,
  notifyHour = 8
): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO push_subscriptions (platform, token, sign_slug, notify_hour)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(token) DO UPDATE SET
      platform = excluded.platform,
      sign_slug = excluded.sign_slug,
      notify_hour = excluded.notify_hour
  `).run(platform, token, signSlug, notifyHour);
}

/**
 * Populates a real structured Arabic SEO keyword matrix (scalable up to 100,000+ rows)
 * across Dreams, Coffee Cup Symbols, Zodiac Traits, and Trends with zero duplicates.
 */
export function seedKeywordMatrix(limit = 5000): { inserted: number; totalQueue: number } {
  const db = getDb();

  const dreamRoots = [
    ["snake", "الثعبان"], ["gold", "الذهب"], ["sea", "البحر"], ["rain", "المطر"],
    ["marriage", "الزواج"], ["pregnancy", "الحمل"], ["money", "المال"], ["teeth", "الأسنان"],
    ["hair", "الشعر"], ["car", "السيارة"], ["house", "البيت"], ["moon", "القمر"],
    ["travel", "السفر"], ["crying", "البكاء"], ["flying", "الطيران"], ["fish", "السمك"],
    ["key", "المفتاح"], ["coffee", "القهوة"], ["roses", "الورد"], ["lion", "الأسد"],
    ["horse", "الحصان"], ["prayer", "الصلاة"], ["honey", "العسل"], ["child", "الطفل"],
    ["bread", "الخبز"], ["mirror", "المرآة"], ["fire", "النار"], ["cat", "القط"],
    ["dog", "الكلب"], ["shoes", "الحذاء"], ["kaaba", "الكعبة"], ["sky", "السماء"],
    ["ring", "الخاتم"], ["water", "الماء"], ["pigeon", "الحمام"], ["pearl", "اللؤلؤ"],
    ["crown", "التاج"], ["mountain", "الجبل"], ["river", "النهر"], ["bridge", "الجسر"],
    ["perfume", "العطر"], ["dates", "التمر"], ["olives", "الزيتون"], ["book", "الكتاب"],
    ["ship", "السفينة"], ["plane", "الطائرة"], ["garden", "الحديقة"], ["palace", "القصر"],
    ["silver", "الفضة"], ["emerald", "الزمرد"], ["watch", "الساعة"], ["door", "الباب"],
    ["window", "النافذة"], ["star", "النجم"], ["sun", "الشمس"], ["rainbow", "قوس قزح"],
    ["snow", "الثلج"], ["wind", "الرياح"], ["cloud", "السحاب"], ["tree", "الشجرة"],
  ];

  const dreamModifiers = [
    ["single", "للعزباء"],
    ["married", "للمتزوجة"],
    ["pregnant", "للحامل"],
    ["divorced", "للمطلقة"],
    ["man", "للرجل"],
    ["ibn-sirin", "لابن سيرين"],
    ["nabulsi", "للنابلسي"],
    ["white", "الأبيض في المنام"],
    ["black", "الأسود في المنام"],
    ["golden", "الذهبي في المنام"],
    ["big", "الكبير في المنام"],
    ["small", "الصغير في المنام"],
    ["gift", "كهدية في المنام"],
    ["home", "داخل البيت في المنام"],
    ["buying", "شراءه في المنام"],
    ["losing", "ضياعه في المنام"],
    ["finding", "العثور عليه في المنام"],
    ["clean", "الصافي والجميل في المنام"],
  ];

  const dreamContexts = [
    ["", ""],
    ["morning", "في الفجر"],
    ["ramadan", "في رمضان"],
    ["calm", "بشعور الطمأنينة"],
    ["psychology", "في علم النفس الحديث"],
    ["good-news", "وبشارات الخير"],
  ];

  const coffeeZones = [
    ["bottom", "في قاع الفنجان"],
    ["middle", "في وسط الفنجان"],
    ["rim", "عند حافة الفنجان"],
    ["handle", "بجوار يد الفنجان"],
  ];

  const zodiacAngles = [
    ["love-secrets", "أسرار الحب والرومانسية"],
    ["career-wealth", "المال والنجاح المهني"],
    ["jealousy-signs", "علامات الغيرة والاشتياق"],
    ["gift-guide", "أفضل الهدايا التي تسعده"],
    ["anger-handling", "كيف تتعامل معه عند الغضب"],
    ["body-language", "لغة الجسد عند الإعجاب"],
    ["friendship-loyalty", "الوفاء والصداقة الحقيقية"],
    ["parenting-style", "أسلوبه في الأسرة والتربية"],
    ["travel-lifestyle", "وجهات السفر المفضلة"],
    ["morning-habits", "العادات اليومية والروتين المثالي"],
  ];

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO keyword_queue (keyword, category, subcategory, target_slug, priority)
    VALUES (?, ?, ?, ?, ?)
  `);

  let inserted = 0;
  db.exec("BEGIN TRANSACTION");
  try {
    // 1. High-priority Zodiac Editorial Angles
    for (const sign of ZODIAC_SIGNS) {
      for (const [aSlug, aLabel] of zodiacAngles) {
        if (inserted >= limit) break;
        const res = stmt.run(
          `${aLabel} لدى ${sign.fullNameAr}`,
          "zodiac",
          sign.fullNameAr,
          `${sign.slug}-${aSlug}`,
          92
        );
        inserted += Number(res.changes);
      }
    }

    // 2. Coffee Symbols x Zones
    for (const sym of COFFEE_SYMBOLS) {
      for (const [zSlug, zLabel] of coffeeZones) {
        if (inserted >= limit) break;
        const res = stmt.run(
          `تفسير رمز ${sym.nameAr} ${zLabel} في قراءة الفنجان`,
          "coffee",
          sym.categoryAr,
          `coffee-${sym.slug}-${zSlug}`,
          86
        );
        inserted += Number(res.changes);
      }
    }

    // 3. Scalable Dreams Matrix (60 roots × 18 modifiers × 6 contexts = 6,480+ high-intent SEO articles, easily extendable to 100K)
    outer: for (const [cSlug, cLabel] of dreamContexts) {
      for (const [rSlug, rLabel] of dreamRoots) {
        for (const [mSlug, mLabel] of dreamModifiers) {
          if (inserted >= limit) break outer;
          const slug = cSlug ? `dream-${rSlug}-${mSlug}-${cSlug}` : `dream-${rSlug}-${mSlug}`;
          const keyword = cLabel
            ? `تفسير حلم ${rLabel} ${mLabel} ${cLabel}`
            : `تفسير حلم ${rLabel} ${mLabel}`;
          const priority = cSlug ? 65 : 88;
          const res = stmt.run(keyword, "dreams", "موسوعة الأحلام", slug, priority);
          inserted += Number(res.changes);
        }
      }
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const totalRow = db.prepare("SELECT COUNT(*) as c FROM keyword_queue").get();
  return { inserted, totalQueue: Number(totalRow?.c || 0) };
}

export function getPlatformStats(): PlatformStats {
  const db = getDb();

  const genCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM generated_articles WHERE status = 'published'").get()?.c || 0
  );
  const dailyCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM horoscopes_daily").get()?.c || 0
  );
  const kwPending = Number(
    db.prepare("SELECT COUNT(*) as c FROM keyword_queue WHERE status = 'pending'").get()?.c || 0
  );
  const kwPublished = Number(
    db.prepare("SELECT COUNT(*) as c FROM keyword_queue WHERE status = 'published'").get()?.c || 0
  );
  const pushCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM push_subscriptions").get()?.c || 0
  );
  const runRows = db
    .prepare("SELECT * FROM automation_runs ORDER BY id DESC LIMIT 12")
    .all();

  const staticCorePages = 19; // Home + 12 sign portals + Dreams hub + Coffee hub + Compat hub + Tools + Articles + Admin
  const compatibilityPages = 144;
  const birthdayPages = 366;
  const seededDreams = DREAM_ENTRIES.length;
  const seededCoffeeSymbols = COFFEE_SYMBOLS.length;
  const seededMagazineArticles = EDITORIAL_ARTICLES.length;

  return {
    totalIndexablePages:
      staticCorePages +
      compatibilityPages +
      birthdayPages +
      seededDreams +
      seededCoffeeSymbols +
      seededMagazineArticles +
      genCount,
    staticCorePages,
    compatibilityPages,
    birthdayPages,
    seededDreams,
    seededCoffeeSymbols,
    seededMagazineArticles,
    factoryGeneratedArticles: genCount,
    dailyHoroscopesStored: dailyCount,
    keywordQueuePending: kwPending,
    keywordQueuePublished: kwPublished,
    pushSubscribers: pushCount,
    recentRuns: runRows.map((r) => ({
      id: Number(r.id),
      runType: String(r.run_type),
      provider: String(r.provider),
      status: String(r.status),
      itemsGenerated: Number(r.items_generated),
      summary: String(r.summary),
      createdAt: String(r.created_at),
    })),
  };
}
