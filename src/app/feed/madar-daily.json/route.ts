import { ZODIAC_SIGNS, buildDailyHoroscope } from "@/data/zodiac";
import {
  buildDailyRoundupArticle,
  buildFullDailyZodiacArticle,
  getAutoPublishedGeneralArticles,
} from "@/lib/free-article-engine";
import { addDaysIso, formatArabicFullDate, getPublishingWindow } from "@/lib/abrag-config";

export const dynamic = "force-static";

const FORBIDDEN_IOS_PATTERNS = [
  /قراءة الفنجان/g,
  /قراءة الكف/g,
  /ملامح الوجه/g,
  /الفراسة/g,
  /حظك اليوم/g,
  /تنبؤ مستقبلي/g,
  /غيبية/g,
];

function sanitizeForMadarIos(input: string): string {
  let out = input
    .replace(/قراءة الفنجان الترفيهي(?:ة)?/g, "تأملات يومية")
    .replace(/قراءة الكف الترفيهي(?:ة)?/g, "قراءة الطباع الشخصية")
    .replace(/الفراسة الترفيهية لملامح الوجه/g, "ملاحظات التواصل اليومي")
    .replace(/حظك اليوم/g, "دليلك اليومي")
    .replace(/برج /g, "نمط ");
  for (const rx of FORBIDDEN_IOS_PATTERNS) {
    out = out.replace(rx, "");
  }
  return out.replace(/\s{2,}/g, " ").trim();
}

export async function GET() {
  const windowInfo = getPublishingWindow();
  const baseDateIso = windowInfo.activeHeadlineDateIso;
  const generalPool = getAutoPublishedGeneralArticles(baseDateIso).filter(
    (a) =>
      a.category !== "entertainment" &&
      !/(فنجان|الكف|ملامح الوجه|الفراسة)/.test(a.titleAr + " " + a.quickAnswerAr)
  );

  // Build 6-day rolling window (-1 .. +4 days) so iOS stays live across timezone & 10 PM Cairo rollover
  const days = [];
  for (let offset = -1; offset <= 4; offset++) {
    const dateIso = addDaysIso(baseDateIso, offset);
    const dateArabic = formatArabicFullDate(dateIso);

    const guides = ZODIAC_SIGNS.map((sign) => {
      const daily = buildDailyHoroscope(sign.slug, dateIso);
      const longArticle = buildFullDailyZodiacArticle(sign.slug, dateIso);

      return {
        signSlug: sign.slug,
        signNameAr: sign.nameAr,
        archetypeLabelAr: `نمط ${sign.nameAr}`,
        elementAr: sign.element,
        dateRangeAr: sign.dateRangeAr,
        headlineAr: sanitizeForMadarIos(daily.headline),
        summaryAr: sanitizeForMadarIos(daily.generalText),
        workAdviceAr: sanitizeForMadarIos(daily.careerText),
        relationshipAdviceAr: sanitizeForMadarIos(daily.loveText),
        financeAdviceAr: sanitizeForMadarIos(daily.moneyText),
        wellnessAdviceAr: sanitizeForMadarIos(daily.healthText),
        goldenTipAr: sanitizeForMadarIos(daily.advice),
        energyScore: Math.round((daily.scoreCareer + daily.scoreHealth) / 2),
        focusScore: daily.scoreCareer,
        calmScore: Math.round((daily.scoreLove + daily.scoreHealth) / 2),
        bestMatchSlug: daily.bestMatchSlug,
        luckyColor: daily.luckyColor,
        actionChecklist: longArticle.actionChecklist.map(sanitizeForMadarIos),
      };
    });

    const roundup = buildDailyRoundupArticle(dateIso);
    const dayGeneral = generalPool.filter((a) => a.dateIso === dateIso);
    const fallbackGeneral = dayGeneral.length > 0 ? dayGeneral : generalPool.slice(0, 3);

    const articles = [roundup, ...fallbackGeneral].slice(0, 4).map((art) => ({
      slug: art.slug,
      titleAr: sanitizeForMadarIos(art.titleAr),
      categoryLabelAr: sanitizeForMadarIos(art.categoryLabelAr),
      dateIso,
      dateArabic,
      quickAnswerAr: sanitizeForMadarIos(art.quickAnswerAr),
      sections: art.sections.slice(0, 5).map((s) => ({
        heading: sanitizeForMadarIos(s.heading),
        body: sanitizeForMadarIos(s.body),
      })),
      actionChecklist: art.actionChecklist.slice(0, 5).map(sanitizeForMadarIos),
    }));

    days.push({
      dateIso,
      dateArabic,
      guides,
      articles,
    });
  }

  return Response.json({
    version: 1,
    source: "abrag.net",
    generatedAtUtc: new Date().toISOString(),
    activeDateIso: baseDateIso,
    activeDateArabic: formatArabicFullDate(baseDateIso),
    days,
  });
}
