import { ZODIAC_SIGNS, ZodiacElement, ZodiacSign, getSignBySlug } from "./zodiac";

export interface CompatibilityReport {
  pairSlug: string;
  signA: ZodiacSign;
  signB: ZodiacSign;
  overallScore: number;
  loveScore: number;
  marriageScore: number;
  communicationScore: number;
  workScore: number;
  friendshipScore: number;
  harmonyTitleAr: string;
  summaryAr: string;
  loveAnalysisAr: string;
  marriageAnalysisAr: string;
  workAnalysisAr: string;
  strengthsAr: string[];
  challengesAr: string[];
  goldenAdviceAr: string;
  faqs: Array<{ q: string; a: string }>;
}

const ELEMENT_MATRIX: Record<ZodiacElement, Record<ZodiacElement, { base: number; dynamic: string; note: string }>> = {
  ناري: {
    ناري: {
      base: 88,
      dynamic: "شغف متقد وكاريزما مزدوجة",
      note: "اتحاد ناري يفيض بالحيوية والطموح والصدق المباشر، يحتاج فقط إلى إدارة التنافس وتبادل مساحة القيادة.",
    },
    هوائي: {
      base: 92,
      dynamic: "تناغم استثنائي وإلهام متجدد",
      note: "الهواء يغذي النار ويزيدها توهجاً؛ علاقة مليئة بالحوار الذكي والمغامرة والابتكار المستمر.",
    },
    ترابي: {
      base: 72,
      dynamic: "تكامل بين الجرأة والرصانة",
      note: "النار تجلب الرؤية والحماس، والتراب يبني الأساس المتين؛ حين يحترم كل طرف إيقاع الآخر تصبح شراكة لا تُهزم.",
    },
    مائي: {
      base: 70,
      dynamic: "جاذبية عميقة وتباين عاطفي",
      note: "لقاء الحماس الناري بالعمق المائي يصنع قصة مشوقة تحتاج إلى الصبر ولطف التعبير لتتحول إلى استقرار دائم.",
    },
  },
  ترابي: {
    ناري: {
      base: 72,
      dynamic: "تكامل بين الرصانة والمبادرة",
      note: "يمنح الطرف الترابي أماناً وواقعية لاندفاع الطرف الناري، مما يخلق شراكة ناجحة في الحياة والمشاريع.",
    },
    ترابي: {
      base: 91,
      dynamic: "استقرار راسخ وبناء طويل الأمد",
      note: "علاقة مبنية على الوفاء، الذوق الرفيع، والأهداف المشتركة؛ قادرة على بناء أسرة وثروة واستقرار نادر.",
    },
    مائي: {
      base: 93,
      dynamic: "أمان عاطفي وتكامل فطري عميق",
      note: "الماء يروي الأرض فتزهر؛ من أعمق وأهدأ الروابط الفلكية حيث يلتقي الاحتواء العاطفي بالمصداقية العملية.",
    },
    هوائي: {
      base: 74,
      dynamic: "حوار بين الواقعية والخيال الحر",
      note: "علاقة ثرية بالاختلاف البنّاء؛ التراب يرسّخ الأفكار والهواء يجدد الأفق ويكسر الروتين.",
    },
  },
  هوائي: {
    ناري: {
      base: 92,
      dynamic: "شرارة فكرية وحيوية لا تنطفئ",
      note: "توافق طبيعي رائع يجمع بين الذكاء السريع والشجاعة، ويجعل العلاقة صداقة وحباً ومغامرة في آنٍ واحد.",
    },
    هوائي: {
      base: 89,
      dynamic: "توأمة عقلية وحوار لا ينتهي",
      note: "انسجام فكري فائق، تفاهم سريع، واحترام عميق للحرية الشخصية؛ ينجح أكثر مع إضافة لمسات عاطفية دافئة.",
    },
    مائي: {
      base: 75,
      dynamic: "تقاطع الفكر الحر مع الحس المرهف",
      note: "علاقة شاعرية وتثقيفية حين يجمع الطرف الهوائي بين الذكاء والدفء، ويمنح الطرف المائي ثقة ومساحة.",
    },
    ترابي: {
      base: 74,
      dynamic: "توازن بين التجديد والتنظيم",
      note: "يتعلم كل طرف من الآخر كيف يوازن بين الخطة المحكمة والمرونة أمام متغيرات الحياة.",
    },
  },
  مائي: {
    مائي: {
      base: 90,
      dynamic: "تخاطر روحي وعمق وجداني نادر",
      note: "ترابط عاطفي يكاد يستغني عن الكلام؛ تفاهم فطري وحماية متبادلة تحتاج فقط إلى عدم المبالغة في الحساسية.",
    },
    ترابي: {
      base: 93,
      dynamic: "سكن روحي واستقرار متين",
      note: "أحد أقوى التوافقات في الزواج والأسرة؛ يجمع بين الحنان العميق والالتزام العملي الموثوق.",
    },
    هوائي: {
      base: 75,
      dynamic: "انسجام فني وحدس متبادل",
      note: "ينجذب المائي لبراعة الهوائي الفكرية، ويجد الهوائي في المائي عمقاً وجدانياً يثري تجربته الإنسانية.",
    },
    ناري: {
      base: 70,
      dynamic: "كيمياء قوية وتحدٍّ مثمر",
      note: "انجذاب مغناطيسي ملحوظ؛ سر نجاحه هو تحويل الاختلاف في التعبير العاطفي إلى تكامل لا صدام.",
    },
  },
};

function pairHash(a: string, b: string): number {
  const s = `${a}:${b}:synastry`;
  let h = 17;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) % 9973;
  }
  return h;
}

export function getCompatibilityReport(slugA: string, slugB: string): CompatibilityReport | null {
  const signA = getSignBySlug(slugA);
  const signB = getSignBySlug(slugB);
  if (!signA || !signB) return null;

  const matrix = ELEMENT_MATRIX[signA.element][signB.element];
  const h = pairHash(signA.slug, signB.slug);

  // Astrological angular aspect modifier (sextile 60° / trine 120° / opposition 180° / conjunction 0°)
  const diff = Math.abs(signA.index - signB.index);
  const dist = Math.min(diff, 12 - diff);
  let aspectBonus = 0;
  let aspectNoteAr = "";
  if (dist === 4) {
    aspectBonus = 4; // Trine (120°)
    aspectNoteAr = "تشكّل الزاوية الفلكية بين البرجين تثليثاً متناغماً (120°) يسهّل التفاهم الفطري دون تكلّف.";
  } else if (dist === 2) {
    aspectBonus = 3; // Sextile (60°)
    aspectNoteAr = "يجمع البرجين تسديس فلكي داعم (60°) يعزّز الصداقة والفرص المشتركة والتواصل المرن.";
  } else if (dist === 6) {
    aspectBonus = 2; // Opposition (180°) — magnetic polar opposites
    aspectNoteAr = "يقف البرجان في تقابل فلكي مغناطيسي (180°) يصنع انجذاباً قوياً وتكاملاً لافتاً حين يتحد الهدف.";
  } else if (dist === 0) {
    aspectBonus = 1; // Conjunction
    aspectNoteAr = "التطابق الكامل في البرج الشمسي يمنح فهماً فورياً للطباع والاحتياجات، مع ضرورة كسر الروتين بالتجدد.";
  } else if (dist === 3) {
    aspectBonus = -3; // Square (90°)
    aspectNoteAr = "تخلق زاوية التربيع (90°) تحدياً محفّزاً للنضج؛ العلاقة هنا لا تعرف الملل وتتطور بسرعة عبر الصراحة.";
  } else {
    aspectNoteAr = "تحمل العلاقة إيقاعاً خاصاً يعتمد على الفضول المتبادل واكتشاف عالم الطرف الآخر تدريجياً.";
  }

  const clamp = (n: number) => Math.max(58, Math.min(98, Math.round(n)));
  const overallScore = clamp(matrix.base + aspectBonus + ((h % 5) - 2));
  const loveScore = clamp(overallScore + ((h % 7) - 3));
  const marriageScore = clamp(overallScore + (signA.element === "ترابي" || signB.element === "ترابي" ? 4 : -1) + ((h % 5) - 2));
  const communicationScore = clamp(overallScore + (signA.element === "هوائي" || signB.element === "هوائي" ? 5 : 0) + (((h >> 2) % 6) - 3));
  const workScore = clamp(overallScore + 2 + (((h >> 3) % 6) - 3));
  const friendshipScore = clamp(overallScore + 3 + (((h >> 1) % 5) - 2));

  return {
    pairSlug: `${signA.slug}-${signB.slug}`,
    signA,
    signB,
    overallScore,
    loveScore,
    marriageScore,
    communicationScore,
    workScore,
    friendshipScore,
    harmonyTitleAr: matrix.dynamic,
    summaryAr: `يجمع لقاء ${signA.fullNameAr} (${signA.element}) و${signB.fullNameAr} (${signB.element}) بين ${matrix.dynamic}. ${matrix.note} ${aspectNoteAr}`,
    loveAnalysisAr: `على صعيد الحب والعاطفة، تصل الكيمياء بين ${signA.fullNameAr} و${signB.fullNameAr} إلى ${loveScore}%. ينجذب مولود ${signA.nameAr} إلى ${signB.strengths[0]} لدى ${signB.nameAr}، فيما يقدّر ${signB.nameAr} روح ${signA.strengths[1]} في شريكه. سر استمرار الشغف هو الحفاظ على الصراحة واللفتات الدافئة.`,
    marriageAnalysisAr: `في الزواج وتأسيس الأسرة (${marriageScore}%)، يمتلك الثنائي قدرة حقيقية على بناء بيت متوازن حين يتم توزيع المسؤوليات بوضوح وفق طبيعة كوكب ${signA.rulingPlanetAr} وكوكب ${signB.rulingPlanetAr}، مع الحرص على جلسات حوار أسبوعية هادئة.`,
    workAnalysisAr: `في الشراكة المهنية والمالية (${workScore}%)، يكمّل أسلوب ${signA.fullNameAr} قدرات ${signB.fullNameAr} بشكل لافت؛ حيث يجمعان بين الرؤية والتنفيذ، مما يجعلهما فريقاً قوياً في المشاريع الإبداعية والتجارية.`,
    strengthsAr: [
      `تقدير متبادل بين طاقة ${signA.element}ة وروح ${signB.element}ة`,
      `قدرة عالية على الدعم المعنوي في اللحظات المفصلية`,
      `نسبة انسجام متميزة في الصداقة والشراكة (${friendshipScore}%)`,
    ],
    challengesAr: [
      `الاختلاف في سرعة اتخاذ القرار بين ${signA.nameAr} و${signB.nameAr}`,
      `الحاجة إلى توازن مستمر بين المساحة الشخصية والالتزام العاطفي`,
      `تجنب تراكم العتاب الصامت عند اختلاف وجهات النظر`,
    ],
    goldenAdviceAr: `اجعلوا الاختلاف بين طباع ${signA.fullNameAr} و${signB.fullNameAr} مساحة للتكامل لا للمقارنة؛ عندما تمنحان بعضكما التقدير والوضوح تتحول هذه العلاقة إلى إحدى أجمل قصص النجاح الفلكي.`,
    faqs: [
      {
        q: `كم نسبة التوافق بين ${signA.fullNameAr} و${signB.fullNameAr} في الحب والزواج؟`,
        a: `تبلغ نسبة التوافق العام بين ${signA.fullNameAr} و${signB.fullNameAr} حوالي ${overallScore}%، مع توافق عاطفي يصل إلى ${loveScore}% وتوافق في الزواج والاستقرار الأسري بنسبة ${marriageScore}%.`,
      },
      {
        q: `هل تنجح العلاقة بين رجل ${signA.nameAr} وامرأة ${signB.nameAr}؟`,
        a: `نعم، تنجح العلاقة بوضوح حين يحترم رجل ${signA.nameAr} خصوصية وطباع امرأة ${signB.nameAr}، ويبادلان بعضهما الثقة والتقدير بعيداً عن العناد.`,
      },
      {
        q: `ما أكبر نقطة قوة تجمع ${signA.fullNameAr} مع ${signB.fullNameAr}؟`,
        a: `أقوى ما يجمعهما هو ${matrix.dynamic}، إلى جانب إمكانية بناء صداقة متينة بنسبة ${friendshipScore}% وشراكة مهنية ناجحة بنسبة ${workScore}%.`,
      },
    ],
  };
}

/** Returns all 144 compatibility pair slugs for static/dynamic SEO Sitemaps */
export function getAll144CompatibilityPairs(): Array<{ pairSlug: string; signA: string; signB: string }> {
  const pairs: Array<{ pairSlug: string; signA: string; signB: string }> = [];
  for (const a of ZODIAC_SIGNS) {
    for (const b of ZODIAC_SIGNS) {
      pairs.push({
        pairSlug: `${a.slug}-${b.slug}`,
        signA: a.slug,
        signB: b.slug,
      });
    }
  }
  return pairs;
}
