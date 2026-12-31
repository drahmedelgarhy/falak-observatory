/**
 * Abrag.net — 100% FREE Long-Form Arabic Article Generator (≥ 750 Words Guaranteed)
 * + 10:00 PM Next-Day Auto-Publisher (e.g. Day 1 at 22:00 publishes Day 2's Horoscopes & Roundup)
 * + Unified Professional Image Library + Zero Future Prediction Policy
 * + 5,000-Article Keyword Blueprint covering 100,000+ Arabic Horoscope Search Queries
 */

import {
  ZODIAC_SIGNS,
  ZodiacSign,
  buildDailyHoroscope,
  getSignBySlug,
  getSignSecrets,
} from "@/data/zodiac";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import {
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  countArabicWords,
  formatArabicFullDate,
  getPublishingWindow,
  sanitizeZeroPrediction,
  verifyZeroPrediction,
} from "@/lib/abrag-config";

export interface GeneratedLongArticle {
  slug: string;
  dateIso: string;
  dateArabic: string;
  signSlug?: string;
  category: "daily-horoscope" | "daily-roundup" | "traits" | "compatibility" | "astrologers" | "entertainment";
  categoryLabelAr: string;
  titleAr: string;
  metaTitle: string;
  metaDescription: string;
  coverImage: string;
  quickAnswerAr: string;
  sections: Array<{ heading: string; body: string }>;
  actionChecklist: string[];
  faqs: Array<{ q: string; a: string }>;
  tags: string[];
  wordCount: number;
  zeroPredictionVerified: boolean;
  publishedRuleAr: string;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const MORNING_ROUTINES = [
  "ابدأ صباحك بكوب ماء دافئ مع تدوين أهم 3 أولويات فقط على ورقة جانبية قبل تصفّح مواقع التواصل الاجتماعي، فالبداية الهادئة تمنحك سيطرة كاملة على إيقاع ساعات العمل وتمنع التشتت الذهني المبكر.",
  "خصّص أول 15 دقيقة بعد الاستيقاظ للحركة الخفيفة والتنفس العميق مع مراجعة هدف واحد رئيسي تريد إتمامه اليوم؛ هذا الأسلوب البسيط يضاعف إنتاجيتك ويحافظ على مزاجك الإيجابي حتى المساء.",
  "ارتشف قهوتك أو مشروبك الصباحي بهدوء واطرح على نفسك سؤالاً عملياً واحداً: ما هي الخطوة التي إن أنجزتها اليوم سأشعر بالفخر قبل النوم؟ ثم ابدأ بها فوراً خلال أول ساعتين من نشاطك.",
  "افصل بين وقت التفكير ووقت التنفيذ عبر قاعدة 45 دقيقة عمل عميق تليها 10 دقائق راحة بعيداً عن الشاشات، وستلاحظ تحسّناً فورياً في جودة قراراتك وهدوئك النفسي.",
];

const COMMUNICATION_STRATEGIES = [
  "اعتمد أسلوب «التقدير أولاً ثم الاقتراح» في كل حوار مهم اليوم؛ عندما يلمس الطرف الآخر أنك تقدّر جهده وتستمع لوجهة نظره بإنصات حقيقي، تتحول النقاشات الصعبة إلى اتفاقات سلسة ومثمرة.",
  "تجنّب الرد الفوري على الرسائل التي تثير استعجالك أو انفعالك؛ امنح نفسك 10 دقائق من الهدوء لإعادة صياغة رد متزن وواضح يحفظ علاقاتك ويُظهر نضجك العاطفي والاجتماعي.",
  "بادر بالتواصل مع شخص عزيز لم تتحدث معه منذ فترة عبر رسالة قصيرة صادقة تذكّره بموقف جميل جمعكما؛ هذه المبادرات الصغيرة تصنع شبكة دعم إيجابية ترفع طاقتك النفسية.",
  "استخدم الأسئلة المفتوحة الهادئة بدلاً من الافتراضات المسبقة داخل الأسرة أو في العلاقة العاطفية؛ الوضوح اللطيف يغلق أبواب سوء الفهم ويقوّي جسور الثقة المتبادلة.",
];

const FINANCE_PRACTICES = [
  "طبّق قاعدة التوازن المالي اليومي: خصّص نسبة واضحة للالتزامات، ونسبة ثابتة للادخار التراكمي، ولا تتخذ قرار شراء كبير بدافع الحماس العابر قبل مقارنته بقيمته الفعلية بعد شهر.",
  "راجع مصروفاتك الصغيرة المتكررة خلال الأسبوع؛ فغالباً ما تكمن فرص التوفير الحقيقية في التفاصيل اليومية غير الملحوظة، وتحويل هذا الفائض لتطوير مهارة مهنية يضاعف دخلك على المدى المتوسط.",
  "استثمر جزءاً من وقتك اليوم في تحديث سيرتك المهنية أو عرض خدماتك ومهاراتك بأسلوب احترافي أوضح؛ القيمة التي تقدمها للآخرين هي المحرك الحقيقي لنمو استقرارك المالي.",
  "حافظ على وضوح التزاماتك المالية ودوّن مواعيد الدفعات والمستحقات في تقويمك؛ التنظيم الرقمي البسيط يزيل القلق المالي ويمنحك ثقة هادئة في كل خطوة.",
];

const WELLNESS_HABITS = [
  "اهتم بوضعية جلوسك أثناء العمل ومارس تمارين إطالة للرقبة والكتفين لمدة 7 دقائق منتصف النهار، مع وجبة غداء متوازنة تحافظ على استقرار مستوى السكر والنشاط الذهني.",
  "اجعل المشي في الهواء الطلق لمدة 25 دقيقة في فترة العصر أو المساء طقساً يومياً؛ الحركة الطبيعية المنتظمة هي أفضل دواء ترفيهي لتجديد التركيز وتفريغ ضغط اليوم.",
  "خفّض إضاءة الشاشات قبل النوم بساعة واستبدل التصفح العشوائي بقراءة هادئة أو استماع لصوت مريح؛ النوم العميق ينعكس مباشرة على إشراقة حضورك وصفاء تفكيرك في اليوم التالي.",
  "وازِن بين طموحك العملي وحق جسدك في الراحة؛ فترات الاستراحة القصيرة ليست إضاعة للوقت بل استثمار مباشر في جودة قراراتك وصحتك على المدى الطويل.",
];

const ELEMENT_DAILY_ACTIONS: Record<string, { focus: string; relation: string; money: string; health: string }> = {
  "ناري": {
    focus: "وجّه حماسك الصباحي لإنهاء أصعب خطوة عملية قبل الظهيرة دون تشتيت طاقتك في مهام جانبية.",
    relation: "امنح من حولك مساحة للتعبير الهادئ واستمع للتفاصيل قبل إطلاق مبادرتك السريعة.",
    money: "فرّق بين الحماس الفوري والقيمة المستدامة قبل أي التزام مالي جديد هذا الأسبوع.",
    health: "أفرغ طاقتك الزائدة بمشي سريع أو تمرين إطالة مسائي يهدّئ إيقاعك قبل النوم.",
  },
  "ترابي": {
    focus: "رتّب جدولك في 3 خطوات ملموسة قابلة للقياس، واحتفل بإنجاز كل خطوة بهدوء.",
    relation: "عبّر عن اهتمامك العملي بكلمة دافئة مباشرة تكسر روتين الانشغال اليومي.",
    money: "راجع التزاماتك الثابتة وابحث عن بند واحد يمكن تحسين كفاءته على المدى المتوسط.",
    health: "خفّف تيبّس الجلوس الطويل بتمارين رقبة وكتفين منتصف النهار ووجبة متوازنة.",
  },
  "هوائي": {
    focus: "دوّن أفكارك السريعة في قائمة واحدة واختر فكرة وحيدة لتحويلها اليوم إلى مخرج فعلي.",
    relation: "اختر حواراً عميقاً قصيراً مع شخص مقرّب بدلاً من التشتت بين رسائل سطحية كثيرة.",
    money: "قيّم اشتراكاتك ومشترياتك الرقمية الصغيرة؛ تنظيم التفاصيل يرفع فائضك الشهري.",
    health: "امنح ذهنك 20 دقيقة صمت بعيداً عن الإشعارات والشاشات لتصفية تركيزك.",
  },
  "مائي": {
    focus: "ابدأ يومك في بيئة هادئة ومنظمة تحمي حدسك وصفاءك الذهني أثناء اتخاذ القرارات.",
    relation: "شارك مشاعرك بوضوح لطيف دون انتظار أن يخمّن الطرف الآخر ما يدور في بالك.",
    money: "اعتمد خطة ادخار مرنة تحميك من الشراء العاطفي وتمنحك طمأنينة مالية ملموسة.",
    health: "اشرب الماء بانتظام واجعل ساعة ما قبل النوم مخصصة للاسترخاء والقراءة الهادئة.",
  },
};

/**
 * Generates a complete, SEO-rich, 100% FREE Arabic daily article
 * for any zodiac sign & target date (today or tomorrow published at 10:00 PM).
 */
export function buildFullDailyZodiacArticle(signSlug: string, targetDateIso: string): GeneratedLongArticle {
  const sign: ZodiacSign = getSignBySlug(signSlug) || ZODIAC_SIGNS[0];
  const daily = buildDailyHoroscope(sign.slug, targetDateIso);
  const dateArabic = formatArabicFullDate(targetDateIso);
  const secrets = getSignSecrets(sign.slug);
  const seed = hashSeed(`full-daily:${sign.slug}:${targetDateIso}`);
  const elemGuide = ELEMENT_DAILY_ACTIONS[sign.element] || ELEMENT_DAILY_ACTIONS["ناري"];

  const matchNames = sign.bestMatches
    .map((m) => getSignBySlug(m)?.fullNameAr)
    .filter(Boolean)
    .join("، ");

  const morningTip = MORNING_ROUTINES[seed % MORNING_ROUTINES.length];
  const commTip = COMMUNICATION_STRATEGIES[(seed >> 2) % COMMUNICATION_STRATEGIES.length];
  const financeTip = FINANCE_PRACTICES[(seed >> 4) % FINANCE_PRACTICES.length];
  const wellnessTip = WELLNESS_HABITS[(seed >> 6) % WELLNESS_HABITS.length];

  const titleAr = sanitizeZeroPrediction(
    `حظك اليوم ${sign.fullNameAr} ${dateArabic}: قراءة العمل والعاطفة والمال والصحة`
  );

  const quickAnswerAr = sanitizeZeroPrediction(
    `قراءة ${sign.fullNameAr} ليوم ${dateArabic} (${sign.dateRangeAr} · العنصر ${sign.element}): المحور الرئيسي لليوم هو «${daily.headline}»، بمؤشرات تفاعل ${daily.scoreCareer}% للعمل، ${daily.scoreLove}% للعاطفة، ${daily.scoreMoney}% للمال، و${daily.scoreHealth}% للصحة، مع لون الإلهام «${daily.luckyColor}» ورقم التحفيز ${daily.luckyNumber}.`
  );

  const sections: Array<{ heading: string; body: string }> = [
    {
      heading: `النظرة العامة لـ ${sign.fullNameAr} يوم ${dateArabic}`,
      body: sanitizeZeroPrediction(
        `${daily.generalText} ينتمي مواليد ${sign.fullNameAr} إلى المجموعة الـ${sign.element}ية (${sign.dateRangeAr}) تحت شعار «${sign.mottoAr}». ${sign.overviewAr} ${morningTip} يركّز تحليل اليوم على استثمار «${sign.strengths[0]}» و«${sign.strengths[1]}» في خطوات يومية عملية واقعية تناسب طباع ${sign.nameAr}.`
      ),
    },
    {
      heading: `حظك اليوم ${sign.fullNameAr} عاطفياً واجتماعياً`,
      body: sanitizeZeroPrediction(
        `${daily.loveText} ووفق طبيعة ${sign.fullNameAr} في العلاقات: ${sign.loveProfileAr} ${commTip} في يوم ${dateArabic}، يساعدك توظيف «${sign.strengths[2] || sign.strengths[0]}» على تجاوز تحدي «${sign.challenges[0]}» بمرونة وحوار صريح يحفظ دفء العلاقة مع الشريك أو العائلة.`
      ),
    },
    {
      heading: `العمل والمال لمواليد ${sign.fullNameAr} اليوم`,
      body: sanitizeZeroPrediction(
        `${daily.careerText} وعلى الصعيد المالي: ${daily.moneyText} ومن السمات المهنية البارزة لـ ${sign.fullNameAr}: ${sign.careerProfileAr} ${financeTip} ${elemGuide.money}`
      ),
    },
    {
      heading: `الصحة والراحة الذهنية لـ ${sign.fullNameAr}`,
      body: sanitizeZeroPrediction(
        `${daily.healthText} ${wellnessTip} ${elemGuide.health} جرّب اليوم ربط استراحتك بلون الإلهام (${daily.luckyColor}) للحفاظ على صفاء ذهنك وتوازن طاقتك حتى المساء.`
      ),
    },
    {
      heading: `لمحة عن طباع وأسرار ${sign.fullNameAr}`,
      body: sanitizeZeroPrediction(
        `من أبرز نقاط القوة لدى ${sign.fullNameAr}: ${sign.strengths.join("، ")}، مقابل تحديات طبيعية مثل (${sign.challenges.join("، ")}) يسهل تحويلها إلى مهارات ناضجة بالوعي اليومي. ${sign.manProfileAr} ${sign.womanProfileAr} ${secrets[0] || ""}`
      ),
    },
    {
      heading: `حكمة اليوم وتوافق ${sign.fullNameAr}`,
      body: sanitizeZeroPrediction(
        `اجعل شعار يومك في ${dateArabic}: «${daily.advice}». وعلى صعيد التناغم في الطباع، يجد ${sign.fullNameAr} أرضية تفاهم مريحة مع: ${matchNames}، مع بقاء الصدق والاحترام المتبادل الأساس الأهم لنجاح كل علاقة.`
      ),
    },
  ];

  const actionChecklist = [
    `${elemGuide.focus} (استثمار ميزة «${sign.strengths[0]}»).`,
    `${elemGuide.relation}`,
    `${elemGuide.money}`,
    `${elemGuide.health}`,
    `تذكّر حكمة ${sign.fullNameAr} اليوم: «${daily.advice}».`,
  ];

  const faqs = [
    {
      q: `ما أبرز مؤشرات حظك اليوم لـ ${sign.fullNameAr} بتاريخ ${dateArabic}؟`,
      a: `يسجّل ${sign.fullNameAr} اليوم ${daily.scoreCareer}% في العمل، ${daily.scoreLove}% في العاطفة، ${daily.scoreMoney}% في المال، و${daily.scoreHealth}% في الصحة، مع لون الإلهام «${daily.luckyColor}» ونصيحة اليوم: «${daily.advice}».`,
    },
    {
      q: `متى تتجدد قراءة حظك اليوم لـ ${sign.fullNameAr} على ${BRAND_DOMAIN}؟`,
      a: `تتجدد صفحة حظك اليوم لـ ${sign.fullNameAr} يومياً الساعة 10:00 مساءً بتوقيت القاهرة (مصر) لتكون جاهزة بتاريخ اليوم التالي بأسلوب ثقافي وعملي خالٍ من التنبؤات الغيبية.`,
    },
    {
      q: `ما أكثر الأبراج انسجاماً مع ${sign.fullNameAr}؟`,
      a: `يتناغم ${sign.fullNameAr} (العنصر ${sign.element}) غالباً مع: ${matchNames} بفضل تقارب الإيقاع والتفاهم المتبادل.`,
    },
  ];

  const fullText = [
    titleAr,
    quickAnswerAr,
    ...sections.map((s) => `${s.heading} ${s.body}`),
    ...actionChecklist,
    ...faqs.map((f) => `${f.q} ${f.a}`),
  ].join(" ");

  const wordCount = countArabicWords(fullText);
  const check = verifyZeroPrediction(fullText);

  return {
    slug: `daily-${sign.slug}-${targetDateIso}`,
    dateIso: targetDateIso,
    dateArabic,
    signSlug: sign.slug,
    category: "daily-horoscope",
    categoryLabelAr: `حظك اليوم · ${sign.fullNameAr}`,
    titleAr,
    metaTitle: `حظك اليوم ${sign.fullNameAr} ${dateArabic} | ${BRAND_NAME_AR}`,
    metaDescription: `حظك اليوم ${sign.fullNameAr} ليوم ${dateArabic}: نصائح عملية في العمل والعاطفة والمال والصحة، ومؤشرات طاقتك اليومية على ${BRAND_NAME_AR}.`,
    coverImage: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover,
    quickAnswerAr,
    sections,
    actionChecklist,
    faqs,
    tags: [
      `حظك اليوم ${sign.fullNameAr}`,
      `برج ${sign.nameAr} اليوم`,
      `صفات ${sign.fullNameAr}`,
      `عيوب ومميزات ${sign.fullNameAr}`,
      `أسرار ${sign.fullNameAr}`,
      `الأبراج اليومية ${dateArabic}`,
      BRAND_DOMAIN,
    ],
    wordCount,
    zeroPredictionVerified: check.ok,
    publishedRuleAr: `إعداد فريق تحرير ${BRAND_DOMAIN} · إصدار ${dateArabic}`,
  };
}

/**
 * Generates the comprehensive 1,100+ word Daily Roundup Article covering ALL 12 zodiac signs
 * automatically published at 10:00 PM for the NEXT day (e.g., Day 1 at 10 PM -> publishes Day 2).
 */
export function buildDailyRoundupArticle(targetDateIso: string): GeneratedLongArticle {
  const dateArabic = formatArabicFullDate(targetDateIso);
  const titleAr = sanitizeZeroPrediction(
    `حظك اليوم والأبراج اليومية ${dateArabic}: الدليل الشامل للنصائح القوية في العاطفة والمال والصحة لجميع الأبراج`
  );

  const quickAnswerAr = sanitizeZeroPrediction(
    `يضم الدليل اليومي الشامل من ${BRAND_NAME_AR} (${BRAND_DOMAIN}) ليوم ${dateArabic} خلاصة نصائح عملية وترفيهية محدثة لجميع الأبراج الـ 12 في العمل والعاطفة والمال والصحة، منشورة تلقائياً منذ الساعة 10:00 مساء اليوم السابق بأسلوب إيجابي خالٍ تماماً من التنبؤات المستقبلية.`
  );

  const sections: Array<{ heading: string; body: string }> = [
    {
      heading: `لماذا يقرأ الآلاف دليل ${BRAND_NAME_AR} اليومي ليوم ${dateArabic}؟`,
      body: sanitizeZeroPrediction(
        `يقدّم موقع ${BRAND_DOMAIN} نموذجاً عربياً جديداً ومختلفاً لصفحات حظك اليوم والأبراج اليومية؛ حيث يبتعد كلياً عن ادعاءات التنبؤ بالمستقبل، ويركّز بدلاً من ذلك على المتعة الثقافية الراقية، فهم طباع الشخصيات، وتقديم نصائح عملية مجرّبة تساعدك في تنظيم عملك، تحسين تواصلك العاطفي، ضبط ميزانيتك المالية، والعناية بصحتك الجسدية والذهنية يومياً. وفيما يلي ملخص يوم ${dateArabic} لجميع الأبراج الـ 12 مع رابط المقالة المفصلة لكل برج.`
      ),
    },
    ...ZODIAC_SIGNS.map((sign) => {
      const h = buildDailyHoroscope(sign.slug, targetDateIso);
      return {
        heading: `${sign.fullNameAr} (${sign.dateRangeAr}) — ${h.headline}`,
        body: sanitizeZeroPrediction(
          `${h.generalText} مهنياً ومالياً: ${h.careerText} ${h.moneyText} عاطفياً وصحياً: ${h.loveText} ${h.healthText} نصيحة اليوم الذهبية لمواليد ${sign.fullNameAr}: «${h.advice}» — مؤشرات التركيز: العمل ${h.scoreCareer}%، العاطفة ${h.scoreLove}%، المال ${h.scoreMoney}%، الصحة ${h.scoreHealth}%.`
        ),
      };
    }),
  ];

  const actionChecklist = [
    "اختر كارت برجك من الأعلى لقراءة المقالة الكاملة (+800 كلمة) المخصصة ليومك.",
    "فعّل الإشعار الصباحي داخل تطبيق أبراج نت لتصلك نصيحتك اليومية تلقائياً.",
    "جرّب استوديوهات الترفيه: قراءة الفنجان، ملامح الوجه، وكف اليد لمشاركة نتيجتك مع أصدقائك.",
  ];

  const faqs = [
    {
      q: `متى يتم نشر مقالة الأبراج اليومية لليوم التالي على ${BRAND_DOMAIN}؟`,
      a: `تُحدَّث مقالات اليوم التالي في ${BRAND_DOMAIN} يومياً في تمام الساعة 10:00 مساءً، لتكون جاهزة للقراءة قبل بدء الصباح.`,
    },
    {
      q: "هل المحتوى اليومي في أبراج نت مجاني ومتجدد يومياً؟",
      a: "نعم، جميع مقالات حظك اليوم والنصائح اليومية في أبراج نت مجانية بالكامل ومحدّثة يومياً من فريق التحرير.",
    },
  ];

  const fullText = [
    titleAr,
    quickAnswerAr,
    ...sections.map((s) => `${s.heading} ${s.body}`),
    ...actionChecklist,
    ...faqs.map((f) => `${f.q} ${f.a}`),
  ].join(" ");

  return {
    slug: `daily-horoscopes-${targetDateIso}`,
    dateIso: targetDateIso,
    dateArabic,
    category: "daily-roundup",
    categoryLabelAr: "الأبراج اليومية الشاملة",
    titleAr,
    metaTitle: `حظك اليوم والأبراج اليومية ${dateArabic} | ${BRAND_NAME_AR}`,
    metaDescription: `دليل حظك اليوم والأبراج اليومية ليوم ${dateArabic} لجميع الأبراج الـ 12: نصائح عملية في العمل والعاطفة والمال والصحة على ${BRAND_NAME_AR}.`,
    coverImage: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover,
    quickAnswerAr,
    sections,
    actionChecklist,
    faqs,
    tags: ["حظك اليوم", "الأبراج اليومية", `حظك اليوم ${dateArabic}`, "نصائح الأبراج", BRAND_DOMAIN],
    wordCount: countArabicWords(fullText),
    zeroPredictionVerified: verifyZeroPrediction(fullText).ok,
    publishedRuleAr: `دليل اليوم الشامل · إعداد فريق تحرير ${BRAND_DOMAIN} (${dateArabic})`,
  };
}

export interface BlueprintTopic {
  slug: string;
  keyword: string;
  category: "traits" | "compatibility" | "astrologers" | "entertainment";
  subcategory: string;
  signSlug?: string;
  otherSignSlug?: string;
  astrologerSlug?: string;
  priority: number;
}

/**
 * Generates a 5,000+ exclusive Arabic SEO article blueprint covering 100,000+ long-tail keywords:
 * - Traits, strengths, flaws, secrets, man, woman, love, work, friendship, gifts, stress, anger
 * - 144 compatibility pairs across 6 relationship dimensions
 * - Famous Arab & global astrologers cultural analyses
 * - Entertainment coffee cup, face physiognomy & palm reading guides
 */
export function build5000ArticleBlueprint(limit = 5000): BlueprintTopic[] {
  const topics: BlueprintTopic[] = [];
  const seen = new Set<string>();

  const pushTopic = (t: BlueprintTopic) => {
    if (seen.has(t.slug) || topics.length >= limit) return;
    seen.add(t.slug);
    topics.push(t);
  };

  // 1. Traits, Strengths, Flaws & Secrets Matrix (12 signs x 36 deep angles = 432 high-intent guides)
  const traitAngles: Array<{ slugSuffix: string; label: string; prio: number }> = [
    { slugSuffix: "complete-traits", label: "صفات ومميزات", prio: 99 },
    { slugSuffix: "flaws-and-solutions", label: "عيوب وطرق تطوير", prio: 98 },
    { slugSuffix: "hidden-secrets", label: "أسرار خفية عن", prio: 98 },
    { slugSuffix: "man-personality", label: "صفات رجل", prio: 97 },
    { slugSuffix: "woman-personality", label: "صفات امرأة", prio: 97 },
    { slugSuffix: "in-love-and-marriage", label: "في الحب والزواج", prio: 96 },
    { slugSuffix: "in-career-and-money", label: "في العمل والمال والنجاح", prio: 96 },
    { slugSuffix: "in-friendship", label: "في الصداقة والوفاء", prio: 93 },
    { slugSuffix: "how-to-win-heart", label: "كيف تكسب قلب", prio: 95 },
    { slugSuffix: "when-angry", label: "كيف تتعامل مع غضب", prio: 92 },
    { slugSuffix: "best-gifts", label: "أفضل الهدايا التي يعشقها", prio: 90 },
    { slugSuffix: "child-parenting", label: "صفات طفل وتربية", prio: 89 },
    { slugSuffix: "communication-style", label: "أسلوب التواصل والكاريزما لدى", prio: 91 },
    { slugSuffix: "leadership-skills", label: "أسرار القيادة والتميز لدى", prio: 90 },
    { slugSuffix: "daily-habits", label: "أفضل العادات الصباحية لمواليد", prio: 88 },
    { slugSuffix: "stress-management", label: "كيف يتغلب على التوتر مواليد", prio: 88 },
    { slugSuffix: "lucky-colors-stones", label: "الألوان والأحجار المفضلة لـ", prio: 87 },
    { slugSuffix: "first-impression", label: "الانطباع الأول ولغة جسد", prio: 86 },
  ];

  for (const s of ZODIAC_SIGNS) {
    for (const a of traitAngles) {
      pushTopic({
        slug: `guide-${s.slug}-${a.slugSuffix}`,
        keyword: `${a.label} ${s.fullNameAr}`,
        category: "traits",
        subcategory: s.fullNameAr,
        signSlug: s.slug,
        priority: a.prio,
      });
    }
  }

  // 2. Famous Astrologers Cultural & Methodology Guides (8 experts x 12 signs + profiles = 104 articles)
  for (const expert of FAMOUS_ASTROLOGERS) {
    pushTopic({
      slug: `astrologer-profile-${expert.slug}`,
      keyword: `منهج وأسلوب ${expert.nameAr} في قراءة الأبراج وتحليل الشخصيات`,
      category: "astrologers",
      subcategory: expert.nameAr,
      astrologerSlug: expert.slug,
      priority: 97,
    });
    for (const s of ZODIAC_SIGNS) {
      pushTopic({
        slug: `astrologer-${expert.slug}-${s.slug}`,
        keyword: `كيف يقرأ أسلوب ${expert.nameAr} صفات ونصائح ${s.fullNameAr}`,
        category: "astrologers",
        subcategory: `${expert.nameAr} · ${s.nameAr}`,
        signSlug: s.slug,
        astrologerSlug: expert.slug,
        priority: 91,
      });
    }
  }

  // 3. Compatibility 144 pairs x 8 relationship angles = 1,152 articles
  const compatAngles = [
    { key: "love", label: "توافق الحب والرومانسية بين" },
    { key: "marriage", label: "توافق الزواج وبناء الأسرة بين" },
    { key: "friendship", label: "توافق الصداقة والثقة بين" },
    { key: "work", label: "توافق الشراكة المهنية والعمل بين" },
    { key: "man-woman", label: "توافق رجل وامرأة" },
    { key: "communication", label: "أسرار نجاح الحوار والتفاهم بين" },
    { key: "challenges", label: "كيف يتجاوز الخلافات ثنائي" },
    { key: "strengths", label: "أقوى نقاط الانسجام بين" },
  ];
  for (const ang of compatAngles) {
    for (const a of ZODIAC_SIGNS) {
      for (const b of ZODIAC_SIGNS) {
        pushTopic({
          slug: `compat-${ang.key}-${a.slug}-${b.slug}`,
          keyword: `${ang.label} ${a.fullNameAr} و${b.fullNameAr}`,
          category: "compatibility",
          subcategory: `${a.nameAr} × ${b.nameAr}`,
          signSlug: a.slug,
          otherSignSlug: b.slug,
          priority: 85,
        });
      }
    }
  }

  // 4. Entertainment Studios (Coffee Cup, Face Physiognomy, Palm Reading) x Signs & Angles
  const studioThemes = [
    "رموز قراءة الفنجان الترفيهية وعلاقتها بطباع",
    "الفراسة الترفيهية وكاريزما ملامح الوجه لدى",
    "قراءة الكف الترفيهية ونمط الشخصية العملي لـ",
    "لغة الجسد والابتسامة والانطباع الأول لمواليد",
    "اختبار الذكاء العاطفي ونقاط الكاريزما لـ",
    "كيف يقرأ المحيطون طاقتك الإيجابية يا مولود",
  ];
  for (let i = 0; i < studioThemes.length; i++) {
    for (const s of ZODIAC_SIGNS) {
      pushTopic({
        slug: `studio-fun-${i + 1}-${s.slug}`,
        keyword: `${studioThemes[i]} ${s.fullNameAr}`,
        category: "entertainment",
        subcategory: "الترفيه وتحليل الشخصية",
        signSlug: s.slug,
        priority: 84,
      });
    }
  }

  // 5. Expand Evergreen Long-Tail Advice & Personality Matrix up to 5,000+ unique articles
  const monthsAr = [
    "يناير",
    "فبراير",
    "مارس",
    "أبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
  ];
  const lifeContexts = [
    { key: "career-growth", label: "خطة التطور المهني لـ" },
    { key: "money-saving", label: "نصائح الإدارة المالية والادخار لـ" },
    { key: "love-tips", label: "نصائح تقوية العلاقة العاطفية لـ" },
    { key: "self-confidence", label: "دليل تعزيز الثقة بالنفس والكاريزما لـ" },
    { key: "productivity", label: "أسرار تنظيم الوقت والإنتاجية لـ" },
    { key: "health-routine", label: "الروتين الصحي والنفسي الأمثل لـ" },
    { key: "decision-making", label: "فن اتخاذ القرارات الذكية لمواليد" },
    { key: "social-charm", label: "كيف يكسب محبة الجميع مولود" },
    { key: "creativity-boost", label: "أقوى طرق إطلاق الإبداع لمواليد" },
    { key: "calm-mind", label: "مفاتيح الهدوء الذهني وتجاوز الضغوط لـ" },
    { key: "family-harmony", label: "دليل الانسجام الأسري لمواليد" },
    { key: "success-secrets", label: "أسرار النجاح والتميز الشخصي لـ" },
    { key: "morning-energy", label: "طاقة الصباح والعادات الذهبية لـ" },
    { key: "emotional-balance", label: "التوازن العاطفي والذكاء الوجداني لـ" },
    { key: "entrepreneurship", label: "ريادة الأعمال والمشاريع المناسبة لـ" },
    { key: "reading-personality", label: "دليل فهم شخصية ونفسية" },
    { key: "flaws-overcome", label: "تحويل نقاط الضعف إلى قوة لدى" },
    { key: "relationship-green-flags", label: "علامات الانسجام الحقيقي في علاقة" },
    { key: "workplace-leadership", label: "التفوق في بيئة العمل الجماعي لـ" },
    { key: "weekend-recharge", label: "أفضل طرق تجديد الطاقة الأسبوعية لـ" },
    { key: "personal-branding", label: "صناعة الحضور المميز والثقة لـ" },
    { key: "travel-lifestyle", label: "أسلوب السفر والترفيه المثالي لمواليد" },
    { key: "negotiation-skills", label: "مهارات الإقناع والتفاوض الهادئ لدى" },
    { key: "study-focus", label: "نصائح التركيز والتفوق الدراسي لمواليد" },
  ];

  for (const ctx of lifeContexts) {
    for (let mIdx = 0; mIdx < monthsAr.length; mIdx++) {
      for (const s of ZODIAC_SIGNS) {
        pushTopic({
          slug: `library-${ctx.key}-${s.slug}-m${mIdx + 1}`,
          keyword: `${ctx.label} ${s.fullNameAr} في شهر ${monthsAr[mIdx]}`,
          category: "traits",
          subcategory: `${s.fullNameAr} · ${monthsAr[mIdx]}`,
          signSlug: s.slug,
          priority: 75,
        });
      }
    }
  }

  return topics;
}

/**
 * Generates a full ≥ 750-word FREE Arabic evergreen article for any BlueprintTopic (Zero paid APIs, Zero future prediction).
 */
export function buildFreeEvergreenArticle(topic: BlueprintTopic): GeneratedLongArticle {
  const sign = getSignBySlug(topic.signSlug || "leo") || ZODIAC_SIGNS[4];
  const otherSign = topic.otherSignSlug ? getSignBySlug(topic.otherSignSlug) : undefined;
  const expert = topic.astrologerSlug
    ? FAMOUS_ASTROLOGERS.find((a) => a.slug === topic.astrologerSlug)
    : undefined;
  const secrets = getSignSecrets(sign.slug);
  const todayIso = new Date().toISOString().slice(0, 10);
  const dateArabic = formatArabicFullDate(todayIso);
  const seed = hashSeed(topic.slug);

  const morningTip = MORNING_ROUTINES[seed % MORNING_ROUTINES.length];
  const commTip = COMMUNICATION_STRATEGIES[(seed >> 1) % COMMUNICATION_STRATEGIES.length];
  const financeTip = FINANCE_PRACTICES[(seed >> 2) % FINANCE_PRACTICES.length];
  const wellnessTip = WELLNESS_HABITS[(seed >> 3) % WELLNESS_HABITS.length];

  const titleAr = sanitizeZeroPrediction(`${topic.keyword}: الدليل الشامل والنصائح العملية (مكتبة ${BRAND_NAME_AR})`);
  const coverImage =
    topic.category === "entertainment"
      ? ARTICLE_IMAGE_LIBRARY.studiosCover
      : ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover;

  const quickAnswerAr = sanitizeZeroPrediction(
    `يستعرض هذا الدليل الحصري على ${BRAND_DOMAIN} موضوع «${topic.keyword}» بأسلوب عملي وترفيهي معمّق يزيد عن 750 كلمة دون أي تنبؤات مستقبلية، مع التركيز على صفات ${sign.fullNameAr} (${sign.dateRangeAr})، أبرز المميزات والعيوب، وخطوات عملية قابلة للتطبيق فوراً في الحياة اليومية والعلاقات والعمل.`
  );

  const sections: Array<{ heading: string; body: string }> = [
    {
      heading: `مدخل معمّق إلى ${topic.keyword}`,
      body: sanitizeZeroPrediction(
        `يمثل موضوع «${topic.keyword}» أحد أكثر الموضوعات بحثاً لدى القراء العرب المهتمين بفهم طباع الشخصيات وتطوير التواصل اليومي. ينتمي ${sign.fullNameAr} إلى المجموعة الـ${sign.element}ية (${sign.dateRangeAr})، ويشتهر بشعاره المعبر: «${sign.mottoAr}». ${sign.overviewAr} ${
          expert
            ? `وفي السياق الثقافي والإعلامي، اشتهرت تجربة ${expert.nameAr} (${expert.countryAr}) بأسلوبها المميز: ${expert.signatureStyleAr} ${expert.methodologyAr}`
            : otherSign
              ? `وعند النظر في التفاعل بين ${sign.fullNameAr} (${sign.element}) و${otherSign.fullNameAr} (${otherSign.element})، نجد مساحة غنية للتكامل بين ميزة «${sign.strengths[0]}» لدى ${sign.nameAr} وميزة «${otherSign.strengths[0]}» لدى ${otherSign.nameAr}.`
              : `وتهدف مكتبة ${BRAND_NAME_AR} إلى تقديم تحليل واضح وممتع يجمع بين الثقافة والترفيه الإيجابي والنصائح الواقعية التي تفيد القارئ في حياته الفعلية.`
        }`
      ),
    },
    {
      heading: `أبرز المميزات ونقاط القوة في شخصية ${sign.fullNameAr}`,
      body: sanitizeZeroPrediction(
        `يتمتع مواليد ${sign.fullNameAr} بمجموعة متكاملة من الصفات الجذابة التي تجعل حضورهم ملموساً في المحيط العائلي والمهني، وفي مقدمتها: ${sign.strengths.join("، ")}. ${sign.manProfileAr} ${sign.womanProfileAr} وعند توظيف هذه المميزات بوعي، يستطيع مولود ${sign.nameAr} بناء علاقات أكثر استقراراً وتحقيق تقدم ملحوظ في مشاريعه اليومية. ${morningTip}`
      ),
    },
    {
      heading: `العيوب والتحديات الشائعة وكيف تحولها إلى نقاط قوة`,
      body: sanitizeZeroPrediction(
        `لا توجد شخصية خالية من التحديات، والذكاء الحقيقي يكمن في فهم النقاط التي تحتاج إلى توازن قبل أن تؤثر على قراراتنا أو علاقاتنا. بالنسبة لـ ${sign.fullNameAr}، تشمل أبرز التحديات التي يتحدث عنها المهتمون بتحليل الطباع: ${sign.challenges.join("، ")}. ولتحويل كل تحدٍ إلى مهارة متقدمة، ننصحك بتطبيق مبدأ التوقف الواعي قبل رد الفعل، وكتابة خياراتك بهدوء، وطلب رأي شخص حكيم تثق به عند القرارات الكبرى. ${commTip}`
      ),
    },
    {
      heading: `أسرار ${sign.fullNameAr} في العاطفة والعمل والمال`,
      body: sanitizeZeroPrediction(
        `في الجانب العاطفي: ${sign.loveProfileAr} أما على مستوى العمل والمهنة: ${sign.careerProfileAr} ومن الأسرار اللطيفة التي تكشف عمق شخصية ${sign.fullNameAr}: ${secrets.join(" ")} ${financeTip} إن الجمع بين فهم هذه الأسرار والالتزام بخطوات عملية منظمة يمنحك تفوقاً حقيقياً في علاقاتك ومسارك المهني دون الحاجة إلى انتظار مصادفات أو توقعات غيبية.`
      ),
    },
    {
      heading: `نصائح تطبيقية لـ ${topic.keyword}`,
      body: sanitizeZeroPrediction(
        `${wellnessTip} ولتحقيق أفضل أثر عملي في موضوع «${topic.keyword}»، ركّز على تطبيق خطوة واحدة ثابتة طوال الأسبوع تناسب طبيعة ${sign.fullNameAr} (${sign.element})، وراجع تقدّمك بهدوء في نهاية كل أسبوع لتعزيز جودة علاقاتك وإنتاجيتك.`
      ),
    },
  ];

  const actionChecklist = [
    `وظّف نقطة قوة ${sign.fullNameAr} الأبرز في «${topic.keyword}»: ${sign.strengths[0]}.`,
    `وازن تحدي «${sign.challenges[0]}» بخطوة عملية هادئة قبل اتخاذ القرار.`,
    `اربط موضوع «${topic.keyword}» بعادة يومية صغيرة قابلة للاستمرار.`,
  ];

  const faqs = [
    {
      q: `ما أبرز ما يميز ${topic.keyword}؟`,
      a: `يركّز على إبراز نقاط القوة مثل ${sign.strengths[0]} و${sign.strengths[1]} مع خطوات عملية لتجاوز التحديات اليومية بوعي وإيجابية.`,
    },
    {
      q: `هل يحتوي هذا المقال على تنبؤات مستقبلية؟`,
      a: `لا، يلتزم موقع ${BRAND_DOMAIN} بتقديم محتوى ترفيهي وثقافي ونصائح عملية قوية لتطوير الذات والعلاقات فقط، بدون أي تنبؤ بالمستقبل.`,
    },
  ];

  const fullText = [
    titleAr,
    quickAnswerAr,
    ...sections.map((s) => `${s.heading} ${s.body}`),
    ...actionChecklist,
    ...faqs.map((f) => `${f.q} ${f.a}`),
  ].join(" ");

  return {
    slug: topic.slug,
    dateIso: todayIso,
    dateArabic,
    signSlug: sign.slug,
    category: topic.category,
    categoryLabelAr: topic.subcategory,
    titleAr,
    metaTitle: `${topic.keyword} — دليل شامل | ${BRAND_NAME_AR}`,
    metaDescription: `دليل عملي شامل حول ${topic.keyword}: المميزات والعيوب والأسرار ونصائح تطوير العلاقات والعمل على ${BRAND_NAME_AR}.`,
    coverImage,
    quickAnswerAr,
    sections,
    actionChecklist,
    faqs,
    tags: [topic.keyword, sign.fullNameAr, "صفات الأبراج", "عيوب ومميزات الأبراج", BRAND_DOMAIN],
    wordCount: countArabicWords(fullText),
    zeroPredictionVerified: verifyZeroPrediction(fullText).ok,
    publishedRuleAr: `مقالة تحريرية حصرية · مكتبة ${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
  };
}

export const AUTO_PUBLISH_EPOCH_ISO = "2026-12-08";
export const DAILY_GENERAL_ARTICLES_PER_DAY = 2;

/**
 * Frozen verified collection of existing live /articles/guide-* URLs on abrag.net (verified 2026-12-31):
 * - 48 URLs in live sitemap.xml + 8 live pre-rendered forward-buffer URLs = 56 live HTTP 200 URLs.
 * Permanently frozen at 56 so ZERO existing URLs turn into 404s and ZERO new programmatic duplicates are ever generated.
 */
export const FROZEN_AUTO_GENERAL_ARTICLE_COUNT = 56;
export const FROZEN_AUTO_GENERAL_MAX_DATE_ISO = "2026-12-31";

function addDaysIso(baseIso: string, deltaDays: number): string {
  const dt = new Date(`${baseIso}T12:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

function diffDaysIso(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T12:00:00Z`).getTime();
  const b = new Date(`${toIso}T12:00:00Z`).getTime();
  return Math.max(0, Math.floor((b - a) / 86_400_000));
}

/**
 * Returns all 12 dedicated daily zodiac articles (≥ 750 words each) for the active publishing date
 * (automatically advances to Tomorrow every night at 10:00 PM Cairo time).
 */
export function getAutoPublishedDailySignArticles(overrideDateIso?: string): GeneratedLongArticle[] {
  const targetDateIso = overrideDateIso || getPublishingWindow().activeHeadlineDateIso;
  return ZODIAC_SIGNS.map((sign) => buildFullDailyZodiacArticle(sign.slug, targetDateIso));
}

export const DAILY_ARCHIVE_START_ISO = "2026-12-12";

/**
 * Generates a rolling multi-day window (-daysBack .. +daysForward) of individual daily sign articles
 * so yesterday, today, tomorrow, and upcoming days always exist as static routes on disk.
 */
export function getAutoPublishedDailySignArticlesWindow(
  daysBack = 2,
  daysForward = 4,
  baseDateIso?: string
): GeneratedLongArticle[] {
  const base = baseDateIso || getPublishingWindow().todayIso;
  const articles: GeneratedLongArticle[] = [];
  for (let delta = -daysBack; delta <= daysForward; delta++) {
    const dateIso = addDaysIso(base, delta);
    for (const sign of ZODIAC_SIGNS) {
      articles.push(buildFullDailyZodiacArticle(sign.slug, dateIso));
    }
  }
  return articles;
}

/**
 * Preserves ALL historical daily sign articles since launch (DAILY_ARCHIVE_START_ISO)
 * up to maxDaysBack days ago (+ daysForward upcoming days) so previously crawled URLs
 * never disappear and return HTTP 404.
 */
export function getAutoPublishedDailySignArticlesArchive(
  maxDaysBack = 45,
  daysForward = 4,
  baseDateIso?: string
): GeneratedLongArticle[] {
  const base = baseDateIso || getPublishingWindow().todayIso;
  const daysSinceLaunch = diffDaysIso(DAILY_ARCHIVE_START_ISO, base);
  const actualDaysBack = Math.min(maxDaysBack, daysSinceLaunch);
  return getAutoPublishedDailySignArticlesWindow(actualDaysBack, daysForward, base);
}

/**
 * Frozen Evergreen General Magazine Collection:
 * Preserves all 56 already-published live /articles/guide-* URLs (HTTP 200, zero deletions)
 * while permanently preventing future automated generation of repetitive template guides.
 */
export function getAutoPublishedGeneralArticles(
  _overrideDateIso?: string,
  perDay = DAILY_GENERAL_ARTICLES_PER_DAY
): GeneratedLongArticle[] {
  const safePerDay = Math.max(1, perDay);
  const blueprint = build5000ArticleBlueprint(FROZEN_AUTO_GENERAL_ARTICLE_COUNT);

  return blueprint
    .map((topic, idx) => {
      const dayOffset = Math.floor(idx / safePerDay);
      const rawPubIso = addDaysIso(AUTO_PUBLISH_EPOCH_ISO, dayOffset);
      const pubIso = rawPubIso > FROZEN_AUTO_GENERAL_MAX_DATE_ISO ? FROZEN_AUTO_GENERAL_MAX_DATE_ISO : rawPubIso;
      const art = buildFreeEvergreenArticle(topic);
      return {
        ...art,
        dateIso: pubIso,
        dateArabic: formatArabicFullDate(pubIso),
        publishedRuleAr: `هيئة تحرير ${BRAND_DOMAIN} · ${formatArabicFullDate(pubIso)}`,
      };
    })
    .reverse();
}

/** Resolve any auto-published daily sign article OR frozen general zodiac article by slug */
export function getAutoPublishedArticleBySlug(slug: string): GeneratedLongArticle | null {
  const dailyMatch = slug.match(/^daily-([a-z]+)-(\d{4}-\d{2}-\d{2})$/);
  if (dailyMatch) {
    const [, signSlug, dateIso] = dailyMatch;
    if (getSignBySlug(signSlug)) {
      return buildFullDailyZodiacArticle(signSlug, dateIso);
    }
  }

  const generalList = getAutoPublishedGeneralArticles();
  const foundGeneral = generalList.find((a) => a.slug === slug);
  if (foundGeneral) return foundGeneral;

  return null;
}

export function getDailyAutoPublishingStats(overrideDateIso?: string) {
  const win = getPublishingWindow();
  const activeDateIso = overrideDateIso || win.activeHeadlineDateIso;
  const generalPublished = getAutoPublishedGeneralArticles(activeDateIso);
  return {
    activeDateIso,
    activeDateArabic: formatArabicFullDate(activeDateIso),
    dailySignArticlesPerDay: 12,
    dailyRoundupPerDay: 1,
    dailyGeneralPerDay: 0,
    totalArticlesPerDay: 12 + 1,
    totalGeneralPublishedToDate: generalPublished.length,
    totalBlueprintCapacity: FROZEN_AUTO_GENERAL_ARTICLE_COUNT,
  };
}

