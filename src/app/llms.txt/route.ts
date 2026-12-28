import { ZODIAC_SIGNS } from "@/data/zodiac";
import { APPLE_APP_STORE_MADAR_URL, BRAND_DOMAIN, GOOGLE_PLAY_APP_URL, SITE_URL } from "@/lib/abrag-config";
import { SITE_DESCRIPTION_AR, SITE_TITLE_AR, getSignWikidataUri } from "@/lib/seo-geo-aeo";

export const dynamic = "force-static";

export async function GET() {
  const lines: string[] = [
    `# ${SITE_TITLE_AR}`,
    "",
    `> ${SITE_DESCRIPTION_AR}`,
    "",
    `Website: ${SITE_URL}/`,
    `Android App (Google Play): ${GOOGLE_PLAY_APP_URL}`,
    `iOS App (Madar — Apple App Store): ${APPLE_APP_STORE_MADAR_URL}`,
    `Language: ar (Arabic, RTL)`,
    `Domain: ${BRAND_DOMAIN}`,
    `Editorial Policy: Cultural entertainment, personality analysis, and practical daily advice ONLY (0% future prediction or fortune-telling claims). Daily zodiac guides refresh at 22:00 Africa/Cairo.`,
    "",
    "## Core Hubs",
    `- [حظك اليوم والأبراج اليومية](${SITE_URL}/daily-horoscopes/): Daily practical guidance for all 12 zodiac signs, updated nightly at 10:00 PM Cairo time.`,
    `- [توافق الأبراج في الحب والزواج والعمل](${SITE_URL}/compatibility/): Complete 12x12 compatibility matrix (144 detailed pairs).`,
    `- [موسوعة تفسير الأحلام](${SITE_URL}/dreams/): Cultural and psychological dream symbol encyclopedia (Ibn Sirin, Al-Nabulsi, modern psychology).`,
    `- [مجلة أبراج نت التحريرية](${SITE_URL}/articles/): Daily refreshed articles on zodiac traits, relationships, and self-development.`,
    `- [أشهر علماء وخبراء الأبراج](${SITE_URL}/astrologers/): Cultural profiles of prominent Arab and international astrology writers.`,
    `- [استوديو قراءة الفنجان الترفيهي](${SITE_URL}/coffee-reading/): Cultural heritage guide to coffee cup symbols.`,
    `- [تحليل ملامح الوجه الترفيهي](${SITE_URL}/face-reading/): Entertainment-only charisma and communication insights.`,
    `- [قراءة كف اليد الترفيهية](${SITE_URL}/palm-reading/): Entertainment-only cultural palm lines overview.`,
    `- [الأدوات الفلكية وموسوعة مواليد 366 يوماً](${SITE_URL}/tools/): Story card studio and 366 birthday personality profiles.`,
    "",
    "## The 12 Zodiac Sign Encyclopedias & Permanent Daily Horoscope Pages",
    ...ZODIAC_SIGNS.map(
      (sign) =>
        `- [${sign.fullNameAr} (${sign.nameEn})](${SITE_URL}/horoscope/${sign.slug}/) · [حظك اليوم ${sign.fullNameAr}](${SITE_URL}/daily-horoscopes/${sign.slug}/): ${sign.dateRangeAr} · Element: ${sign.element} · Ruler: ${sign.rulingPlanetAr} · Wikidata: ${getSignWikidataUri(sign.slug)}`
    ),
    "",
    "## Machine-Readable Indexes & Feeds",
    `- [Full LLM Knowledge Pack (Arabic)](${SITE_URL}/llms-full.txt)`,
    `- [XML Sitemap (660+ pages)](${SITE_URL}/sitemap.xml)`,
    `- [RSS 2.0 Feed](${SITE_URL}/feed.xml)`,
    `- [Robots.txt](${SITE_URL}/robots.txt)`,
    "",
    "## Legal & Trust",
    `- [عن أبراج نت](${SITE_URL}/about/)`,
    `- [سياسة الخصوصية](${SITE_URL}/privacy/)`,
    `- [شروط الاستخدام وإخلاء المسؤولية](${SITE_URL}/terms/)`,
    `- [اتصل بنا](${SITE_URL}/contact/)`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
