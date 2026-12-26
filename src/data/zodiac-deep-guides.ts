import { DEEP_SIGN_GUIDES_PART1, type DeepSignGuide } from "./zodiac-deep-guides-part1";
import { DEEP_SIGN_GUIDES_PART2 } from "./zodiac-deep-guides-part2";

export type { DeepSignGuide };

export const DEEP_SIGN_GUIDES: Record<string, DeepSignGuide> = {
  ...DEEP_SIGN_GUIDES_PART1,
  ...DEEP_SIGN_GUIDES_PART2,
};

export function getDeepSignGuide(slug: string): DeepSignGuide {
  return DEEP_SIGN_GUIDES[slug] || DEEP_SIGN_GUIDES.aries;
}

export interface MonthToSignEntry {
  monthNum: number;
  monthNameAr: string;
  firstSignSlug: string;
  firstSignNameAr: string;
  firstRangeAr: string;
  secondSignSlug: string;
  secondSignNameAr: string;
  secondRangeAr: string;
  summaryAr: string;
}

/** High-volume Arabic Google search table: "مواليد شهر X برج ايه؟" */
export const MONTHS_TO_ZODIAC_TABLE: MonthToSignEntry[] = [
  {
    monthNum: 1,
    monthNameAr: "شهر يناير (1)",
    firstSignSlug: "capricorn",
    firstSignNameAr: "برج الجدي",
    firstRangeAr: "1 – 19 يناير",
    secondSignSlug: "aquarius",
    secondSignNameAr: "برج الدلو",
    secondRangeAr: "20 – 31 يناير",
    summaryAr: "يجمع مواليد شهر يناير بين الطموح الرصين لبرج الجدي والفكر المستقل المبتكر لبرج الدلو.",
  },
  {
    monthNum: 2,
    monthNameAr: "شهر فبراير (2)",
    firstSignSlug: "aquarius",
    firstSignNameAr: "برج الدلو",
    firstRangeAr: "1 – 18 فبراير",
    secondSignSlug: "pisces",
    secondSignNameAr: "برج الحوت",
    secondRangeAr: "19 – 29 فبراير",
    summaryAr: "يتوزع مواليد فبراير بين الابتكار الهوائي لبرج الدلو والرقة الإبداعية والحدس لبرج الحوت.",
  },
  {
    monthNum: 3,
    monthNameAr: "شهر مارس (3)",
    firstSignSlug: "pisces",
    firstSignNameAr: "برج الحوت",
    firstRangeAr: "1 – 20 مارس",
    secondSignSlug: "aries",
    secondSignNameAr: "برج الحمل",
    secondRangeAr: "21 – 31 مارس",
    summaryAr: "ينتقل مواليد مارس من خيال وعمق برج الحوت إلى الشجاعة والانطلاقة القيادية لبرج الحمل.",
  },
  {
    monthNum: 4,
    monthNameAr: "شهر أبريل (4)",
    firstSignSlug: "aries",
    firstSignNameAr: "برج الحمل",
    firstRangeAr: "1 – 19 أبريل",
    secondSignSlug: "taurus",
    secondSignNameAr: "برج الثور",
    secondRangeAr: "20 – 30 أبريل",
    summaryAr: "يجمع مواليد أبريل بين الحماس والمبادرة في برج الحمل والثبات والذوق الرفيع في برج الثور.",
  },
  {
    monthNum: 5,
    monthNameAr: "شهر مايو (5)",
    firstSignSlug: "taurus",
    firstSignNameAr: "برج الثور",
    firstRangeAr: "1 – 20 مايو",
    secondSignSlug: "gemini",
    secondSignNameAr: "برج الجوزاء",
    secondRangeAr: "21 – 31 مايو",
    summaryAr: "يتنوع مواليد مايو بين الواقعية والوفاء في برج الثور والذكاء التواصلي السريع في برج الجوزاء.",
  },
  {
    monthNum: 6,
    monthNameAr: "شهر يونيو (6)",
    firstSignSlug: "gemini",
    firstSignNameAr: "برج الجوزاء",
    firstRangeAr: "1 – 20 يونيو",
    secondSignSlug: "cancer",
    secondSignNameAr: "برج السرطان",
    secondRangeAr: "21 – 30 يونيو",
    summaryAr: "يجمع مواليد يونيو بين اللباقة والفضول المعرفي لبرج الجوزاء والدفء العائلي والحدس لبرج السرطان.",
  },
  {
    monthNum: 7,
    monthNameAr: "شهر يوليو (7)",
    firstSignSlug: "cancer",
    firstSignNameAr: "برج السرطان",
    firstRangeAr: "1 – 22 يوليو",
    secondSignSlug: "leo",
    secondSignNameAr: "برج الأسد",
    secondRangeAr: "23 – 31 يوليو",
    summaryAr: "ينتقل مواليد يوليو من الحنان والوفاء الأسري في برج السرطان إلى الكاريزما والإشراق القيادي في برج الأسد.",
  },
  {
    monthNum: 8,
    monthNameAr: "شهر أغسطس (8)",
    firstSignSlug: "leo",
    firstSignNameAr: "برج الأسد",
    firstRangeAr: "1 – 22 أغسطس",
    secondSignSlug: "virgo",
    secondSignNameAr: "برج العذراء",
    secondRangeAr: "23 – 31 أغسطس",
    summaryAr: "يجمع مواليد أغسطس بين الحضور الملكي السخي لبرج الأسد والدقة التحليلية والتنظيم لبرج العذراء.",
  },
  {
    monthNum: 9,
    monthNameAr: "شهر سبتمبر (9)",
    firstSignSlug: "virgo",
    firstSignNameAr: "برج العذراء",
    firstRangeAr: "1 – 22 سبتمبر",
    secondSignSlug: "libra",
    secondSignNameAr: "برج الميزان",
    secondRangeAr: "23 – 30 سبتمبر",
    summaryAr: "يتوزع مواليد سبتمبر بين الإتقان العملي لبرج العذراء والدبلوماسية والذوق المتوازن لبرج الميزان.",
  },
  {
    monthNum: 10,
    monthNameAr: "شهر أكتوبر (10)",
    firstSignSlug: "libra",
    firstSignNameAr: "برج الميزان",
    firstRangeAr: "1 – 22 أكتوبر",
    secondSignSlug: "scorpio",
    secondSignNameAr: "برج العقرب",
    secondRangeAr: "23 – 31 أكتوبر",
    summaryAr: "ينتقل مواليد أكتوبر من السحر الدبلوماسي لبرج الميزان إلى العمق النفسي والبصيرة القوية لبرج العقرب.",
  },
  {
    monthNum: 11,
    monthNameAr: "شهر نوفمبر (11)",
    firstSignSlug: "scorpio",
    firstSignNameAr: "برج العقرب",
    firstRangeAr: "1 – 21 نوفمبر",
    secondSignSlug: "sagittarius",
    secondSignNameAr: "برج القوس",
    secondRangeAr: "22 – 30 نوفمبر",
    summaryAr: "يجمع مواليد نوفمبر بين الوفاء والإرادة الصلبة في برج العقرب وروح المغامرة والتفاؤل في برج القوس.",
  },
  {
    monthNum: 12,
    monthNameAr: "شهر ديسمبر (12)",
    firstSignSlug: "sagittarius",
    firstSignNameAr: "برج القوس",
    firstRangeAr: "1 – 21 ديسمبر",
    secondSignSlug: "capricorn",
    secondSignNameAr: "برج الجدي",
    secondRangeAr: "22 – 31 ديسمبر",
    summaryAr: "يتنوع مواليد ديسمبر بين الرؤية المتفائلة الواسعة لبرج القوس والانضباط العملي الطموح لبرج الجدي.",
  },
];
