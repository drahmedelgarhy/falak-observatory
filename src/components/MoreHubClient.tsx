"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Brain,
  Calendar,
  ChevronLeft,
  Coffee,
  Compass,
  Crown,
  Eye,
  Flame,
  Hand,
  Heart,
  HeartHandshake,
  KeyRound,
  Layers,
  Moon,
  RotateCcw,
  ShieldAlert,
  Smile,
  Star,
  User,
  Users,
  Wind,
} from "lucide-react";
import { ZODIAC_SIGNS, getSignBySlug } from "@/data/zodiac";
import { getChineseZodiac, getRisingSign, getSunSignFromDate } from "@/lib/astronomy";
import { triggerHaptic } from "@/lib/native-bridge";
import { loadUserProfile } from "@/lib/user-store";
import { useFalakTheme } from "./ThemeProvider";
import { ZodiacIcon } from "./ZodiacIcon";
import { NativeAdSlot } from "./NativeAdSlot";
import { openCoinWalletModal, requestCoinOrAdUnlock } from "./CoinGateModal";
import { isUnlimitedVipUser } from "@/lib/coins-store";

type TestTab = "mbti" | "element" | "love";

const MBTI_QS = [
  { dim: "EI", q: "بعد يوم عمل مزدحم، كيف تستعيد طاقتك بشكل أسرع؟", a: "الحديث مع الأصدقاء والأجواء الحيوية", b: "الهدوء والاختلاء بنفسك بعض الوقت" },
  { dim: "EI", q: "عندما تدخل مكاناً جديداً لأول مرة، تميل غالباً إلى:", a: "المبادرة بالتعارف وفتح حوارات سريعة", b: "الملاحظة الهادئة والانضمام لدائرة صغيرة" },
  { dim: "SN", q: "عند التخطيط لهدف جديد، تركز أولاً على:", a: "الخطوات الواقعية والتفاصيل الملموسة الآن", b: "الرؤية الكبرى والاحتمالات المستقبلية" },
  { dim: "SN", q: "في قراءتك للأحداث اليومية، تنتبه أكثر إلى:", a: "الحقائق المباشرة والأرقام الواضحة", b: "الدلالات العميقة والروابط غير المباشرة" },
  { dim: "TF", q: "عند اتخاذ قرار مهم، المعيار الحاسم لديك هو:", a: "المنطق الموضوعي والمصلحة العملية", b: "القيم الإنسانية وأثر القرار على المشاعر" },
  { dim: "TF", q: "حين يطلب منك صديق رأيك في مشكلة، تبدأ عادةً بـ:", a: "تحليل السبب واقتراح حل عملي مباشر", b: "الاحتواء العاطفي والتعاطف قبل النصيحة" },
  { dim: "JP", q: "كيف تفضل تنظيم أسبوعك ومهامك؟", a: "جدول واضح وقائمة مهام محددة مسبقاً", b: "مرونة مفتوحة تتكيف مع مستجدات اليوم" },
  { dim: "JP", q: "عندما يرتبط عملك بموعد نهائي، غالباً ما:", a: "تنهيه مبكراً لتشعر بالاطمئنان والنظام", b: "تعمل بأعلى طاقة وإبداع مع اقتراب الموعد" },
] as const;

const MBTI_PROFILES: Record<string, { title: string; summary: string; tip: string }> = {
  INTJ: { title: "المخطط الاستراتيجي", summary: "رؤية طويلة المدى، استقلال فكري واضح، وقدرة عالية على بناء خطط متماسكة.", tip: "امنح تفاصيل التنفيذ اليومي مرونة بسيطة لتضاعف إنجازك." },
  INFJ: { title: "المستشار الملهم", summary: "عمق إنساني لافت، حدس صادق، وقدرة نادرة على فهم دوافع الآخرين بهدوء.", tip: "احمِ طاقتك بحدود واضحة ولا تحمل هموم الجميع وحدك." },
  ENTJ: { title: "القائد المنجز", summary: "حسم عملي، طموح عالٍ، ومهارة فطرية في تحويل الأفكار الكبرى إلى مشاريع حقيقية.", tip: "الإنصات السريع لفريقك يفتح لك زوايا ذهبية غير متوقعة." },
  ENFJ: { title: "الملهم الاجتماعي", summary: "كاريزما دافئة، ذكاء عاطفي مرتفع، وحضور يجمع الناس حول هدف مشترك.", tip: "خصّص وقتاً أسبوعياً لأهدافك الشخصية قبل التزامات الآخرين." },
  INTP: { title: "المحلل المبتكر", summary: "فضول معرفي عميق، تفكير منطقي أصيل، وشغف بفهم الأنظمة من جذورها.", tip: "حوّل فكرة واحدة كل أسبوع من التخطيط الذهني إلى خطوة عملية." },
  INFP: { title: "المبدع الأصيل", summary: "قيم صادقة، خيال ثري، ووفاء عميق لمن يشعر معهم بالأمان والصدق.", tip: "قسّم مشاريعك الإبداعية لمهام صغيرة من 20 دقيقة يومياً." },
  ENTP: { title: "المبتكر المحاور", summary: "سرعة بديهة، أفكار متجددة باستمرار، وقدرة رائعة على ابتكار حلول غير تقليدية.", tip: "اختر فكرة واحدة رابحة وأتمّها للنهاية قبل الانتقال للتالية." },
  ENFP: { title: "المبادر المتفائل", summary: "حماس معدٍ، دفء إنساني، ومرونة عالية في استكشاف الفرص والعلاقات.", tip: "تثبيت روتين صباحي بسيط يضبط إيقاعك ويحفظ تركيزك." },
  ISTJ: { title: "المنظّم الموثوق", summary: "انضباط عملي، التزام صارم بالكلمة، ودقة عالية في التفاصيل والمسؤوليات.", tip: "اسمح لنفسك بتجربة أسلوب جديد بين الحين والآخر لكسر الروتين." },
  ISFJ: { title: "الحامي المتفاني", summary: "هدوء دافئ، ذاكرة قوية للتفاصيل الإنسانية، ووفاء مخلص للأسرة والعمل.", tip: "عبّر بوضوح عمّا تحتاجه دون انتظار أن يخمن الآخرون." },
  ESTJ: { title: "المدير التنفيذي", summary: "وضوح مباشر، قيادة منظمة، وكفاءة عالية في ضبط الجودة والمواعيد.", tip: "الكلمة التقديرية البسيطة تضاعف ولاء وحماس من يعملون معك." },
  ESFJ: { title: "الراعي الاجتماعي", summary: "كرم في العطاء، اهتمام حقيقي بانسجام المحيطين، وروح تعاونية محبوبة.", tip: "لا تربط هدوءك النفسي بإرضاء كل الأشخاص في وقت واحد." },
  ISTP: { title: "العملي الماهر", summary: "هدوء تحت الضغط، براعة في حل المشكلات الفنية والعملية بسرعة وكفاءة.", tip: "مشاركة أفكارك مع المقربين تقوي روابطك دون فقدان استقلاليتك." },
  ISFP: { title: "الفنان الهادئ", summary: "ذوق جمالي رفيع، حساسية مرهفة للحظة الحاضرة، وطيبة هادئة بلا تكلّف.", tip: "ضع جدولاً مرناً لأهدافك طويلة المدى لتحفظ تقدمك الهادئ." },
  ESTP: { title: "المغامر السريع", summary: "جرأة عملية، حضور حيوي، وقدرة فائقة على اقتناص الفرص اللحظية.", tip: "دقيقتان من المراجعة قبل القرارات المالية الكبيرة تصنع فارقاً هائلاً." },
  ESFP: { title: "صانع البهجة", summary: "طاقة مشرقة، عفوية جذابة، وموهبة طبيعية في نشر التفاؤل والدفء.", tip: "خصص صندوقاً ثابتاً لأهدافك المستقبلية بجانب استمتاعك باللحظة." },
};

type ElementKey = "fire" | "earth" | "air" | "water";

const ELEMENT_QS: Array<{
  q: string;
  options: Array<{ label: string; el: ElementKey }>;
}> = [
  {
    q: "كيف تتصرف فور مواجهة تحدٍ مفاجئ في العمل؟",
    options: [
      { label: "أتحرك فوراً بحماس ومبادرة حاسمة", el: "fire" },
      { label: "أرتب الخطوات بهدوء وواقعية عملية", el: "earth" },
      { label: "أحلل الموقف ذهنياً وأطرح عدة بدائل", el: "air" },
      { label: "أستشعر الأبعاد الإنسانية وأتعامل بحدس هادئ", el: "water" },
    ],
  },
  {
    q: "ما البيئة التي تشعر فيها بأعلى إنتاجية وراحة؟",
    options: [
      { label: "مساحة مليئة بالتحدي والطموح والسرعة", el: "fire" },
      { label: "بيئة مستقرة واضحة القواعد والنتائج", el: "earth" },
      { label: "حوارات فكرية مفتوحة وتنوع في الأفكار", el: "air" },
      { label: "أجواء هادئة متناغمة يسودها الاحترام", el: "water" },
    ],
  },
  {
    q: "أكثر صفة يلاحظها المقربون في شخصيتك:",
    options: [
      { label: "الشجاعة والكاريزما وروح القيادة", el: "fire" },
      { label: "الوفاء والاعتمادية والاتزان العملي", el: "earth" },
      { label: "الذكاء الاجتماعي واللباقة وسرعة الفهم", el: "air" },
      { label: "عمق المشاعر والاحتواء والوفاء الصادق", el: "water" },
    ],
  },
  {
    q: "عندما تشعر بضغط نفسي، ما الذي يريحك أسرع؟",
    options: [
      { label: "ممارسة نشاط حركي أو إنجاز هدف سريع", el: "fire" },
      { label: "ترتيب المكان والنوم الجيد أو الطبيعة", el: "earth" },
      { label: "القراءة أو التحدث مع شخص يفهم أفكاري", el: "air" },
      { label: "الهدوء، صوت البحر أو المطر، والكتابة", el: "water" },
    ],
  },
  {
    q: "في العلاقات العاطفية والصداقات، تبحث أولاً عن:",
    options: [
      { label: "الشغف والصدق والوضوح المباشر", el: "fire" },
      { label: "الأمان والاستقرار والالتزام الفعلي", el: "earth" },
      { label: "التفاهم الفكري والمرح والحديث الممتع", el: "air" },
      { label: "الاحتواء العاطفي العميق والثقة المتبادلة", el: "water" },
    ],
  },
  {
    q: "أي وصف يعبر عن أسلوبك في اتخاذ القرارات؟",
    options: [
      { label: "جريء وحاسم ولا أحب التردد الطويل", el: "fire" },
      { label: "متأنٍ ومدروس على أساس النتائج المضمونة", el: "earth" },
      { label: "منطقي يقارن الإيجابيات والسلبيات بمرونة", el: "air" },
      { label: "حدسي يستمع لصوت القلب والراحة الداخلية", el: "water" },
    ],
  },
];

const ELEMENT_META: Record<ElementKey, { label: string; color: string; desc: string }> = {
  fire: { label: "العنصر الناري", color: "#d97706", desc: "طاقة قيادية مبادرة، ثقة عالية، وحماس يصنع الفرص ويلهم المحيطين." },
  earth: { label: "العنصر الترابي", color: "#059669", desc: "ثبات عملي، صبر ذكي، وقدرة نادرة على تحويل الأهداف إلى إنجاز مستدام." },
  air: { label: "العنصر الهوائي", color: "#1456d2", desc: "مرونة ذهنية، ذكاء تواصلي، وبراعة في قراءة الصورة الكاملة وابتكار الحلول." },
  water: { label: "العنصر المائي", color: "#4f46e5", desc: "ذكاء عاطفي عميق، حدس صادق، وقدرة دافئة على الاحتواء وبناء روابط متينة." },
};

type LoveKey = "words" | "time" | "acts" | "safety";

const LOVE_QS: Array<{
  q: string;
  options: Array<{ label: string; key: LoveKey }>;
}> = [
  {
    q: "ما أكثر تصرف يُشعرك بالتقدير الحقيقي من شريكك أو مقربيك؟",
    options: [
      { label: "كلمة تشجيع صادقة وتعبير واضح عن الامتنان", key: "words" },
      { label: "تخصيص وقت هادئ كامل للحديث والاهتمام دون تشتت", key: "time" },
      { label: "مساعدتك عملياً وتخفيف أعباء اليوم عنك", key: "acts" },
      { label: "الاحتواء الهادئ والوقوف بجانبك بثبات وقت التوتر", key: "safety" },
    ],
  },
  {
    q: "عندما تريد التعبير عن حبك لشخص غالٍ، ماذا تفعل تلقائياً؟",
    options: [
      { label: "أكتب أو أقول له كلاماً جميلاً يرفع معنوياته", key: "words" },
      { label: "أخطط لخروجة أو جلسة مخصصة نقضيها معاً", key: "time" },
      { label: "أنجز له أمراً مهماً أو أقدم له خدمة ملموسة", key: "acts" },
      { label: "أستمع له بعمق وأمنحه طمأنينة كاملة", key: "safety" },
    ],
  },
  {
    q: "أكثر ما يزعجك في أي علاقة قريبة هو:",
    options: [
      { label: "النقد الجارح أو البخل بالكلمة الطيبة", key: "words" },
      { label: "الانشغال الدائم بالهاتف وقلة الوقت المشترك", key: "time" },
      { label: "الوعود الكثيرة بدون أفعال واقعية مساندة", key: "acts" },
      { label: "البرود العاطفي أو التقلب المفاجئ في المعاملة", key: "safety" },
    ],
  },
  {
    q: "ما الذكرى التي تبقى في قلبك لأطول فترة؟",
    options: [
      { label: "رسالة صادقة أو جملة دعم قيلت في وقتها", key: "words" },
      { label: "جلسة حديث دافئة أو رحلة هادئة لا تُنسى", key: "time" },
      { label: "موقف عملي سندك فيه شخص دون أن تطلب", key: "acts" },
      { label: "شعورك بالأمان التام والقبول كما أنت", key: "safety" },
    ],
  },
  {
    q: "بعد خلاف بسيط، ما أسرع طريقة تعيد الصفاء لقلبك؟",
    options: [
      { label: "اعتذار واضح وكلمات محترمة تطيّب الخاطر", key: "words" },
      { label: "جلسة مصارحة هادئة نستمع فيها لبعضنا بتركيز", key: "time" },
      { label: "مبادرة عملية إيجابية تثبت حسن النية", key: "acts" },
      { label: "طمأنتك بأن العلاقة ثابتة ومكانتك محفوظة", key: "safety" },
    ],
  },
  {
    q: "في صداقاتك وعلاقاتك الطويلة، ما القاعدة الأهم لديك؟",
    options: [
      { label: "التقدير المتبادل والاحترام في أسلوب الكلام", key: "words" },
      { label: "الاستمرارية في التواصل ومشاركة اللحظات الحلوة", key: "time" },
      { label: "المواقف العملية وقت الشدة قبل الكلام", key: "acts" },
      { label: "الثقة المطلقة وحفظ الأسرار والاحتواء", key: "safety" },
    ],
  },
];

const LOVE_META: Record<LoveKey, { title: string; summary: string; advice: string }> = {
  words: {
    title: "لغة الكلمات الداعمة والتقدير اللفظي",
    summary: "تزدهر طاقتك العاطفية بالكلمة الصادقة والوضوح والتقدير المعلن، وتلمس بعمق صدق النبرة قبل التفاصيل.",
    advice: "شارك من تحب أن الكلمة اللطيفة الواضحة تعني لك الكثير وتختصر مسافات طويلة.",
  },
  time: {
    title: "لغة الوقت النوعي والاهتمام الكامل",
    summary: "أغلى ما يُقدَّم لك هو الحضور الحقيقي بلا تشتت، واللحظات الهادئة المشتركة التي تبني ذكريات دافئة.",
    advice: "احرص على تحديد موعد أسبوعي ثابت بلا هواتف مع المقربين لتجديد الدفء العاطفي.",
  },
  acts: {
    title: "لغة الأفعال العملية والمساندة الواقعية",
    summary: "تقيس صدق المشاعر بالمواقف الفعلية والالتزام، وترى أن المساندة اليومية هي أصدق صور المحبة.",
    advice: "قدّر أيضاً المبادرات اللفظية البسيطة من الآخرين، فقد تكون طريقتهم الخاصة في التعبير.",
  },
  safety: {
    title: "لغة الأمان والاحتواء العاطفي",
    summary: "يبحث قلبك أولاً عن الثبات والوضوح والسكينة؛ وحين تشعر بالأمان تمنح أعمق درجات الوفاء والعطاء.",
    advice: "عبّر بهدوء عمّا يمنحك الطمأنينة مبكراً في أي علاقة لبناء ثقة طويلة الأمد.",
  },
};

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, h) => {
  const period = h < 12 ? "صباحاً" : "مساءً";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { value: h, label: `${h12}:00 ${period}` };
});

export function MoreHubClient() {
  const { pinnedSign, setPinnedSign } = useFalakTheme();
  const [activeSlug, setActiveSlug] = useState<string>("leo");

  // Rising Sign & Chinese Calculator State
  const [birthDate, setBirthDate] = useState<string>("1995-08-12");
  const [birthHour, setBirthHour] = useState<number>(10);

  // Real Personality Tests State
  const [testTab, setTestTab] = useState<TestTab>("mbti");
  const [mbtiAns, setMbtiAns] = useState<Record<number, "a" | "b">>({});
  const [elAns, setElAns] = useState<Record<number, ElementKey>>({});
  const [loveAns, setLoveAns] = useState<Record<number, LoveKey>>({});
  const [unlockedTests, setUnlockedTests] = useState<Record<TestTab, boolean>>({
    mbti: false,
    element: false,
    love: false,
  });

  const handleUnlockTestResult = async (tab: TestTab, labelAr: string) => {
    void triggerHaptic("medium");
    const ok = await requestCoinOrAdUnlock(labelAr, "personality");
    if (ok) {
      setUnlockedTests((prev) => ({ ...prev, [tab]: true }));
    }
  };

  useEffect(() => {
    const p = loadUserProfile();
    setActiveSlug(pinnedSign || p.sunSignSlug || "leo");
    if (p.birthDate) setBirthDate(p.birthDate);
  }, [pinnedSign]);

  const activeSign = getSignBySlug(activeSlug) || ZODIAC_SIGNS[4];

  const chartResult = useMemo(() => {
    const parts = birthDate.split("-").map(Number);
    const y = parts[0] || 1995;
    const m = parts[1] || 8;
    const d = parts[2] || 12;
    const sun = getSunSignFromDate(m, d);
    const rising = getRisingSign(sun.index, birthHour, 2);
    const chinese = getChineseZodiac(y);
    const mmdd = `${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    return { sun, rising, chinese, mmdd };
  }, [birthDate, birthHour]);

  const mbtiResult = useMemo(() => {
    if (Object.keys(mbtiAns).length < MBTI_QS.length) return null;
    const pick = (i1: number, i2: number, a: string, b: string) =>
      (mbtiAns[i1] === "a" ? 1 : 0) + (mbtiAns[i2] === "a" ? 1 : 0) >= 1 ? a : b;
    const code =
      pick(0, 1, "E", "I") +
      pick(2, 3, "S", "N") +
      pick(4, 5, "T", "F") +
      pick(6, 7, "J", "P");
    return { code, ...(MBTI_PROFILES[code] || MBTI_PROFILES.INFJ) };
  }, [mbtiAns]);

  const elementResult = useMemo(() => {
    const total = Object.keys(elAns).length;
    if (total < ELEMENT_QS.length) return null;
    const counts: Record<ElementKey, number> = { fire: 0, earth: 0, air: 0, water: 0 };
    Object.values(elAns).forEach((k) => {
      counts[k] += 1;
    });
    const sorted = (Object.entries(counts) as Array<[ElementKey, number]>).sort(
      (a, b) => b[1] - a[1]
    );
    const topKey = sorted[0][0];
    return {
      topKey,
      meta: ELEMENT_META[topKey],
      pcts: (Object.keys(counts) as ElementKey[]).map((k) => ({
        key: k,
        label: ELEMENT_META[k].label,
        color: ELEMENT_META[k].color,
        pct: Math.round((counts[k] / total) * 100),
      })),
    };
  }, [elAns]);

  const loveResult = useMemo(() => {
    const total = Object.keys(loveAns).length;
    if (total < LOVE_QS.length) return null;
    const counts: Record<LoveKey, number> = { words: 0, time: 0, acts: 0, safety: 0 };
    Object.values(loveAns).forEach((k) => {
      counts[k] += 1;
    });
    const topKey = (Object.entries(counts) as Array<[LoveKey, number]>).sort(
      (a, b) => b[1] - a[1]
    )[0][0];
    return LOVE_META[topKey];
  }, [loveAns]);

  const handleSelectSign = (slug: string) => {
    void triggerHaptic("light");
    setActiveSlug(slug);
    setPinnedSign(slug);
  };

  return (
    <div className="more-hub-root">
      {/* 1. ZODIAC ENCYCLOPEDIA HUB: SECRETS, TRAITS, STRENGTHS, FLAWS, GENDER & DECANS */}
      <section className="more-section-card" aria-label="موسوعة أسرار وصفات الأبراج">
        <div className="more-card-head">
          <div className="more-card-title-row">
            <ZodiacIcon slug={activeSign.slug} size={22} variant="badge" />
            <div>
              <h2 className="more-card-heading">موسوعة {activeSign.fullNameAr} الكاملة</h2>
              <p className="more-card-sub">
                أسرار البرج، صفاته، مميزاته، عيوبه، الرجل والمرأة والعشريات
              </p>
            </div>
          </div>
          <Link href={`/horoscope/${activeSign.slug}`} className="more-card-link">
            الدليل الكامل ←
          </Link>
        </div>

        {/* 12-Sign Quick Switcher Strip */}
        <div className="more-signs-rail" role="listbox" aria-label="اختر برجاً لاستعراض موسوعته">
          {ZODIAC_SIGNS.map((s) => {
            const isActive = s.slug === activeSign.slug;
            return (
              <button
                key={s.slug}
                type="button"
                role="option"
                aria-selected={isActive}
                className={`more-sign-chip${isActive ? " is-active" : ""}`}
                onClick={() => handleSelectSign(s.slug)}
              >
                <ZodiacIcon slug={s.slug} size={14} variant="bare" />
                <span>{s.nameAr}</span>
              </button>
            );
          })}
        </div>

        {/* 6 Direct Encyclopedia Category Tiles */}
        <div className="more-grid-3x2">
          <Link
            href={`/horoscope/${activeSign.slug}#psychology-traits`}
            className="more-mini-tile"
          >
            <span className="celestial-tile-badge is-violet">
              <KeyRound size={19} />
            </span>
            <strong>أسرار الأبراج</strong>
            <span>الخبايا النفسية</span>
          </Link>

          <Link
            href={`/horoscope/${activeSign.slug}#identity-facts`}
            className="more-mini-tile"
          >
            <span className="celestial-tile-badge is-blue">
              <Eye size={19} />
            </span>
            <strong>صفات الأبراج</strong>
            <span>الطباع والهوية</span>
          </Link>

          <Link
            href={`/horoscope/${activeSign.slug}#psychology-traits`}
            className="more-mini-tile"
          >
            <span className="celestial-tile-badge is-emerald">
              <Star size={19} />
            </span>
            <strong>مميزات الأبراج</strong>
            <span>نقاط القوة</span>
          </Link>

          <Link
            href={`/horoscope/${activeSign.slug}#psychology-traits`}
            className="more-mini-tile"
          >
            <span className="celestial-tile-badge is-rose">
              <ShieldAlert size={19} />
            </span>
            <strong>عيوب الأبراج</strong>
            <span>التحديات والحلول</span>
          </Link>

          <Link
            href={`/horoscope/${activeSign.slug}#gender-profiles`}
            className="more-mini-tile"
          >
            <span className="celestial-tile-badge is-amber">
              <Users size={19} />
            </span>
            <strong>الرجل والمرأة</strong>
            <span>والطفل والعمل</span>
          </Link>

          <Link
            href={`/horoscope/${activeSign.slug}#decans`}
            className="more-mini-tile"
          >
            <span className="celestial-tile-badge is-cyan">
              <Award size={19} />
            </span>
            <strong>العشريات والمشاهير</strong>
            <span>فروق الـ 3 عشريات</span>
          </Link>
        </div>
      </section>

      {/* 2. INSTANT RISING SIGN (طالع الأبراج) + SUN + CHINESE + BIRTHDAY ARCHIVE */}
      <section className="more-section-card" id="rising-sign" aria-label="حاسبة طالع الأبراج">
        <div className="more-card-head">
          <div className="more-card-title-row">
            <span className="celestial-tile-badge is-blue">
              <Compass size={20} />
            </span>
            <div>
              <h2 className="more-card-heading">حاسبة طالع الأبراج والبرج الصيني</h2>
              <p className="more-card-sub">
                اكتشف برجك الشمسي والطالع الفلكي والبرج الصيني وشخصية يوم ميلادك
              </p>
            </div>
          </div>
        </div>

        <div className="more-rising-inputs">
          <label className="more-input-field">
            <span>تاريخ الميلاد</span>
            <input
              type="date"
              className="arch-input"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </label>
          <label className="more-input-field">
            <span>ساعة الميلاد التقريبية</span>
            <select
              className="arch-select"
              value={birthHour}
              onChange={(e) => setBirthHour(Number(e.target.value))}
            >
              {HOUR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="more-rising-results">
          <Link href={`/horoscope/${chartResult.sun.slug}`} className="more-result-box">
            <ZodiacIcon slug={chartResult.sun.slug} size={20} variant="badge" />
            <div>
              <span className="more-result-label">البرج الشمسي</span>
              <strong className="more-result-val">برج {chartResult.sun.nameAr}</strong>
            </div>
          </Link>

          <Link href={`/horoscope/${chartResult.rising.slug}`} className="more-result-box is-highlight">
            <ZodiacIcon slug={chartResult.rising.slug} size={20} variant="badge" />
            <div>
              <span className="more-result-label">البرج الطالع</span>
              <strong className="more-result-val">طالع {chartResult.rising.nameAr}</strong>
            </div>
          </Link>
        </div>

        <div className="more-chinese-strip">
          <div>
            <strong>
              البرج الصيني: {chartResult.chinese.animalAr} ({chartResult.chinese.elementAr})
            </strong>
            <span>{chartResult.chinese.traitSummaryAr}</span>
          </div>
          <Link href={`/birthdays/${chartResult.mmdd}`} className="more-birthday-btn">
            <Calendar size={14} />
            <span>مواليد يومك</span>
          </Link>
        </div>

        <Link href="/birth-chart" className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>
          <Compass size={16} />
          <span>افتح الخريطة الفلكية الكاملة 360° والبيوت الـ 12</span>
          <ArrowLeft size={15} />
        </Link>
      </section>

      {/* Native Ad #2 (Middle of More Hub) */}
      <NativeAdSlot slotKey="page-mid" size="small" />

      {/* 3. REAL INTERACTIVE PERSONALITY TESTS (MBTI · DOMINANT ELEMENT · LOVE LANGUAGE) */}
      <section
        className="more-section-card"
        id="personality-tests"
        aria-label="اختبارات حقيقية لتحليل الشخصية"
      >
        <div className="more-card-head">
          <div className="more-card-title-row">
            <span className="celestial-tile-badge is-violet">
              <Brain size={20} />
            </span>
            <div>
              <h2 className="more-card-heading">اختبارات حقيقية لتحليل الشخصية</h2>
              <p className="more-card-sub">
                3 اختبارات نفسية تفاعلية بنتيجة فورية دقيقة بدون إنترنت
              </p>
            </div>
          </div>
        </div>

        <div className="ios-segmented-wrap" style={{ marginBlock: "0.2rem 0.65rem" }}>
          <div className="ios-segmented-track" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={testTab === "mbti"}
              className={`ios-segmented-pill${testTab === "mbti" ? " is-active" : ""}`}
              onClick={() => {
                void triggerHaptic("light");
                setTestTab("mbti");
              }}
            >
              أنماط MBTI (16)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={testTab === "element"}
              className={`ios-segmented-pill${testTab === "element" ? " is-active" : ""}`}
              onClick={() => {
                void triggerHaptic("light");
                setTestTab("element");
              }}
            >
              عنصرك الطاغي
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={testTab === "love"}
              className={`ios-segmented-pill${testTab === "love" ? " is-active" : ""}`}
              onClick={() => {
                void triggerHaptic("light");
                setTestTab("love");
              }}
            >
              لغة الحب والعاطفة
            </button>
          </div>
        </div>

        {/* TEST 1: REAL MBTI 16 PERSONALITIES */}
        {testTab === "mbti" && (
          <div className="more-test-body">
            {mbtiResult ? (
              unlockedTests.mbti || isUnlimitedVipUser() ? (
                <div className="more-test-result-box">
                  <span className="more-test-badge">نتيجة اختبار MBTI الحقيقية</span>
                  <div className="more-test-code" dir="ltr">
                    {mbtiResult.code}
                  </div>
                  <strong className="more-test-res-title">{mbtiResult.title}</strong>
                  <p className="more-test-res-copy">{mbtiResult.summary}</p>
                  <p className="more-test-res-tip">نصيحة عملية: {mbtiResult.tip}</p>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => {
                      setMbtiAns({});
                      setUnlockedTests((p) => ({ ...p, mbti: false }));
                    }}
                  >
                    <RotateCcw size={14} />
                    <span>إعادة الاختبار</span>
                  </button>
                </div>
              ) : (
                <div className="natal-unlock-box">
                  <p>اكتملت إجاباتك الثمانية بنجاح! افتح نتيجتك الدقيقة في اختبار أنماط MBTI الـ 16 الآن.</p>
                  <button
                    type="button"
                    id="more-unlock-mbti-btn"
                    className="btn-primary"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => void handleUnlockTestResult("mbti", "نتيجة اختبار MBTI لتحليل الشخصية")}
                  >
                    <span>افتح نتيجتي الكاملة في اختبار MBTI</span>
                    <ArrowLeft size={15} />
                  </button>
                </div>
              )
            ) : (
              <div className="more-q-list">
                <div className="more-q-progress">
                  أجبت على {Object.keys(mbtiAns).length} من {MBTI_QS.length} أسئلة
                </div>
                {MBTI_QS.map((item, idx) => (
                  <div key={item.q} className="more-q-card">
                    <strong className="more-q-text">
                      {idx + 1}. {item.q}
                    </strong>
                    <div className="more-q-opts">
                      <button
                        type="button"
                        className={`mbti-option-btn${mbtiAns[idx] === "a" ? " is-selected" : ""}`}
                        onClick={() => {
                          void triggerHaptic("light");
                          setMbtiAns((p) => ({ ...p, [idx]: "a" }));
                        }}
                      >
                        {item.a}
                      </button>
                      <button
                        type="button"
                        className={`mbti-option-btn${mbtiAns[idx] === "b" ? " is-selected" : ""}`}
                        onClick={() => {
                          void triggerHaptic("light");
                          setMbtiAns((p) => ({ ...p, [idx]: "b" }));
                        }}
                      >
                        {item.b}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TEST 2: REAL DOMINANT ELEMENT TEST */}
        {testTab === "element" && (
          <div className="more-test-body">
            {elementResult ? (
              unlockedTests.element || isUnlimitedVipUser() ? (
                <div className="more-test-result-box">
                  <span className="more-test-badge">تحليل العنصر الطاغي على شخصيتك</span>
                  <strong
                    className="more-test-res-title"
                    style={{ color: elementResult.meta.color, fontSize: "1.2rem" }}
                  >
                    {elementResult.meta.label}
                  </strong>
                  <p className="more-test-res-copy">{elementResult.meta.desc}</p>
                  <div className="more-element-bars">
                    {elementResult.pcts.map((row) => (
                      <div key={row.key} className="more-el-bar-row">
                        <div className="more-el-bar-head">
                          <span>{row.label}</span>
                          <strong>{row.pct}%</strong>
                        </div>
                        <div className="ios-compat-bar-track">
                          <div
                            className="ios-compat-bar-fill"
                            style={{ width: `${row.pct}%`, background: row.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => {
                      setElAns({});
                      setUnlockedTests((p) => ({ ...p, element: false }));
                    }}
                  >
                    <RotateCcw size={14} />
                    <span>إعادة الاختبار</span>
                  </button>
                </div>
              ) : (
                <div className="natal-unlock-box">
                  <p>اكتملت إجاباتك بنجاح! افتح نسب العناصر الأربعة والعنصر الطاغي على شخصيتك الآن.</p>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => void handleUnlockTestResult("element", "نتيجة اختبار العنصر الطاغي")}
                  >
                    <span>افتح نتيجة العنصر الطاغي لشخصيتي</span>
                    <ArrowLeft size={15} />
                  </button>
                </div>
              )
            ) : (
              <div className="more-q-list">
                <div className="more-q-progress">
                  أجبت على {Object.keys(elAns).length} من {ELEMENT_QS.length} أسئلة
                </div>
                {ELEMENT_QS.map((item, idx) => (
                  <div key={item.q} className="more-q-card">
                    <strong className="more-q-text">
                      {idx + 1}. {item.q}
                    </strong>
                    <div className="more-q-opts">
                      {item.options.map((opt) => (
                        <button
                          key={opt.el}
                          type="button"
                          className={`mbti-option-btn${elAns[idx] === opt.el ? " is-selected" : ""}`}
                          onClick={() => {
                            void triggerHaptic("light");
                            setElAns((p) => ({ ...p, [idx]: opt.el }));
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TEST 3: REAL LOVE & EMOTIONAL LANGUAGE TEST */}
        {testTab === "love" && (
          <div className="more-test-body">
            {loveResult ? (
              unlockedTests.love || isUnlimitedVipUser() ? (
                <div className="more-test-result-box">
                  <span className="more-test-badge">نتيجة لغة الحب والتواصل العاطفي</span>
                  <strong className="more-test-res-title">{loveResult.title}</strong>
                  <p className="more-test-res-copy">{loveResult.summary}</p>
                  <p className="more-test-res-tip">نصيحة للعلاقات: {loveResult.advice}</p>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => {
                      setLoveAns({});
                      setUnlockedTests((p) => ({ ...p, love: false }));
                    }}
                  >
                    <RotateCcw size={14} />
                    <span>إعادة الاختبار</span>
                  </button>
                </div>
              ) : (
                <div className="natal-unlock-box">
                  <p>اكتملت إجاباتك بنجاح! افتح تحليل لغتك العاطفية الأساسية الآن.</p>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => void handleUnlockTestResult("love", "نتيجة اختبار لغة الحب والعاطفة")}
                  >
                    <span>افتح نتيجتي في اختبار لغة الحب</span>
                    <ArrowLeft size={15} />
                  </button>
                </div>
              )
            ) : (
              <div className="more-q-list">
                <div className="more-q-progress">
                  أجبت على {Object.keys(loveAns).length} من {LOVE_QS.length} أسئلة
                </div>
                {LOVE_QS.map((item, idx) => (
                  <div key={item.q} className="more-q-card">
                    <strong className="more-q-text">
                      {idx + 1}. {item.q}
                    </strong>
                    <div className="more-q-opts">
                      {item.options.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          className={`mbti-option-btn${loveAns[idx] === opt.key ? " is-selected" : ""}`}
                          onClick={() => {
                            void triggerHaptic("light");
                            setLoveAns((p) => ({ ...p, [idx]: opt.key }));
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. ALL PLATFORM STUDIOS, WELLNESS & ENCYCLOPEDIA DIRECTORY */}
      <section className="more-section-card" aria-label="جميع أقسام وخدمات أبراج نت">
        <div className="more-card-head">
          <div className="more-card-title-row">
            <span className="celestial-tile-badge is-amber">
              <Flame size={19} />
            </span>
            <div>
              <h2 className="more-card-heading">جميع أقسام واستوديوهات أبراج</h2>
              <p className="more-card-sub">وصول فوري لكل ميزة في المنصة من مكان واحد</p>
            </div>
          </div>
        </div>

        <div className="more-directory-list">
          {[
            { href: "/birth-chart", icon: Compass, tone: "is-blue", title: "الخريطة الفلكية الكاملة (360°)", sub: "دائرة الأبراج والبيوت الـ 12 والكواكب والزوايا" },
            { href: "/compatibility", icon: HeartHandshake, tone: "is-rose", title: "توافق الأبراج (144 ثنائياً)", sub: "الحب، الزواج، الصداقة، والعمل" },
            { href: "/coffee-reading", icon: Coffee, tone: "is-amber", title: "استوديو قراءة الفنجان", sub: "تحليل بصري فوري للرموز التراثية" },
            { href: "/face-reading", icon: Smile, tone: "is-blue", title: "استوديو تحليل ملامح الوجه", sub: "فراسة ثقافية ونصائح الكاريزما" },
            { href: "/palm-reading", icon: Hand, tone: "is-emerald", title: "استوديو قراءة كف اليد", sub: "قراءة ثقافية لخطوط الكف والطباع" },
            { href: "/dreams", icon: BookOpen, tone: "is-cyan", title: "موسوعة تفسير الأحلام", sub: "دلالات الرموز حسب ابن سيرين والنابلسي" },
            { href: "/sleep", icon: Moon, tone: "is-violet", title: "أصوات النوم العميق (58 صوتاً استوديو)", sub: "الغسالات، شعلة النار، بابور، ناي، أطفال + معاينة 5ث" },
            { href: "/wellness", icon: Wind, tone: "is-emerald", title: "التنفس، التركيز، المفكرة وبوصلة القرار", sub: "أدوات الهدوء النفسي وتطوير الذات" },
            { href: "/astrologers", icon: Award, tone: "is-amber", title: "موسوعة أشهر علماء الأبراج", sub: "ماغي فرح، كارمن شماس، عبير فؤاد والمزيد" },
            { href: "/articles", icon: Heart, tone: "is-rose", title: "مجلة أبراج والمقالات اليومية", sub: "تحديث يومي الساعة 10 مساءً بتوقيت القاهرة" },
            { href: "/tools#story-card", icon: Layers, tone: "is-blue", title: "استوديو بطاقة الستوري 3D", sub: "صمّم وشارك بطاقة برجك لإنستغرام وواتساب" },
            { href: "/community", icon: Users, tone: "is-violet", title: "مجتمع أبراج والريلز", sub: "تفاعل هادئ ومشاركات الأعضاء" },
            { href: "/profile", icon: User, tone: "is-cyan", title: "ملفي الشخصي والمحفوظات", sub: "مقالاتك المحفوظة، برجك، وإعدادات الحساب" },
            { href: "/vip", icon: Crown, tone: "is-amber", title: "عضوية أبراج VIP (بدون إعلانات)", sub: "فتح غير محدود للاستوديوهات وتجربة صافية" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="more-dir-row">
                <span className={`celestial-tile-badge ${item.tone} is-sm`}>
                  <Icon size={18} />
                </span>
                <div className="more-dir-copy">
                  <strong>{item.title}</strong>
                  <span>{item.sub}</span>
                </div>
                <ChevronLeft size={17} className="celestial-article-chevron" />
              </Link>
            );
          })}
        </div>
      </section>

      <div style={{ display: "flex", justifyContent: "center", gap: "0.6rem", flexWrap: "wrap", paddingTop: "0.25rem" }}>
        <button
          type="button"
          className="btn-outline btn-sm"
          onClick={() => openCoinWalletModal()}
        >
          <span>محفظة العملات (+15 عملة مجاناً)</span>
        </button>
        <Link href="/daily-horoscopes" className="btn-primary btn-sm">
          <span>تصفح حظك اليوم لكل الأبراج الـ 12</span>
          <ArrowLeft size={15} />
        </Link>
      </div>
    </div>
  );
}
