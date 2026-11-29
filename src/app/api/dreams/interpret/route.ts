import { NextRequest, NextResponse } from "next/server";
import { normalizeArabic } from "@/lib/astronomy";
import { DREAM_ENTRIES } from "@/data/dreams";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      dreamText?: string;
      status?: "single" | "married" | "pregnant" | "man";
      feeling?: "calm" | "anxious" | "curious";
    };

    const dreamText = (body.dreamText || "").trim();
    if (dreamText.length < 6) {
      return NextResponse.json(
        { error: "يرجى كتابة تفاصيل حلمك بجملة واضحة على الأقل لتقديم قراءة دقيقة." },
        { status: 400 }
      );
    }

    const status = body.status || "single";
    const feeling = body.feeling || "curious";
    const norm = normalizeArabic(dreamText);

    // Match symbols directly against our scholarly encyclopedia (supporting indefinite/definite Arabic stems)
    const matched = DREAM_ENTRIES.filter((entry) =>
      entry.keywords.some((kw) => {
        const kwNorm = normalizeArabic(kw);
        const stem = kwNorm.startsWith("ال") && kwNorm.length > 4 ? kwNorm.slice(2) : kwNorm;
        return norm.includes(kwNorm) || (stem.length >= 3 && norm.includes(stem));
      })
    ).slice(0, 4);

    // Optional live Gemini AI enhancement when GEMINI_API_KEY is configured
    if (process.env.GEMINI_API_KEY) {
      try {
        const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
        const statusAr =
          status === "single" ? "أعزب/عزباء" : status === "married" ? "متزوج/متزوجة" : status === "pregnant" ? "حامل" : "رجل";
        const prompt = `فسّر هذا الحلم بأسلوب عربي فصيح متزن ومطمئن يجمع بين التراث (ابن سيرين والنابلسي) وعلم النفس الحديث.
الحلم: "${dreamText}"
الحالة الاجتماعية: ${statusAr}
أرجع JSON فقط بهذه المفاتيح:
{
  "headlineAr": "عنوان موجز للدلالة الرئيسية",
  "traditionalSummaryAr": "قراءة تراثية متزنة ومبشرة في 3 جمل",
  "psychologicalSummaryAr": "قراءة نفسية معاصرة في جملتين",
  "stateSpecificNoteAr": "دلالة مخصصة لحالة الرائي في جملتين",
  "adviceAr": "نصيحة عملية هادئة في جملة واحدة"
}`;
        const aiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
            }),
          }
        );
        if (aiRes.ok) {
          const json = (await aiRes.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const parsed = JSON.parse(json.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
          if (parsed.headlineAr && parsed.traditionalSummaryAr) {
            return NextResponse.json({
              provider: "gemini_ai",
              ...parsed,
              matchedSymbols: matched.map((m) => ({
                slug: m.slug,
                symbolAr: m.symbolAr,
                titleAr: m.titleAr,
              })),
              disclaimerAr: "تفسير الأحلام اجتهاد ثقافي ونفسي للاستئناس والتفاؤل ولا يُبنى عليه حكم قطعي.",
            });
          }
        }
      } catch {
        // Fallback seamlessly to scholarly local engine
      }
    }

    const statusField = (entry: (typeof DREAM_ENTRIES)[number]) => {
      if (status === "married") return entry.forMarriedAr;
      if (status === "pregnant") return entry.forPregnantAr;
      if (status === "man") return entry.forManAr;
      return entry.forSingleAr;
    };

    const feelingNote =
      feeling === "calm"
        ? "شعورك بالطمأنينة داخل الحلم يرجّح بقوة وجه البشارة والانفراج القريب."
        : feeling === "anxious"
          ? "القلق المصاحب للحلم يعكس غالباً تفريغاً لضغط يومي عابر، ويدعوك لتهدئة إيقاعك والتركيز على أولوياتك."
          : "صفاء تفاصيل الرؤيا يشير إلى رسالة وعي داخلية تساعدك على اتخاذ قرار متزن في المرحلة القادمة.";

    if (matched.length > 0) {
      const primary = matched[0];
      const symbolsList = matched.map((m) => m.symbolAr).join("، ");
      return NextResponse.json({
        provider: "scholarly_engine",
        headlineAr: `دلالات رموز (${symbolsList}) في حلمك`,
        traditionalSummaryAr: `${primary.ibnSirinAr} ${matched[1] ? `كما يضيف رمز ${matched[1].symbolAr}: ${matched[1].nabulsiAr}` : primary.nabulsiAr}`,
        psychologicalSummaryAr: `${primary.psychologyAr} ${feelingNote}`,
        stateSpecificNoteAr: statusField(primary),
        adviceAr: "استبشر بالخير ودوّن أهم التفاصيل الإيجابية التي لاحظتها، وابدأ خطواتك القادمة بوضوح وهدوء.",
        matchedSymbols: matched.map((m) => ({
          slug: m.slug,
          symbolAr: m.symbolAr,
          titleAr: m.titleAr,
        })),
        disclaimerAr: "تفسير الأحلام اجتهاد ثقافي ونفسي للاستئناس والتفاؤل ولا يُبنى عليه حكم قطعي.",
      });
    }

    return NextResponse.json({
      provider: "scholarly_engine",
      headlineAr: "قراءة رمزية ونفسية شاملة لحلمك",
      traditionalSummaryAr: `تشير تفاصيل حلمك إلى مرحلة انتقال وتجدد في الوعي والأولويات؛ ففي قواعد ابن سيرين والنابلسي يُحمل كل حلم خالٍ من الأذى على وجه البشارة، وتيسير الأمور، وانفراج ما كان يشغل البال مؤخراً.`,
      psychologicalSummaryAr: `يعكس هذا المشهد في اللاوعي محاولة عقلك لترتيب تجارب الأيام الأخيرة والبحث عن مساحة أوسع للطمأنينة والوضوح. ${feelingNote}`,
      stateSpecificNoteAr:
        status === "single"
          ? "في مرحلتك الحالية، يميل الحلم إلى التمهيد لبداية جديدة موفقة سواء على الصعيد المهني أو العاطفي."
          : status === "married"
            ? "يعكس الحلم حرصك العميق على الاستقرار العائلي ويبشّر بصفاء وهدوء متصاعد داخل البيت."
            : status === "pregnant"
              ? "يعبر الحلم عن ترقب طبيعي جميل، ويحمل طمأنينة ويسراً للمرحلة المقبلة بإذن الله."
              : "يرتبط الحلم غالباً بطموح عملي ومسؤولية قادمة تنجح في إدارتها بحكمة وثبات.",
      adviceAr: "يمكنك أيضاً البحث في موسوعة الأحلام أدناه بأهم كلمة بارزة في حلمك لاستعراض المقارنات التراثية الكاملة.",
      matchedSymbols: DREAM_ENTRIES.slice(0, 3).map((m) => ({
        slug: m.slug,
        symbolAr: m.symbolAr,
        titleAr: m.titleAr,
      })),
      disclaimerAr: "تفسير الأحلام اجتهاد ثقافي ونفسي للاستئناس والتفاؤل ولا يُبنى عليه حكم قطعي.",
    });
  } catch {
    return NextResponse.json({ error: "حدث خطأ أثناء تحليل الحلم." }, { status: 500 });
  }
}
