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
  /تنبؤ مستقبلي/g,
  /تنبؤات غيبية/g,
  /غيبية/g,
];

function sanitizeForMadarIos(input: string): string {
  let out = input
    .replace(/قراءة الفنجان الترفيهي(?:ة)?/g, "التأمل اليومي")
    .replace(/قراءة الكف الترفيهي(?:ة)?/g, "فهم الطباع الشخصية")
    .replace(/الفراسة الترفيهية لملامح الوجه/g, "مهارات التواصل اليومي")
    .replace(/حظك اليوم/g, "برجك اليومي وطاقة اليوم")
    .replace(/توقعات الأبراج/g, "دليل الأبراج اليومي")
    .replace(/توقعات برج/g, "طاقة برج");
  for (const rx of FORBIDDEN_IOS_PATTERNS) {
    out = out.replace(rx, "");
  }
  return out.replace(/\s{2,}/g, " ").trim();
}

const SIGN_NAME_BY_SLUG = new Map(ZODIAC_SIGNS.map((s) => [s.slug, s.nameAr]));

const FRIENDSHIP_INSIGHTS = [
  "تواصل قصير أو مكالمة دافئة مع صديق مقرّب اليوم تمنحك دفعة معنوية رائعة وتفتح باباً لفكرة مشتركة مميزة.",
  "أجواء الصداقة والعمل الجماعي في أوجها؛ مشاركة اهتماماتك بصدق تقرّب منك الأشخاص الأكثر دعماً ووفاءً.",
  "استمع أكثر لمن حولك اليوم؛ قد يحمل حديث عابر مع صديق قديم إجابة واضحة لأمر كنت تفكّر فيه منذ فترة.",
  "الوقت مثالي لتجديد الروابط الاجتماعية أو التخطيط للقاء هادئ يكسر روتين الأسبوع ويعيد لك البهجة والصفاء.",
  "تجنب سوء الفهم السريع في الرسائل المكتوبة؛ كلمة لطيفة وواضحة تصنع فرقاً كبيراً في علاقات الصداقة اليوم.",
  "حضورك المتزن يجعلك مصدر ثقة لأصدقائك اليوم؛ قد يُطلب منك رأي صادق يساعد شخصاً عزيزاً على اتخاذ قرار مهم.",
];

const GOLDEN_HOURS = [
  "09:30 صباحاً – 11:00 صباحاً",
  "11:00 صباحاً – 12:30 ظهراً",
  "04:00 عصراً – 05:30 مساءً",
  "06:30 مساءً – 08:00 مساءً",
  "08:00 مساءً – 09:30 مساءً",
];

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export async function GET() {
  const windowInfo = getPublishingWindow();
  const baseDateIso = windowInfo.activeHeadlineDateIso;
  const generalPool = getAutoPublishedGeneralArticles(baseDateIso).filter(
    (a) =>
      a.category !== "entertainment" &&
      !/(فنجان|الكف|ملامح الوجه|الفراسة)/.test(a.titleAr + " " + a.quickAnswerAr)
  );

  // Build 6-day rolling window (-1 .. +4 days) so iOS app & WidgetKit auto-advance seamlessly across days & timezones
  const days = [];
  for (let offset = -1; offset <= 4; offset++) {
    const dateIso = addDaysIso(baseDateIso, offset);
    const dateArabic = formatArabicFullDate(dateIso);

    const guides = ZODIAC_SIGNS.map((sign, signIndex) => {
      const daily = buildDailyHoroscope(sign.slug, dateIso);
      const longArticle = buildFullDailyZodiacArticle(sign.slug, dateIso);
      const bestMatchName = SIGN_NAME_BY_SLUG.get(daily.bestMatchSlug) ?? "الميزان";
      const seed = hashSeed(`${sign.slug}:${dateIso}`);
      const friendSign = ZODIAC_SIGNS[(signIndex + 2 + (seed % 7)) % ZODIAC_SIGNS.length];
      const friendshipAdviceAr = FRIENDSHIP_INSIGHTS[seed % FRIENDSHIP_INSIGHTS.length];
      const friendshipScore = 76 + (seed % 21);
      const luckyNumber = (seed % 9) + 1;
      const goldenHourAr = GOLDEN_HOURS[seed % GOLDEN_HOURS.length];

      return {
        signSlug: sign.slug,
        signNameAr: sign.nameAr,
        fullNameAr: `برج ${sign.nameAr}`,
        archetypeLabelAr: `برج ${sign.nameAr}`,
        elementAr: sign.element,
        dateRangeAr: sign.dateRangeAr,
        headlineAr: sanitizeForMadarIos(daily.headline),
        summaryAr: sanitizeForMadarIos(daily.generalText),
        workAdviceAr: sanitizeForMadarIos(daily.careerText),
        relationshipAdviceAr: sanitizeForMadarIos(daily.loveText),
        friendshipAdviceAr,
        financeAdviceAr: sanitizeForMadarIos(daily.moneyText),
        wellnessAdviceAr: sanitizeForMadarIos(daily.healthText),
        goldenTipAr: sanitizeForMadarIos(daily.advice),
        energyScore: Math.round((daily.scoreCareer + daily.scoreHealth) / 2),
        focusScore: daily.scoreCareer,
        calmScore: Math.round((daily.scoreLove + daily.scoreHealth) / 2),
        loveScore: daily.scoreLove,
        financeScore: daily.scoreMoney,
        healthScore: daily.scoreHealth,
        friendshipScore,
        bestMatchSlug: daily.bestMatchSlug,
        bestMatchNameAr: `برج ${bestMatchName}`,
        friendshipMatchNameAr: `برج ${friendSign.nameAr}`,
        luckyColor: daily.luckyColor,
        luckyNumber,
        goldenHourAr,
        actionChecklist: longArticle.actionChecklist.slice(0, 5).map(sanitizeForMadarIos),
      };
    });

    const roundup = buildDailyRoundupArticle(dateIso);
    const dayGeneral = generalPool.filter((a) => a.dateIso === dateIso);
    const fallbackGeneral = dayGeneral.length > 0 ? dayGeneral : generalPool.slice(0, 4);

    const featuredArticles = [roundup, ...fallbackGeneral].slice(0, 5).map((art) => ({
      slug: art.slug,
      titleAr: sanitizeForMadarIos(art.titleAr),
      categoryLabelAr: "برجك اليومي وطاقة اليوم",
      dateIso,
      dateArabic,
      quickAnswerAr: sanitizeForMadarIos(art.quickAnswerAr),
      sections: art.sections.slice(0, 5).map((s) => ({
        heading: sanitizeForMadarIos(s.heading),
        body: sanitizeForMadarIos(s.body),
      })),
      actionChecklist: art.actionChecklist.slice(0, 5).map(sanitizeForMadarIos),
    }));

    const signArticles =
      offset === 0
        ? ZODIAC_SIGNS.map((sign) => {
            const art = buildFullDailyZodiacArticle(sign.slug, dateIso);
            return {
              slug: `daily-${sign.slug}-${dateIso}`,
              signSlug: sign.slug,
              titleAr: `برج ${sign.nameAr} اليوم (${dateArabic}) — المهنة والحب والصحة والصداقة`,
              categoryLabelAr: "برجك اليومي وطاقة اليوم",
              dateIso,
              dateArabic,
              quickAnswerAr: sanitizeForMadarIos(art.quickAnswerAr),
              sections: art.sections.slice(0, 4).map((s) => ({
                heading: sanitizeForMadarIos(s.heading),
                body: sanitizeForMadarIos(s.body),
              })),
              actionChecklist: art.actionChecklist.slice(0, 4).map(sanitizeForMadarIos),
            };
          })
        : [];

    days.push({
      dateIso,
      dateArabic,
      guides,
      articles: [...featuredArticles, ...signArticles],
    });
  }

  return Response.json({
    version: 3,
    source: "abrag.net",
    brandTitleAr: "برجك اليومي وطاقة اليوم",
    generatedAtUtc: new Date().toISOString(),
    activeDateIso: baseDateIso,
    activeDateArabic: formatArabicFullDate(baseDateIso),
    days,
  });
}
