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

const LOVE_ANGLES = [
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `في الحب والمشاعر (${loveScore}%)، ينجذب ${a.nameAr} فوراً إلى ميزة «${b.strengths[0]}» لدى ${b.nameAr}، بينما يجد ${b.nameAr} في «${a.strengths[1]}» لدى شريكه الأمان والجاذبية. يكمن سر استمرار الشغف بينكما في المبادرات الصادقة وتقدير اللحظات اليومية البسيطة.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `تصل الكيمياء العاطفية بين ${a.fullNameAr} و${b.fullNameAr} إلى ${loveScore}%؛ حيث يمزج ${a.nameAr} بين طاقته الـ${a.element}ة وعفويته مع أسلوب ${b.nameAr} الـ${b.element}ي المميز في التعبير. وضوح المشاعر والإنصات المتبادل يحافظان على بريق العلاقة طويلاً.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `يمتلك لقاء ${a.nameAr} و${b.nameAr} في العاطفة (${loveScore}%) طابعاً متفرداً يقوم على الفضول والاحترام؛ فبينما يقدّم ${a.nameAr} «${a.strengths[0]}»، يبادله ${b.nameAr} بـ«${b.strengths[1]}»، ليصنعا علاقة متجددة بعيدة عن الفتور.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `يعتمد التجاذب العاطفي (${loveScore}%) بين ${a.fullNameAr} و${b.fullNameAr} على التوازن بين العفوية والاحتواء؛ حين يتجاوز الطرفان تحدّي «${a.challenges[0]}» بلباقة وتفهّم، تزهر الثقة وتصبح المودة أكثر عمقاً ودفئاً.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `في المشاعر والرومانسية (${loveScore}%)، تخلق طباع ${a.nameAr} تحت تأثير ${a.rulingPlanetAr} إيقاعاً مشوقاً مع ${b.nameAr} المرتبط بـ${b.rulingPlanetAr}. التعبير الهادئ عن التقدير وتجنّب العتاب المتأخر يضاعفان القرب الوجداني بينكما.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `تشير قراءة الانسجام العاطفي (${loveScore}%) إلى رابط يتغذّى على الحوار الصريح والذكريات المشتركة بين ${a.nameAr} و${b.nameAr}؛ فكل منهما يرى في شريكه جانباً مكملاً لشخصيته يزيده طمأنينة وشغفاً.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `تتجلى جاذبية ${a.fullNameAr} مع ${b.fullNameAr} عاطفياً (${loveScore}%) في احترام كل طرف لمساحة الآخر ومبادرته في الأوقات المهمة؛ مزيج «${a.strengths[2]}» و«${b.strengths[0]}» يبني مودة مستقرة ومرنة.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `يرتكز الحب بين ${a.nameAr} و${b.nameAr} (${loveScore}%) على الصدق العملي لا الوعود النظرية؛ فالتفاصيل الصغيرة مثل الوفاء بالمواعيد والدعم المعنوي تمنح العلاقة مناعة قوية ضد الخلافات العابرة.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `يميل قلب ${a.nameAr} نحو ${b.nameAr} بنسبة انسجام تبلغ ${loveScore}% بفضل التقاطع الإيجابي بين ذكاء التواصل والدفء الإنساني. الابتعاد عن فرض التوقعات المسبقة يمنح قصتكما نضجاً وإشراقاً مستمراً.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `تجمع العلاقة العاطفية (${loveScore}%) بين ${a.fullNameAr} و${b.fullNameAr} طاقة حيوية تتجدد بالسفر والاهتمامات المشتركة؛ عندما يوازن ${b.nameAr} أمام «${b.challenges[0]}» بهدوء، تصبح العلاقة مصدر إلهام حقيقي لكليهما.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `في عالم الحب (${loveScore}%)، يكتشف ${a.nameAr} و${b.nameAr} أن التفاهم لا يتطلب تطابقاً تاماً، بل مرونة في تقبّل اختلاف الطباع الـ${a.element}ة والـ${b.element}ة وتحويله إلى لغة حب ثرية وممتعة.`,
  (a: ZodiacSign, b: ZodiacSign, loveScore: number) =>
    `تحمل شراكة المشاعر بين ${a.nameAr} و${b.nameAr} (${loveScore}%) فرصة حقيقية للثبات والعمق متى اجتمع اللطف في الكلمة مع الوضوح في الأهداف العاطفية بعيداً عن الحساسية الزائدة.`,
];

const MARRIAGE_ANGLES = [
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `في الزواج وتأسيس الأسرة (${marriageScore}%)، يبني ${a.fullNameAr} و${b.fullNameAr} بيتاً متوازناً عبر توزيع الأدوار وفق نقاط القوة الفطرية لكل منهما وتخصيص جلسة حوار هادئة أسبوعياً.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `تحمل شراكة الحياة الزوجية (${marriageScore}%) بين ${a.nameAr} و${b.nameAr} فرصاً عالية للاستقرار المالي والعائلي حين يتفقان مبكراً على أولويات المنزل وأسلوب إدارة الميزانية بمرونة.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `على المدى الطويل وفي إطار الزواج (${marriageScore}%)، يتكامل صبر ${b.nameAr} مع مبادرة ${a.nameAr}؛ والسر الذهبي لإدارة البيت بنجاح هو حفظ خصوصية الحياة الزوجية وإشاعة روح التقدير اليومي.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `تستند الحياة الأسرية (${marriageScore}%) بين ${a.fullNameAr} و${b.fullNameAr} إلى الاحترام المتبادل تحت تأثير ${a.rulingPlanetAr} و${b.rulingPlanetAr}، مع أهمية إبقاء مساحة للترفيه وكسر الرتابة الأسرية.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `يميل الزواج بين ${a.nameAr} و${b.nameAr} (${marriageScore}%) إلى النمو التدريجي مع الزمن؛ فكل عام مشترك يعمّق الثقة ويعلمهما كيف يتجاوزان تحديات «${a.challenges[0]}» و«${b.challenges[0]}» بروح الفريق الواحد.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `في البيت المشترك والارتباط الرسمي (${marriageScore}%)، يجد ${a.nameAr} في ${b.nameAr} سنداً حقيقياً في القرارات المصيرية، بشرط تجنب تأجيل النقاشات التنظيمية والاعتماد على المصارحة اللطيفة.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `توفر العلاقة الزوجية بين ${a.fullNameAr} و${b.fullNameAr} (${marriageScore}%) بيئة دافئة وداعمة للأسرة بفضل اجتماع «${a.strengths[0]}» و«${b.strengths[2]}» مع القدرة على تنظيم المسؤوليات بوضوح.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `ينجح الزواج بين ${a.nameAr} و${b.nameAr} بنسبة ${marriageScore}% عندما يتحول الاختلاف في أسلوب الإنفاق أو التخطيط إلى تكامل مدروس يراعي الأمان المستقبلي وجودة الحياة اليومية معاً.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `في الارتباط طويل الأمد (${marriageScore}%)، يحتاج ${a.nameAr} و${b.nameAr} إلى التخطيط المسبق للقرارات العائلية الكبرى والابتعاد عن رد الفعل الفوري وقت الضغوط اليومية.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `يعزّز الزواج (${marriageScore}%) بين ${a.fullNameAr} و${b.fullNameAr} روح الشراكة والمسؤولية المشتركة، ولا سيما حين يحتفي الطرفان بالإنجازات الأسرية الصغيرة ويقدّران جهد بعضهما بوضوح.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `يمتلك ثنائي ${a.nameAr} و${b.nameAr} مقومات استقرار أسري تبلغ ${marriageScore}%، بفضل التناغم بين القيم المشتركة والمرونة في توزيع الالتزامات اليومية بين العمل والبيت.`,
  (a: ZodiacSign, b: ZodiacSign, marriageScore: number) =>
    `في الحياة الزوجية (${marriageScore}%)، يصنع ${a.nameAr} و${b.nameAr} توازناً مريحاً بين الجدية في بناء المستقبل والدفء العائلي عبر الاحترام الصادق والتواصل المستمر.`,
];

const WORK_ANGLES = [
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `في الشراكة المهنية والمالية (${workScore}%)، يجمع ${a.fullNameAr} و${b.fullNameAr} بين وضوح الرؤية ودقة التنفيذ، ما يؤهلهما لقيادة مشاريع ناجحة إذا وُضعت صلاحيات كل طرف مكتوبة منذ البداية.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `تصل فعالية التعاون العملي بين ${a.nameAr} و${b.nameAr} إلى ${workScore}%؛ إذ يتولّى «${a.strengths[0]}» دفع المشروع للأمام بينما تحمي «${b.strengths[1]}» جودة التفاصيل والنتائج النهائية.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `مهنياً ومالياً (${workScore}%)، يكمّل أسلوب ${a.nameAr} الـ${a.element}ي منهجية ${b.nameAr} الـ${b.element}ية في التخطيط والمتابعة، وهو ما يصنع فريق عمل مرناً قادراً على الابتكار والالتزام بالمواعيد.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `في المشاريع والأعمال (${workScore}%)، يبرع ثنائي ${a.nameAr} و${b.nameAr} حين يتقاسمان الملفات حسب الكفاءة لا التنافس؛ الشفافية في الأرقام وتقييم التقدم أسبوعياً تضمن أعلى عائد مهني.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `تتمتع الشراكة المهنية (${workScore}%) بين ${a.fullNameAr} و${b.fullNameAr} بقدرة ممتازة على حل المشكلات تحت الضغط، حيث تتوازن سرعة المبادرة مع الرؤية التحليلية العميقة.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `في بيئة العمل (${workScore}%)، يساعد التناغم بين مهارات الإقناع لدى ${a.nameAr} والانضباط التنظيمي لدى ${b.nameAr} على كسب ثقة العملاء وإبرام اتفاقات مثمرة ومستدامة.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `تشير مؤشرات العمل المشترك (${workScore}%) إلى انسجام لافت في المشاريع الإبداعية والتجارية بين ${a.nameAr} و${b.nameAr}، بشرط وضع جدول زمني واضح للمراجعات والتسليم.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `يمتلك ${a.fullNameAr} مع ${b.fullNameAr} كيمياء إنتاجية قوية (${workScore}%) تقوم على تبادل الخبرات وسرعة الفهم؛ استثمار هذا التفاهم في مشروع محدد الأهداف يحقق نمواً ملموساً.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `في التعاون الإداري أو التجاري (${workScore}%)، يُنصح ${a.nameAr} و${b.nameAr} بتحديد أهداف قصيرة قابلة للقياس، حتى يتحول الحماس المشترك إلى أرباح وإنجازات ثابتة.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `تُظهر شراكة العمل (${workScore}%) بين ${a.nameAr} و${b.nameAr} مرونة عالية في التعامل مع متغيرات السوق، إذ يدعم كل منهما نقاط ضعف الآخر بتكامل احترافي واضح.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `على صعيد العمل والمشاريع (${workScore}%)، يجلب ${a.nameAr} الأفكار المتجددة ويجلب ${b.nameAr} الاستمرارية والتركيز، ما يخلق معادلة متوازنة للنجاح المستمر.`,
  (a: ZodiacSign, b: ZodiacSign, workScore: number) =>
    `تنجح الزمالة المهنية بين ${a.nameAr} و${b.nameAr} (${workScore}%) عبر وضوح التوقعات وتبادل التقدير، ما يرفع الروح المعنوية ويضاعف جودة المخرجات المشتركة.`,
];

const ADVICE_ANGLES = [
  (a: ZodiacSign, b: ZodiacSign) =>
    `اجعلوا الاختلاف بين طباع ${a.fullNameAr} و${b.fullNameAr} مساحة للتكامل لا للمقارنة؛ التقدير الصادق والوضوح يحوّلان هذه العلاقة إلى شراكة مريحة ومثمرة.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `التزموا بقاعدة «الاستماع أولاً» عند أي اختلاف في وجهات النظر بين ${a.nameAr} و${b.nameAr}؛ فالفهم الهادئ يختصر المسافات ويحفظ الود دائماً.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `تذكّروا أن كسر الروتين بلفتة لطيفة أو هدف مشترك متجدد هو أفضل وقود يحافظ على حيوية التوافق بين ${a.nameAr} و${b.nameAr}.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `امنحوا علاقة ${a.fullNameAr} و${b.fullNameAr} الوقت الكافي للنضج والتفاهم، ولا تجعلوا التسرّع اللحظي يحجب ما بينكما من نقاط قوة مشتركة.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `وازنوا بين الاستقلالية الشخصية والوقت المشترك؛ فكلما شعر ${a.nameAr} و${b.nameAr} بالأمان والحرية معاً ازداد تعلقكما واحترامكما.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `ركزوا على إبراز أجمل ما في شخصيتكما — مثل «${a.strengths[0]}» و«${b.strengths[0]}» — بدلاً من الوقوف طويلاً أمام الصغائر العابرة.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `الصراحة المهذبة في توقيتها الصحيح هي الدرع الحقيقي لنجاح علاقة ${a.nameAr} و${b.nameAr} في الحب والأسرة والعمل.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `احتفلوا بالإنجازات الصغيرة معاً واحفظوا الوعود اليومية البسيطة؛ الثقة بين ${a.nameAr} و${b.nameAr} تُبنى في التفاصيل الهادئة.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `عند احتدام أي نقاش، خذوا استراحة قصيرة ثم عودوا بروح الفريق؛ نجاح ${a.nameAr} مع ${b.nameAr} يقوم على التعاون لا الغلبة.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `تعلّموا لغة التقدير التي يفضلها الطرف الآخر؛ حين يلتقي اهتمام ${a.nameAr} بوفاء ${b.nameAr} تزدهر العلاقة وتنعم بالسكينة.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `اجعلوا التخطيط المشترك للمستقبل مصحوباً بالمرونة وحسن الظن، وستجدان في هذه العلاقة سنداً حقيقياً في كل المراحل.`,
  (a: ZodiacSign, b: ZodiacSign) =>
    `الحوار الأسبوعي الصريح الخالي من اللوم كفيل بجعل علاقة ${a.fullNameAr} و${b.fullNameAr} نموذجاً في التفاهم والاحترام المتبادل.`,
];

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

  const angleIdx = (signA.index * 5 + signB.index * 7) % 12;
  const marriageIdx = (signA.index * 7 + signB.index * 3 + 2) % 12;
  const workIdx = (signA.index * 11 + signB.index * 5 + 4) % 12;
  const adviceIdx = (signA.index * 3 + signB.index * 11 + 1) % 12;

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
    loveAnalysisAr: LOVE_ANGLES[angleIdx](signA, signB, loveScore),
    marriageAnalysisAr: MARRIAGE_ANGLES[marriageIdx](signA, signB, marriageScore),
    workAnalysisAr: WORK_ANGLES[workIdx](signA, signB, workScore),
    strengthsAr: [
      `تقدير متبادل بين طاقة ${signA.element}ة (${signA.strengths[angleIdx % signA.strengths.length]}) وروح ${signB.element}ة (${signB.strengths[marriageIdx % signB.strengths.length]})`,
      `قدرة عالية على الدعم المعنوي وتجاوز ${signA.challenges[0]} و${signB.challenges[0]}`,
      `نسبة انسجام متميزة في التواصل (${communicationScore}%) والصداقة والشراكة (${friendshipScore}%)`,
    ],
    challengesAr: [
      `الاختلاف في سرعة اتخاذ القرار بين ${signA.nameAr} و${signB.nameAr}`,
      `الحاجة إلى توازن مستمر بين المساحة الشخصية والالتزام العاطفي`,
      `تجنب تراكم العتاب الصامت عند اختلاف وجهات النظر`,
    ],
    goldenAdviceAr: ADVICE_ANGLES[adviceIdx](signA, signB),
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
