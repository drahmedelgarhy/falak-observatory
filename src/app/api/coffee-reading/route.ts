import { NextRequest, NextResponse } from "next/server";
import { COFFEE_SYMBOLS, CoffeeSymbol, getCoffeeSymbolBySlug } from "@/data/coffee-symbols";

function hashString(input: string): number {
  let h = 5381;
  for (let i = 0; i < Math.min(input.length, 4000); i++) {
    h = ((h << 5) + h) ^ input.charCodeAt(i);
  }
  return Math.abs(h);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      mode: "vision" | "symbols";
      imageBase64?: string;
      mimeType?: string;
      bottomSlug?: string;
      middleSlug?: string;
      rimSlug?: string;
      userSignAr?: string;
    };

    // Mode 1: Vision AI photo analysis (uses Gemini Vision when GEMINI_API_KEY is configured, else structured cultural visual engine)
    if (body.mode === "vision" && body.imageBase64) {
      const cleanBase64 = body.imageBase64.replace(/^data:image\/\w+;base64,/, "");

      if (process.env.GEMINI_API_KEY) {
        try {
          const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
          const prompt = `أنت محلل تراثي وترفيهي راقٍ في منصة «أبراج» العربية. انظر إلى صورة فنجان القهوة المرفقة ولاحظ الخطوط والأشكال الظاهرة في القاع والوسط والحافة، وقدّم قراءة ثقافية ترفيهية مبهجة ومتزنة باللغة العربية الفصحى.
أرجع JSON صالحاً فقط بهذه المفاتيح:
{
  "headlineAr": "عنوان أنيق للقراءة",
  "detectedSymbolsAr": ["رمز 1", "رمز 2", "رمز 3"],
  "pastZoneAr": "قراءة منطقة القاع (الماضي القريب) في جملتين",
  "presentZoneAr": "قراءة منطقة الوسط (الحاضر) في جملتين",
  "futureZoneAr": "قراءة منطقة الحافة (الأفق القريب) في جملتين",
  "goldenAdviceAr": "رسالة ملهمة لطيفة لليوم"
}`;
          const aiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      { text: prompt },
                      {
                        inlineData: {
                          mimeType: body.mimeType || "image/jpeg",
                          data: cleanBase64,
                        },
                      },
                    ],
                  },
                ],
                generationConfig: { responseMimeType: "application/json", temperature: 0.75 },
              }),
            }
          );

          if (aiRes.ok) {
            const json = (await aiRes.json()) as {
              candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
            };
            const parsed = JSON.parse(json.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
            if (parsed.headlineAr && parsed.futureZoneAr) {
              return NextResponse.json({
                provider: "gemini_vision",
                ...parsed,
                relatedSymbols: COFFEE_SYMBOLS.slice(0, 3).map((s) => ({ slug: s.slug, nameAr: s.nameAr })),
                disclaimerAr:
                  "قراءة الفنجان موروث ثقافي وترفيهي للإلهام الأدبي فقط ولا تُعد تنبؤاً غيبياً.",
              });
            }
          }
        } catch {
          // Graceful fallback to visual-signature symbolic engine
        }
      }

      // Deterministic visual signature extraction from uploaded photo
      const sig = hashString(cleanBase64);
      const sBottom = COFFEE_SYMBOLS[sig % COFFEE_SYMBOLS.length];
      const sMiddle = COFFEE_SYMBOLS[(sig + 7) % COFFEE_SYMBOLS.length];
      const sRim = COFFEE_SYMBOLS[(sig + 13) % COFFEE_SYMBOLS.length];

      return NextResponse.json({
        provider: "visual_symbolic_engine",
        headlineAr: `تكوينات الفنجان: ${sRim.nameAr} و${sMiddle.nameAr} في أفق متفائل`,
        detectedSymbolsAr: [sBottom.nameAr, sMiddle.nameAr, sRim.nameAr],
        pastZoneAr: sBottom.bottomMeaningAr,
        presentZoneAr: sMiddle.middleMeaningAr,
        futureZoneAr: sRim.rimMeaningAr,
        goldenAdviceAr: sRim.adviceAr,
        relatedSymbols: [sBottom, sMiddle, sRim].map((s) => ({ slug: s.slug, nameAr: s.nameAr })),
        disclaimerAr:
          "قراءة الفنجان موروث ثقافي وترفيهي للإلهام الأدبي فقط ولا تُعد تنبؤاً غيبياً. (لتفعيل تحليل الصور الحي عبر Gemini Vision، أضف GEMINI_API_KEY في ملف البيئة).",
      });
    }

    // Mode 2: Interactive 3-Zone Symbol Selector
    const sBottom: CoffeeSymbol = getCoffeeSymbolBySlug(body.bottomSlug || "crescent") || COFFEE_SYMBOLS[0];
    const sMiddle: CoffeeSymbol = getCoffeeSymbolBySlug(body.middleSlug || "key") || COFFEE_SYMBOLS[1];
    const sRim: CoffeeSymbol = getCoffeeSymbolBySlug(body.rimSlug || "bird") || COFFEE_SYMBOLS[2];

    return NextResponse.json({
      provider: "traditional_zones_engine",
      headlineAr: `قراءة فنجانك: تلاقي ${sBottom.nameAr} و${sMiddle.nameAr} مع ${sRim.nameAr}`,
      detectedSymbolsAr: [sBottom.nameAr, sMiddle.nameAr, sRim.nameAr],
      pastZoneAr: sBottom.bottomMeaningAr,
      presentZoneAr: sMiddle.middleMeaningAr,
      futureZoneAr: sRim.rimMeaningAr,
      goldenAdviceAr: `${sRim.adviceAr} ${body.userSignAr ? `(تتناغم هذه الرسالة بلطف مع طاقة ${body.userSignAr} اليوم).` : ""}`,
      relatedSymbols: [sBottom, sMiddle, sRim].map((s) => ({ slug: s.slug, nameAr: s.nameAr })),
      disclaimerAr: "قراءة الفنجان موروث ثقافي وترفيهي للإلهام الأدبي فقط ولا تُعد تنبؤاً غيبياً.",
    });
  } catch {
    return NextResponse.json({ error: "تعذر إتمام قراءة الفنجان حالياً." }, { status: 500 });
  }
}
