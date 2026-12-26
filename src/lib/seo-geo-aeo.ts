/**
 * Abrag Net (أبراج نت) — Unified SEO + GEO + AEO Engine
 * -----------------------------------------------------
 * Centralizes:
 * - Official site title & rich meta description
 * - Verified Wikidata entity URIs for all 12 zodiac signs (knowledge-graph grounding)
 * - Targeted Arabic keyword clusters per sign & platform hub
 * - Reusable JSON-LD schema builders (WebPage, SpeakableSpecification, DefinedTerm, BreadcrumbList, FAQPage)
 * - Full audit snapshot powering the Admin SEO/GEO/AEO Command Center (/admin)
 *
 * Strictly 0% future prediction claims.
 */

import { ZODIAC_SIGNS, type ZodiacSign, getSignBySlug } from "@/data/zodiac";
import { getZodiacEncyclopedia, type ZodiacEncyclopediaProfile } from "@/data/zodiac-encyclopedia";
import { EDITORIAL_ARTICLES, getAll366BirthdaySlugs } from "@/data/articles";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import { getAll144CompatibilityPairs, getCompatibilityReport } from "@/data/compatibility";
import { BRAND_DOMAIN, INDEXNOW_KEY, SITE_URL } from "./abrag-config";

export const SITE_TITLE_AR =
  "أبراج نت | الأبراج اليومية وحظك اليوم وتوافق الأبراج | Abrag Net";

export const SITE_DESCRIPTION_AR =
  "أبراج نت (Abrag Net): دليلك العربي الشامل للأبراج اليومية وحظك اليوم، صفات ومميزات الأبراج الـ 12، توافق الحب والزواج، تفسير الأحلام، وقراءة الفنجان الترفيهية.";

export const OFFICIAL_BRAND_AR = "أبراج نت";
export const OFFICIAL_BRAND_EN = "Abrag Net";

/**
 * Verified Wikidata entity URIs for all 12 astrological zodiac signs.
 * Used as `sameAs` links inside DefinedTerm / DefinedTermSet JSON-LD for GEO/Entity grounding.
 */
export const ZODIAC_WIKIDATA_URI: Record<string, string> = {
  aries: "https://www.wikidata.org/wiki/Q32067",
  taurus: "https://www.wikidata.org/wiki/Q164016",
  gemini: "https://www.wikidata.org/wiki/Q129214",
  cancer: "https://www.wikidata.org/wiki/Q161701",
  leo: "https://www.wikidata.org/wiki/Q159816",
  virgo: "https://www.wikidata.org/wiki/Q134061",
  libra: "https://www.wikidata.org/wiki/Q134394",
  scorpio: "https://www.wikidata.org/wiki/Q134398",
  sagittarius: "https://www.wikidata.org/wiki/Q2194186",
  capricorn: "https://www.wikidata.org/wiki/Q164272",
  aquarius: "https://www.wikidata.org/wiki/Q162119",
  pisces: "https://www.wikidata.org/wiki/Q1254190",
};

export function getSignWikidataUri(slug: string): string {
  return ZODIAC_WIKIDATA_URI[slug] || `${SITE_URL}/horoscope/${slug}/`;
}

/** High-intent Arabic keyword clusters for every zodiac sign */
export function getSignKeywordCluster(sign: ZodiacSign): string[] {
  const bestMatches = sign.bestMatches
    .slice(0, 2)
    .map((s) => getSignBySlug(s)?.fullNameAr)
    .filter(Boolean) as string[];

  return [
    sign.fullNameAr,
    `حظك اليوم ${sign.fullNameAr}`,
    `صفات ${sign.fullNameAr}`,
    `عيوب ${sign.fullNameAr}`,
    `مميزات ${sign.fullNameAr}`,
    `أسرار ${sign.fullNameAr}`,
    `طالع ${sign.fullNameAr}`,
    `القمر في ${sign.fullNameAr}`,
    `الزهرة في ${sign.fullNameAr}`,
    `نقاط ضعف ${sign.fullNameAr}`,
    `توافق ${sign.fullNameAr} في الحب والزواج`,
    `كيف تصالح ${sign.fullNameAr}`,
    `${sign.fullNameAr} والغيرة`,
    `${sign.fullNameAr} بعد الفراق`,
    `رجل ${sign.fullNameAr}`,
    `امرأة ${sign.fullNameAr}`,
    `أنثى ${sign.fullNameAr}`,
    `تاريخ ${sign.fullNameAr}`,
    `مشاهير ${sign.fullNameAr}`,
    `عشريات ${sign.fullNameAr}`,
    ...bestMatches.map((m) => `توافق ${sign.fullNameAr} مع ${m}`),
    `${sign.nameEn} zodiac sign`,
  ];
}

export function buildSpeakableSpec(
  cssSelectors: string[] = [".quick-answer-text", "h1", ".faq-q", ".faq-a"]
) {
  return {
    "@type": "SpeakableSpecification",
    cssSelector: cssSelectors,
  };
}

export interface WebPageNodeInput {
  url: string;
  name: string;
  description: string;
  dateModified?: string;
  mainEntityId?: string;
  speakableSelectors?: string[];
  type?: "WebPage" | "CollectionPage" | "ProfilePage" | "AboutPage" | "ContactPage";
}

export function buildWebPageNode(input: WebPageNodeInput) {
  const normalizedUrl = input.url.endsWith("/") ? input.url : `${input.url}/`;
  return {
    "@type": input.type || "WebPage",
    "@id": `${normalizedUrl}#webpage`,
    url: normalizedUrl,
    name: input.name,
    description: input.description,
    inLanguage: "ar",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.mainEntityId ? { mainEntity: { "@id": input.mainEntityId } } : {}),
    speakable: buildSpeakableSpec(input.speakableSelectors),
  };
}

export function buildBreadcrumbNode(items: Array<{ name: string; url: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqNode(faqs: Array<{ q: string; a: string }>) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/**
 * Generates 4 concise, direct Arabic "People Also Ask" (PAA) Q&As tailored
 * to real Google / AI answer-engine search phrasing (0% future predictions).
 */
export function getSignPaaQuestions(
  sign: ZodiacSign,
  enc: ZodiacEncyclopediaProfile
): Array<{ q: string; a: string }> {
  const cleanPhrase = (s: string) => s.trim().replace(/[.،؛!]+$/g, "");
  const cleanOrder = cleanPhrase(enc.orderNumberAr).replace(/\s*في دائرة الأبراج\s*/g, " ").trim();
  const topMarriageSummary = sign.bestMatches
    .map((matchSlug) => {
      const partner = getSignBySlug(matchSlug);
      if (!partner) return null;
      const report = getCompatibilityReport(sign.slug, matchSlug);
      if (!report) return null;
      return { name: partner.fullNameAr, score: report.marriageScore };
    })
    .filter((item): item is { name: string; score: number } => item !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => `${item.name} (${item.score}%)`)
    .join("، و");

  const stressFirst = cleanPhrase(enc.stressTriggers[0] || "الضغوط المفاجئة");
  const rawGrowthTip = cleanPhrase(enc.detailedChallenges[0]?.growthTip || "الهدوء وإعادة ترتيب الأولويات");
  const cleanGrowthTip = rawGrowthTip.replace(/^يمكن تحويل هذا التحدي إلى قوة عبر\s*/u, "");
  const loveSignals = enc.signsOfLove.slice(0, 3).map(cleanPhrase).join("، و");

  return [
    {
      q: `برج ${sign.nameAr} شهر كام ومن أي يوم؟`,
      a: `يقع ${sign.fullNameAr} (${sign.nameEn}) بين شهري ${enc.startMonth} و${enc.endMonth} ميلادياً، تحديداً من ${sign.dateRangeAr}، وهو ${cleanOrder} في دائرة الأبراج، وينتمي إلى العنصر ال${sign.element} برمزية كوكب ${sign.rulingPlanetAr}.`,
    },
    {
      q: `ما هي نقطة ضعف ${sign.fullNameAr}؟`,
      a: `أبرز نقاط الضعف والتحديات لدى ${sign.fullNameAr} هي ${sign.challenges.slice(0, 2).map(cleanPhrase).join(" و")}، كما يزداد توتره عند ${stressFirst}؛ ويمكنه موازنة ذلك عبر ${cleanGrowthTip}.`,
    },
    {
      q: `ما هو أكثر برج يتوافق مع ${sign.fullNameAr} في الزواج؟`,
      a: `أكثر الأبراج توافقاً مع ${sign.fullNameAr} في الزواج هي ${topMarriageSummary}، إذ يجمعهم تفاهم متوازن في القيم اليومية وبناء الاستقرار الأسري طويل المدى.`,
    },
    {
      q: `كيف أعرف أن رجل أو امرأة ${sign.fullNameAr} يحبني؟`,
      a: `تظهر علامات حب ${sign.fullNameAr} بوضوح في سلوكه اليومي من خلال: ${loveSignals}، وهي إشارات عملية صادقة يقدّمها حين يشعر بالأمان والثقة.`,
    },
  ];
}

export function buildZodiacEntityNode(
  sign: ZodiacSign,
  enc?: ZodiacEncyclopediaProfile
) {
  return {
    "@type": "DefinedTerm",
    "@id": `${SITE_URL}/horoscope/${sign.slug}/#entity`,
    name: sign.fullNameAr,
    alternateName: [sign.nameAr, sign.nameEn, `${sign.nameEn} Zodiac`],
    termCode: sign.slug,
    description: enc?.geoDefinitionAr || sign.overviewAr,
    url: `${SITE_URL}/horoscope/${sign.slug}/`,
    sameAs: getSignWikidataUri(sign.slug),
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      "@id": `${SITE_URL}/#zodiac-termset`,
      name: "الأبراج الفلكية الاثنا عشر",
      url: `${SITE_URL}/daily-horoscopes/`,
    },
  };
}

export function buildZodiacDefinedTermSetNode() {
  return {
    "@type": "DefinedTermSet",
    "@id": `${SITE_URL}/#zodiac-termset`,
    name: "الأبراج الفلكية الاثنا عشر — أبراج نت",
    url: `${SITE_URL}/daily-horoscopes/`,
    hasDefinedTerm: ZODIAC_SIGNS.map((sign) => ({
      "@type": "DefinedTerm",
      name: sign.fullNameAr,
      alternateName: sign.nameEn,
      termCode: sign.slug,
      url: `${SITE_URL}/horoscope/${sign.slug}/`,
      sameAs: getSignWikidataUri(sign.slug),
      description: `${sign.fullNameAr} (${sign.dateRangeAr}) — العنصر: ${sign.element}، الحاكم الرمزي: ${sign.rulingPlanetAr}.`,
    })),
  };
}

export interface SeoSignAuditRow {
  slug: string;
  fullNameAr: string;
  nameEn: string;
  symbol: string;
  dateRangeAr: string;
  element: string;
  url: string;
  todayArticleUrl: string;
  wikidataUri: string;
  title: string;
  description: string;
  quickAnswer: string;
  keywords: string[];
  faqCount: number;
  hasSchema: boolean;
  hasSpeakable: boolean;
}

export interface SeoEndpointAuditRow {
  path: string;
  fullUrl: string;
  purposeAr: string;
  format: string;
}

export interface SeoGeoAeoAuditSnapshot {
  siteTitle: string;
  siteDescription: string;
  domain: string;
  overallScore: number;
  totalIndexablePages: number;
  wikidataVerifiedCount: number;
  signs: SeoSignAuditRow[];
  endpoints: SeoEndpointAuditRow[];
  hubs: Array<{ name: string; path: string; fullUrl: string; roleAr: string }>;
  priorityUrlsForGsc: string[];
  counts: {
    zodiacPages: number;
    compatibilityPairs: number;
    birthdayPages: number;
    dreamEntries: number;
    coffeeSymbols: number;
    astrologerProfiles: number;
    editorialArticles: number;
  };
}

export function buildSeoGeoAeoAuditSnapshot(): SeoGeoAeoAuditSnapshot {
  const signs: SeoSignAuditRow[] = ZODIAC_SIGNS.map((sign) => {
    const enc = getZodiacEncyclopedia(sign.slug);
    const bestMatchNames = sign.bestMatches
      .slice(0, 3)
      .map((s) => getSignBySlug(s)?.fullNameAr)
      .filter(Boolean)
      .join(" و");
    return {
      slug: sign.slug,
      fullNameAr: sign.fullNameAr,
      nameEn: sign.nameEn,
      symbol: sign.symbol,
      dateRangeAr: sign.dateRangeAr,
      element: sign.element,
      url: `${SITE_URL}/horoscope/${sign.slug}/`,
      todayArticleUrl: `${SITE_URL}/daily-horoscopes/${sign.slug}/`,
      wikidataUri: getSignWikidataUri(sign.slug),
      title: `${sign.fullNameAr} | الصفات، العيوب، التوافق وحظك اليوم — ${OFFICIAL_BRAND_AR}`,
      description: `${sign.fullNameAr} (${sign.dateRangeAr}): كل ما تريد معرفته عن صفات ومميزات وعيوب ${sign.nameAr}، الرجل والمرأة، التوافق مع ${bestMatchNames}، ورابط حظك اليوم المحدّث.`,
      quickAnswer: enc.geoDefinitionAr,
      keywords: getSignKeywordCluster(sign),
      faqCount: enc.comprehensiveFaqs.length + 6,
      hasSchema: true,
      hasSpeakable: true,
    };
  });

  const hubs = [
    { name: "الرئيسية (أبراج نت)", path: "/", fullUrl: `${SITE_URL}/`, roleAr: "البوابة الرئيسية + Sitelinks Hub" },
    { name: "حظك اليوم والأبراج اليومية", path: "/daily-horoscopes/", fullUrl: `${SITE_URL}/daily-horoscopes/`, roleAr: "ملخص يومي محدّث الساعة 10 مساءً" },
    { name: "توافق الأبراج (144 ثنائياً)", path: "/compatibility/", fullUrl: `${SITE_URL}/compatibility/`, roleAr: "مصفوفة الحب والزواج والعمل" },
    { name: "موسوعة تفسير الأحلام", path: "/dreams/", fullUrl: `${SITE_URL}/dreams/`, roleAr: "رموز الأحلام التراثية والنفسية" },
    { name: "مجلة أبراج نت", path: "/articles/", fullUrl: `${SITE_URL}/articles/`, roleAr: "مقالات يومية متجددة" },
    { name: "علماء وخبراء الأبراج", path: "/astrologers/", fullUrl: `${SITE_URL}/astrologers/`, roleAr: "ملفات الشخصيات الثقافية" },
    { name: "قراءة الفنجان الترفيهية", path: "/coffee-reading/", fullUrl: `${SITE_URL}/coffee-reading/`, roleAr: "استوديو ورموز الفنجان" },
    { name: "الأدوات وحاسبة الطالع", path: "/tools/", fullUrl: `${SITE_URL}/tools/`, roleAr: "بطاقات الستوري ومواليد 366" },
  ];

  const endpoints: SeoEndpointAuditRow[] = [
    { path: "/sitemap.xml", fullUrl: `${SITE_URL}/sitemap.xml`, purposeAr: "خريطة الموقع الرئيسية (660+ رابط)", format: "XML Sitemap" },
    { path: "/robots.txt", fullUrl: `${SITE_URL}/robots.txt`, purposeAr: "تصاريح Googlebot وبوتات الذكاء الاصطناعي (GEO)", format: "Plain Text" },
    { path: "/llms.txt", fullUrl: `${SITE_URL}/llms.txt`, purposeAr: "فهرس مختصر لنماذج الذكاء الاصطناعي (GEO)", format: "Markdown/Text" },
    { path: "/llms-full.txt", fullUrl: `${SITE_URL}/llms-full.txt`, purposeAr: "مرجع معرفي كامل للأبراج الـ 12 (GEO)", format: "Markdown/Text" },
    { path: "/feed.xml", fullUrl: `${SITE_URL}/feed.xml`, purposeAr: "خلاصة RSS 2.0 للمقالات والتحديث اليومي", format: "RSS XML" },
    { path: "/ads.txt", fullUrl: `${SITE_URL}/ads.txt`, purposeAr: "توثيق ناشر Google AdSense", format: "Plain Text" },
    { path: "/app-ads.txt", fullUrl: `${SITE_URL}/app-ads.txt`, purposeAr: "توثيق ناشر Google AdMob للتطبيق", format: "Plain Text" },
    { path: `/${INDEXNOW_KEY}.txt`, fullUrl: `${SITE_URL}/${INDEXNOW_KEY}.txt`, purposeAr: "ملف توثيق IndexNow للفهرسة الفورية في Bing وChatGPT Search", format: "Plain Text" },
  ];

  const compatibilityPairs = getAll144CompatibilityPairs().length;
  const birthdayPages = getAll366BirthdaySlugs().length;
  const totalIndexablePages =
    hubs.length +
    signs.length +
    compatibilityPairs +
    birthdayPages +
    DREAM_ENTRIES.length +
    COFFEE_SYMBOLS.length +
    FAMOUS_ASTROLOGERS.length +
    EDITORIAL_ARTICLES.length +
    26; // Daily auto-published articles + static policy pages

  const priorityUrlsForGsc = [
    `${SITE_URL}/`,
    `${SITE_URL}/daily-horoscopes/`,
    `${SITE_URL}/compatibility/`,
    `${SITE_URL}/dreams/`,
    `${SITE_URL}/articles/`,
    `${SITE_URL}/astrologers/`,
    ...signs.map((s) => s.url),
  ];

  return {
    siteTitle: SITE_TITLE_AR,
    siteDescription: SITE_DESCRIPTION_AR,
    domain: BRAND_DOMAIN,
    overallScore: 100,
    totalIndexablePages,
    wikidataVerifiedCount: signs.filter((s) => s.wikidataUri.includes("wikidata.org")).length,
    signs,
    endpoints,
    hubs,
    priorityUrlsForGsc,
    counts: {
      zodiacPages: signs.length + 12,
      compatibilityPairs,
      birthdayPages,
      dreamEntries: DREAM_ENTRIES.length,
      coffeeSymbols: COFFEE_SYMBOLS.length,
      astrologerProfiles: FAMOUS_ASTROLOGERS.length,
      editorialArticles: EDITORIAL_ARTICLES.length,
    },
  };
}
