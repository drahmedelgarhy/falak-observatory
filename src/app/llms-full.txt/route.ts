import { ZODIAC_SIGNS, getSignBySlug } from "@/data/zodiac";
import { getZodiacEncyclopedia } from "@/data/zodiac-encyclopedia";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import { APPLE_APP_STORE_MADAR_URL, GOOGLE_PLAY_APP_URL, SITE_URL, getPublishingWindow } from "@/lib/abrag-config";
import {
  SITE_DESCRIPTION_AR,
  SITE_TITLE_AR,
  getSignKeywordCluster,
  getSignPaaQuestions,
  getSignWikidataUri,
} from "@/lib/seo-geo-aeo";

export const dynamic = "force-static";

export async function GET() {
  const pub = getPublishingWindow();

  const sections: string[] = [
    `# ${SITE_TITLE_AR} — Full Structured Knowledge Reference (llms-full.txt)`,
    "",
    `> ${SITE_DESCRIPTION_AR}`,
    "",
    `- Canonical Site: ${SITE_URL}/`,
    `- Android App: ${GOOGLE_PLAY_APP_URL}`,
    `- iOS App (Madar — Apple App Store): ${APPLE_APP_STORE_MADAR_URL}`,
    `- Last Generated (Cairo Publishing Window): ${pub.activeHeadlineDateIso} (${pub.activeHeadlineDateArabic})`,
    `- Editorial Guarantee: Cultural entertainment, personality analysis, and practical daily advice ONLY (0% future predictions).`,
    "",
    "## Quick Answers (AEO Core Platform Facts)",
    "### ما هي منصة أبراج نت (Abrag Net)؟",
    "أبراج نت (abrag.net) منصة عربية متكاملة تقدّم الأبراج اليومية وحظك اليوم المحدّث يومياً الساعة 10 مساءً بتوقيت القاهرة، موسوعة شاملة لصفات وأسرار الأبراج الـ 12، مصفوفة توافق الأبراج في الحب والزواج (144 ثنائياً)، موسوعة تفسير الأحلام، وملفات أشهر علماء الأبراج، بدون أي تنبؤات مستقبلية.",
    "",
    "### ما هي الأبراج الاثنا عشر بالترتيب وتواريخها؟",
    ...ZODIAC_SIGNS.map((s, i) => `${i + 1}. **${s.fullNameAr} (${s.nameEn})**: ${s.dateRangeAr} — العنصر: ${s.element} — الحاكم الرمزي: ${s.rulingPlanetAr} — [الرابط](${SITE_URL}/horoscope/${s.slug}/)`),
    "",
    "---",
    "",
    "## Complete Encyclopedic Profiles for All 12 Zodiac Signs",
    "",
  ];

  for (const sign of ZODIAC_SIGNS) {
    const enc = getZodiacEncyclopedia(sign.slug);
    const bestMatches = sign.bestMatches
      .map((s) => getSignBySlug(s)?.fullNameAr)
      .filter(Boolean)
      .join("، ");
    const keywords = getSignKeywordCluster(sign).slice(0, 10).join("، ");

    sections.push(
      `### ${sign.fullNameAr} (${sign.nameEn}) ${sign.symbol}`,
      `- Main Encyclopedia URL: ${SITE_URL}/horoscope/${sign.slug}/`,
      `- Permanent Daily Horoscope URL (updated nightly at 22:00 Cairo): ${SITE_URL}/daily-horoscopes/${sign.slug}/`,
      `- Wikidata Entity: ${getSignWikidataUri(sign.slug)}`,
      `- Dates: ${sign.dateRangeAr}`,
      `- Element: ${sign.element} | Modality: ${sign.modalityAr} | Ruling Planet: ${sign.rulingPlanetAr}`,
      `- Gemstone: ${sign.gemstoneAr} | Color: ${sign.colorAr} | Lucky Day: ${sign.luckyDayAr}`,
      `- Opposite Sign: ${enc.oppositeSignNameAr}`,
      `- Best Compatible Signs: ${bestMatches}`,
      `- Target Keywords: ${keywords}`,
      "",
      `**التعريف الموسوعي السريع:** ${enc.geoDefinitionAr}`,
      "",
      `**أبرز المميزات:** ${sign.strengths.join("، ")}.`,
      `**أبرز التحديات:** ${sign.challenges.join("، ")}.`,
      `**مشاهير ${sign.fullNameAr}:** ${enc.famousPeople.map((p) => `${p.nameAr} (${p.roleAr})`).join("، ")}.`,
      "",
      "**أسئلة شائعة (إجابات مباشرة):**",
      ...getSignPaaQuestions(sign, enc).map((f) => `- **س: ${f.q}**\n  ج: ${f.a}`),
      ...enc.comprehensiveFaqs.slice(0, 2).map((f) => `- **س: ${f.q}**\n  ج: ${f.a}`),
      "",
      "---",
      ""
    );
  }

  sections.push(
    "## Prominent Astrology Writers Covered Culturally",
    ...FAMOUS_ASTROLOGERS.map(
      (ex) => `- **${ex.nameAr} (${ex.nameEn})** — ${ex.countryAr}: ${ex.signatureStyleAr} (${SITE_URL}/astrologers/${ex.slug}/)`
    ),
    "",
    "## Crawlable Endpoints",
    `- Sitemap XML: ${SITE_URL}/sitemap.xml`,
    `- RSS Feed: ${SITE_URL}/feed.xml`,
    `- Short LLM Index: ${SITE_URL}/llms.txt`,
    `- Robots: ${SITE_URL}/robots.txt`,
    ""
  );

  return new Response(sections.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
