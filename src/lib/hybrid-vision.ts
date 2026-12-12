"use client";

/**
 * Abrag Hybrid Multimodal Vision Engine
 *
 * Layer 1 (Primary): Firebase AI Logic (Gemini Developer API — Spark free tier)
 *   - Uses latest supported models from https://firebase.google.com/docs/ai-logic/models.md.txt
 *     (`gemini-3.5-flash-lite`, fallback `gemini-3.8-flash`)
 *   - Strict structured JSON output via `Schema.object(...)`
 *   - Real visual gatekeeping (`isValidCoffeeCup` / `isValidFace` / `isValidPalm`) so unrelated images
 *     are politely rejected instead of returning fake canned readings.
 *   - 0% future prediction policy enforced in both prompts and `sanitizeZeroPrediction`.
 *
 * Layer 2 (Automatic Free Fallback): Real On-Device Computer Vision (`on-device-vision.ts`)
 *   - MediaPipe FaceLandmarker (478 landmarks + 52 blendshapes incl. real smile score)
 *   - MediaPipe HandLandmarker (21 joints + Canvas Sobel crease scanner)
 *   - Canvas concentric radial coffee-grounds density & contour analyzer
 */

import { getGenerativeModel, Schema, type InlineDataPart, type ObjectSchema } from "firebase/ai";
import { getFirebaseAI } from "./firebase";
import { FIREBASE_VISION_MODELS, sanitizeZeroPrediction } from "./abrag-config";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import {
  analyzeCoffeeOnDevice,
  analyzeFaceOnDevice,
  analyzePalmOnDevice,
} from "./on-device-vision";

export type VisionProviderTag = "gemini_vision" | "on_device_vision";

export interface HybridCoffeeResult {
  valid: boolean;
  provider: VisionProviderTag;
  modelName?: string;
  rejectionReasonAr?: string;
  headlineAr: string;
  visualObservationsAr: string;
  detectedSymbolsAr: string[];
  pastZoneAr: string;
  presentZoneAr: string;
  futureZoneAr: string;
  goldenAdviceAr: string;
  relatedSymbols: Array<{ slug: string; nameAr: string }>;
  disclaimerAr: string;
}

export interface HybridFaceResult {
  valid: boolean;
  provider: VisionProviderTag;
  modelName?: string;
  rejectionReasonAr?: string;
  isSmiling: boolean;
  smilePct: number;
  smileStatusAr: string;
  expressionSummaryAr: string;
  faceShapeAr: string;
  eyesImpressionAr: string;
  browsImpressionAr: string;
  charismaScore: number;
  strengthsAr: string[];
  practicalAdviceAr: string;
  matchedIds?: {
    shape?: string;
    eyes?: string;
    brows?: string;
    smile?: string;
  };
  disclaimerAr: string;
}

export interface HybridPalmLineItem {
  lineNameAr: string;
  observedVisualAr: string;
  personalityInsightAr: string;
  practicalAdviceAr: string;
  traitsAr: string[];
}

export interface HybridPalmResult {
  valid: boolean;
  provider: VisionProviderTag;
  modelName?: string;
  rejectionReasonAr?: string;
  handSideAr: string;
  palmTypeAr: string;
  summaryAr: string;
  lines: HybridPalmLineItem[];
  disclaimerAr: string;
}

/**
 * Compresses & normalizes any uploaded image (including high-res mobile camera photos)
 * into a crisp <= 960px JPEG inlineData payload (< ~150KB) to avoid HTTP 413 and keep latency low.
 */
export async function compressImageToInlinePart(dataUrl: string): Promise<InlineDataPart> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(64, Math.round(img.width * scale));
      const h = Math.max(64, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        const raw = dataUrl.split(",")[1] || "";
        resolve({ type: "inlineData", inlineData: { data: raw, mimeType: "image/jpeg" } });
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const jpegUrl = canvas.toDataURL("image/jpeg", 0.84);
      const base64 = jpegUrl.split(",")[1] || "";
      resolve({
        type: "inlineData",
        inlineData: {
          data: base64,
          mimeType: "image/jpeg",
        },
      });
    };
    img.onerror = (err) => reject(err);
    img.src = dataUrl;
  });
}

async function callGeminiVisionJson<T>(
  imagePart: InlineDataPart,
  prompt: string,
  responseSchema: ObjectSchema
): Promise<{ data: T; modelName: string } | null> {
  const ai = getFirebaseAI();
  if (!ai) return null;

  for (const modelName of FIREBASE_VISION_MODELS) {
    try {
      const model = getGenerativeModel(ai, {
        model: modelName,
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema,
        },
      });
      // Multimodal best practice: place image part before text prompt
      const result = await model.generateContent([imagePart, prompt]);
      const rawText = result.response.text();
      if (!rawText) continue;
      const parsed = JSON.parse(rawText) as T;
      return { data: parsed, modelName };
    } catch (err) {
      const msg = String(err instanceof Error ? err.message : err || "");
      if (msg.includes("401") || msg.includes("App Check")) {
        break;
      }
      // Try next supported model, or gracefully fall back to on-device vision
    }
  }
  return null;
}

function matchRelatedCoffeeSymbols(detectedSymbolsAr: string[]): Array<{ slug: string; nameAr: string }> {
  const matched: Array<{ slug: string; nameAr: string }> = [];
  for (const label of detectedSymbolsAr) {
    const clean = label.trim();
    const found = COFFEE_SYMBOLS.find(
      (s) => clean.includes(s.nameAr) || s.nameAr.includes(clean)
    );
    if (found && !matched.some((m) => m.slug === found.slug)) {
      matched.push({ slug: found.slug, nameAr: found.nameAr });
    }
  }
  for (const fallback of COFFEE_SYMBOLS) {
    if (matched.length >= 3) break;
    if (!matched.some((m) => m.slug === fallback.slug)) {
      matched.push({ slug: fallback.slug, nameAr: fallback.nameAr });
    }
  }
  return matched.slice(0, 3);
}

/* ============================================================================
   1. COFFEE CUP REAL MULTIMODAL VISION ANALYSIS
   ============================================================================ */
const COFFEE_SCHEMA = Schema.object({
  properties: {
    isValidCoffeeCup: Schema.boolean({
      description:
        "true ONLY if the image actually shows a coffee cup, saucer, or Turkish/Arabic coffee grounds/residue. false if it shows a person, face, room, object, car, blank image, or anything else.",
    }),
    rejectionReasonAr: Schema.string({
      description:
        "If isValidCoffeeCup is false, a polite concise Arabic sentence explaining what was actually seen and asking for a clear top-down photo of a coffee cup. Empty string if valid.",
    }),
    headlineAr: Schema.string({
      description: "An elegant, unique Arabic title inspired by the exact patterns seen in this coffee cup.",
    }),
    visualObservationsAr: Schema.string({
      description:
        "Concrete 2-sentence Arabic description of the actual dark coffee grounds, bright spaces, lines, clusters, and swirls visible in THIS specific photo.",
    }),
    detectedSymbolsAr: Schema.array({
      items: Schema.string(),
      description: "3 to 4 concise Arabic names of shapes/symbols visually resembling the actual grounds in this cup.",
    }),
    pastZoneAr: Schema.string({
      description:
        "2-3 Arabic sentences describing the actual grounds visible near the bottom (القاع) and their reflective cultural/symbolic meaning (zero fortune-telling).",
    }),
    presentZoneAr: Schema.string({
      description:
        "2-3 Arabic sentences describing the actual lines/shapes visible on the middle walls (الوسط) and their inspiring present-moment cultural reflection.",
    }),
    futureZoneAr: Schema.string({
      description:
        "2-3 Arabic sentences describing the actual shapes/openness near the rim (الحافة) and encouraging practical advice for upcoming days (zero deterministic future prediction).",
    }),
    goldenAdviceAr: Schema.string({
      description: "One warm, empowering practical Arabic piece of advice inspired by this cup.",
    }),
  },
});

interface GeminiCoffeeRaw {
  isValidCoffeeCup: boolean;
  rejectionReasonAr: string;
  headlineAr: string;
  visualObservationsAr: string;
  detectedSymbolsAr: string[];
  pastZoneAr: string;
  presentZoneAr: string;
  futureZoneAr: string;
  goldenAdviceAr: string;
}

export async function analyzeCoffeeCupHybrid(dataUrl: string): Promise<HybridCoffeeResult> {
  const disclaimerAr =
    "قراءة الفنجان موروث ثقافي وترفيهي للإلهام الأدبي فقط ولا تُعد تنبؤاً غيبياً بالمستقبل.";

  try {
    const imagePart = await compressImageToInlinePart(dataUrl);
    const prompt = `أنت محلل بصري ثقافي وترفيهي راقٍ في منصة «أبراج».
افحص الصورة المرفقة بدقة وأمانة بصرية تامة:
1. أولاً: تحقق هل الصورة تُظهر فعلياً فنجان قهوة أو بقايا/خطوط بن القهوة التركية أو العربية داخل فنجان أو صحن؟
   - إذا لم تكن الصورة فنجان قهوة (مثلاً وجه شخص، يد، سيارة، ورقة، غرفة، أو صورة غير واضحة)، اجعل isValidCoffeeCup = false واشرح بأدب في rejectionReasonAr ما يظهر فعلياً واطلب تصوير الفنجان من الأعلى بإضاءة واضحة.
2. إذا كانت فعلاً فنجان قهوة (isValidCoffeeCup = true):
   - صف بدقة ما تراه فعلياً في هذه الصورة بالذات: توزيع البن الداكن مقابل بياض الفنجان، التجمعات، الخطوط الصاعدة أو الدائرية، والأشكال القريبة بصرياً في القاع والوسط والحافة.
   - يجب أن يكون التحليل فريداً 100% ومبنياً على ملامح هذا الفنجان تحديداً وليس نصاً عاماً مكرراً.
   - الالتزام التام بسياسة «صفر تنبؤ مستقبلي»: قدّم القراءة كإلهام ثقافي أدبي وتأمل نفسي ونصائح عملية إيجابية بدون أي ادعاءات غيبية أو تنبؤ بأحداث مستقبلية حتمية.
   - اكتب بلغة عربية فصحى سلسة وأنيقة.`;

    const gem = await callGeminiVisionJson<GeminiCoffeeRaw>(imagePart, prompt, COFFEE_SCHEMA);
    if (gem?.data) {
      const d = gem.data;
      if (!d.isValidCoffeeCup) {
        return {
          valid: false,
          provider: "gemini_vision",
          modelName: gem.modelName,
          rejectionReasonAr:
            d.rejectionReasonAr ||
            "لم نتمكن من رؤية فنجان قهوة واضح في هذه الصورة. يرجى تصوير الفنجان من الأعلى بإضاءة جيدة.",
          headlineAr: "",
          visualObservationsAr: "",
          detectedSymbolsAr: [],
          pastZoneAr: "",
          presentZoneAr: "",
          futureZoneAr: "",
          goldenAdviceAr: "",
          relatedSymbols: [],
          disclaimerAr,
        };
      }

      const symbols = Array.isArray(d.detectedSymbolsAr) && d.detectedSymbolsAr.length
        ? d.detectedSymbolsAr.slice(0, 4)
        : ["خط صاعد", "هلال", "طريق مفتوح"];

      return {
        valid: true,
        provider: "gemini_vision",
        modelName: gem.modelName,
        headlineAr: sanitizeZeroPrediction(d.headlineAr),
        visualObservationsAr: sanitizeZeroPrediction(d.visualObservationsAr),
        detectedSymbolsAr: symbols,
        pastZoneAr: sanitizeZeroPrediction(d.pastZoneAr),
        presentZoneAr: sanitizeZeroPrediction(d.presentZoneAr),
        futureZoneAr: sanitizeZeroPrediction(d.futureZoneAr),
        goldenAdviceAr: sanitizeZeroPrediction(d.goldenAdviceAr),
        relatedSymbols: matchRelatedCoffeeSymbols(symbols),
        disclaimerAr,
      };
    }
  } catch {
    // Fall through to real on-device pixel analyzer
  }

  // Layer 2: Real Canvas Concentric Radial Grounds Analysis Fallback
  const local = await analyzeCoffeeOnDevice(dataUrl);
  if (!local.looksLikeCupOrDarkPattern) {
    return {
      valid: false,
      provider: "on_device_vision",
      rejectionReasonAr:
        "لم تُظهر الصورة تبايناً واضحاً لبقايا القهوة داخل الفنجان. يرجى تصوير الفنجان من الأعلى بإضاءة واضحة والمحاولة مجدداً.",
      headlineAr: "",
      visualObservationsAr: "",
      detectedSymbolsAr: [],
      pastZoneAr: "",
      presentZoneAr: "",
      futureZoneAr: "",
      goldenAdviceAr: "",
      relatedSymbols: [],
      disclaimerAr,
    };
  }

  return {
    valid: true,
    provider: "on_device_vision",
    headlineAr: sanitizeZeroPrediction(local.headlineAr),
    visualObservationsAr: `تحليل التوزيع البصري المباشر للفنجان: كثافة البن في القاع ${local.bottomDensityPct}%، وفي الوسط ${local.middleDensityPct}%، وعلى الحافة ${local.rimDensityPct}% مع تباين خطوط بنسبة ${local.edgeComplexityPct}%.`,
    detectedSymbolsAr: local.detectedSymbolsAr,
    pastZoneAr: sanitizeZeroPrediction(local.pastZoneAr),
    presentZoneAr: sanitizeZeroPrediction(local.presentZoneAr),
    futureZoneAr: sanitizeZeroPrediction(local.futureZoneAr),
    goldenAdviceAr: sanitizeZeroPrediction(local.goldenAdviceAr),
    relatedSymbols: local.relatedSymbols,
    disclaimerAr,
  };
}

/* ============================================================================
   2. FACE FEATURES & EXPRESSION REAL MULTIMODAL VISION ANALYSIS
   ============================================================================ */
const FACE_SCHEMA = Schema.object({
  properties: {
    isValidFace: Schema.boolean({
      description:
        "true ONLY if the image clearly contains a human face. false if it shows a cup, hand, landscape, object, blank image, or no clear face.",
    }),
    rejectionReasonAr: Schema.string({
      description:
        "If isValidFace is false, polite concise Arabic explanation of what was seen and asking for a clear front-facing portrait photo. Empty string if valid.",
    }),
    isSmiling: Schema.boolean({
      description:
        "true if the person is visibly smiling (either broad smile or gentle/warm smile). false if the person has a neutral, serious, calm, focused, or non-smiling expression.",
    }),
    smilePct: Schema.integer({
      description:
        "Estimated smile intensity from 0 to 100 based strictly on the mouth/cheeks/eyes in this photo (0-18 = not smiling/serious, 20-50 = gentle/subtle smile, 55-100 = clear/broad smile).",
    }),
    smileStatusAr: Schema.string({
      description:
        "Short accurate Arabic label of the person's actual smile/expression in this photo (e.g. 'مبتسم بإشراق ودفء' or 'ملامح جادة وهادئة — غير مبتسم').",
    }),
    expressionSummaryAr: Schema.string({
      description:
        "2-3 warm, accurate Arabic sentences describing the person's real visible expression, demeanor, and first-impression charisma in THIS specific photo.",
    }),
    faceShapeAr: Schema.string({
      description: "Accurate observed face shape & framing description in Arabic (e.g. وجه بيضاوي متوازن, وجه مربع بحواف واضحة).",
    }),
    faceShapeId: Schema.enumString({
      enum: ["shape-oval", "shape-square", "shape-round", "shape-heart"],
      description: "Closest matching face shape ID.",
    }),
    eyesImpressionAr: Schema.string({
      description: "2 Arabic sentences describing the observed eye expression and gaze presence in this photo.",
    }),
    eyesId: Schema.enumString({
      enum: ["eyes-wide", "eyes-almond", "eyes-deep"],
      description: "Closest matching eyes ID.",
    }),
    browsImpressionAr: Schema.string({
      description: "1-2 Arabic sentences describing the observed eyebrow posture and balance in this photo.",
    }),
    browsId: Schema.enumString({
      enum: ["brows-arched", "brows-straight"],
      description: "Closest matching eyebrows ID.",
    }),
    charismaScore: Schema.integer({
      description: "Positive, encouraging entertainment charisma & presence score between 78 and 98.",
    }),
    strengthsAr: Schema.array({
      items: Schema.string(),
      description: "3 short Arabic personal presence strengths observed from the expression and demeanor.",
    }),
    practicalAdviceAr: Schema.string({
      description:
        "2 tailored practical Arabic communication & confidence tips suited to their actual observed expression (e.g. if not smiling, praise their calm authority and suggest a subtle opening smile; if smiling, praise their warmth).",
    }),
  },
});

interface GeminiFaceRaw {
  isValidFace: boolean;
  rejectionReasonAr: string;
  isSmiling: boolean;
  smilePct: number;
  smileStatusAr: string;
  expressionSummaryAr: string;
  faceShapeAr: string;
  faceShapeId: string;
  eyesImpressionAr: string;
  eyesId: string;
  browsImpressionAr: string;
  browsId: string;
  charismaScore: number;
  strengthsAr: string[];
  practicalAdviceAr: string;
}

export async function analyzeFaceHybrid(dataUrl: string): Promise<HybridFaceResult> {
  const disclaimerAr =
    "تحليل الملامح والتعبيرات مخصص للترفيه الثقافي وتطوير مهارات الحضور والتواصل فقط، ولا يقدم أي تنبؤات مستقبلية أو أحكام طبية.";

  try {
    const imagePart = await compressImageToInlinePart(dataUrl);
    const prompt = `أنت خبير لغة جسد وفراسة ثقافية وترفيهية راقية في منصة «أبراج».
افحص الصورة المرفقة بدقة وموضوعية:
1. أولاً: تأكد هل تحتوي الصورة على وجه بشري واضح؟
   - إذا لم يكن هناك وجه بشري واضح، اجعل isValidFace = false واذكر بأدب في rejectionReasonAr السبب واطلب صورة واضحة للوجه.
2. إذا كان هناك وجه بشري واضح (isValidFace = true):
   - تحقّق بدقة تامة: هل الشخص **مبتسم** أم **غير مبتسم (جاد/هادئ/مركّز)**؟ كن صادقاً 100% مع الصورة الفعلية ولا تصف شخصاً غير مبتسم بأنه مبتسم!
   - قدّر نسبة الابتسامة الفعلية في smilePct (من 0 إلى 18 إذا لم يكن مبتسماً، 20 إلى 50 لابتسامة خفيفة/هادئة، 55 إلى 100 لابتسامة واضحة وعريضة).
   - صف شكل الوجه الفعلي، نظرة العيون، ورسمة الحاجبين والانطباع الأول للحضور والكاريزما بأسلوب راقٍ محترم ومشجّع ومختلف تماماً لكل صورة.
   - قدم نصيحة عملية مخصصة لتطوير الحضور والتواصل بدون أي تنبؤات مستقبلية وبدون أي أوصاف حساسة أو طبية.`;

    const gem = await callGeminiVisionJson<GeminiFaceRaw>(imagePart, prompt, FACE_SCHEMA);
    if (gem?.data) {
      const d = gem.data;
      if (!d.isValidFace) {
        return {
          valid: false,
          provider: "gemini_vision",
          modelName: gem.modelName,
          rejectionReasonAr:
            d.rejectionReasonAr ||
            "لم نتمكن من رصد وجه بشري واضح في هذه الصورة. يرجى التقاط صورة أمامية واضحة للوجه بإضاءة جيدة.",
          isSmiling: false,
          smilePct: 0,
          smileStatusAr: "",
          expressionSummaryAr: "",
          faceShapeAr: "",
          eyesImpressionAr: "",
          browsImpressionAr: "",
          charismaScore: 0,
          strengthsAr: [],
          practicalAdviceAr: "",
          disclaimerAr,
        };
      }

      const smilePct = Math.max(0, Math.min(100, Math.round(Number(d.smilePct || 0))));
      return {
        valid: true,
        provider: "gemini_vision",
        modelName: gem.modelName,
        isSmiling: Boolean(d.isSmiling),
        smilePct,
        smileStatusAr: sanitizeZeroPrediction(d.smileStatusAr),
        expressionSummaryAr: sanitizeZeroPrediction(d.expressionSummaryAr),
        faceShapeAr: sanitizeZeroPrediction(d.faceShapeAr),
        eyesImpressionAr: sanitizeZeroPrediction(d.eyesImpressionAr),
        browsImpressionAr: sanitizeZeroPrediction(d.browsImpressionAr),
        charismaScore: Math.max(75, Math.min(99, Math.round(Number(d.charismaScore || 90)))),
        strengthsAr: Array.isArray(d.strengthsAr) ? d.strengthsAr.slice(0, 4) : [],
        practicalAdviceAr: sanitizeZeroPrediction(d.practicalAdviceAr),
        matchedIds: {
          shape: d.faceShapeId,
          eyes: d.eyesId,
          brows: d.browsId,
          smile: d.isSmiling && smilePct >= 45 ? "smile-warm" : "smile-calm",
        },
        disclaimerAr,
      };
    }
  } catch {
    // Fall through to real on-device MediaPipe FaceLandmarker
  }

  // Layer 2: Real On-Device MediaPipe 478-Landmark + 52 Blendshapes Smile & Contour Analysis
  const local = await analyzeFaceOnDevice(dataUrl);
  if (!local.faceDetected) {
    return {
      valid: false,
      provider: "on_device_vision",
      rejectionReasonAr: local.expressionSummaryAr,
      isSmiling: false,
      smilePct: 0,
      smileStatusAr: local.smileStatusAr,
      expressionSummaryAr: "",
      faceShapeAr: "",
      eyesImpressionAr: "",
      browsImpressionAr: "",
      charismaScore: 0,
      strengthsAr: [],
      practicalAdviceAr: "",
      disclaimerAr,
    };
  }

  return {
    valid: true,
    provider: "on_device_vision",
    isSmiling: local.isSmiling,
    smilePct: local.smilePct,
    smileStatusAr: local.smileStatusAr,
    expressionSummaryAr: local.expressionSummaryAr,
    faceShapeAr: local.faceShapeAr,
    eyesImpressionAr: local.eyesImpressionAr,
    browsImpressionAr: local.browsImpressionAr,
    charismaScore: local.charismaScore,
    strengthsAr: local.strengthsAr,
    practicalAdviceAr: local.practicalAdviceAr,
    matchedIds: {
      shape: local.faceShapeId,
      eyes: local.eyesId,
      brows: local.browsId,
      smile: local.smileId,
    },
    disclaimerAr,
  };
}

/* ============================================================================
   3. PALM LINES REAL MULTIMODAL VISION ANALYSIS
   ============================================================================ */
const PALM_SCHEMA = Schema.object({
  properties: {
    isValidPalm: Schema.boolean({
      description:
        "true ONLY if the image clearly shows an open human hand palm with palm skin/creases visible. false if it shows a face, coffee cup, closed fist, back of hand, or unrelated object.",
    }),
    rejectionReasonAr: Schema.string({
      description:
        "If isValidPalm is false, polite concise Arabic explanation of what was seen and asking for a clear photo of the open palm in good lighting. Empty string if valid.",
    }),
    handSideAr: Schema.string({
      description: "Observed hand side in Arabic: 'اليد اليمنى' or 'اليد اليسرى' or 'كف اليد المفتوح'.",
    }),
    palmTypeAr: Schema.string({
      description: "Observed palm & finger proportions style in Arabic (e.g. كف مستطيل بأصابع رشيقة).",
    }),
    summaryAr: Schema.string({
      description:
        "2-3 specific Arabic sentences summarizing the overall visual geometry and clarity of lines seen in THIS exact palm photo.",
    }),
    lines: Schema.array({
      items: Schema.object({
        properties: {
          lineNameAr: Schema.string({
            description:
              "Name of the line in Arabic: خط المشاعر (القلب), خط التفكير (العقل), خط الحيوية (النشاط), or خط الطموح (الإنجاز).",
          }),
          observedVisualAr: Schema.string({
            description:
              "Concrete Arabic description of how this specific line actually appears in the uploaded photo (curvature, depth, length, branching, or subtle visibility).",
          }),
          personalityInsightAr: Schema.string({
            description:
              "2 Arabic sentences of cultural/entertainment personality reflection based on the observed line pattern (ZERO future prediction or health/lifespan claims).",
          }),
          practicalAdviceAr: Schema.string({
            description: "1-2 actionable self-development Arabic sentences.",
          }),
          traitsAr: Schema.array({
            items: Schema.string(),
            description: "2-3 concise Arabic positive personality trait tags.",
          }),
        },
      }),
      description: "Exactly 4 line objects covering Heart, Head, Vitality, and Ambition lines.",
    }),
  },
});

interface GeminiPalmRaw {
  isValidPalm: boolean;
  rejectionReasonAr: string;
  handSideAr: string;
  palmTypeAr: string;
  summaryAr: string;
  lines: HybridPalmLineItem[];
}

export async function analyzePalmHybrid(dataUrl: string): Promise<HybridPalmResult> {
  const disclaimerAr =
    "قراءة كف اليد محتوى ثقافي وترفيهي للتأمل في سمات الشخصية وتطوير الذات فقط، وخالٍ تماماً من التنبؤ بالغيب أو أي دلالات صحية.";

  try {
    const imagePart = await compressImageToInlinePart(dataUrl);
    const prompt = `أنت محلل ثقافي وترفيهي لخطوط راحة اليد وسمات الشخصية في منصة «أبراج».
افحص الصورة المرفقة بدقة وأمانة بصرية:
1. أولاً: تحقق هل الصورة تُظهر فعلياً راحة يد بشرية مفتوحة (باطن الكف)؟
   - إذا كانت الصورة وجهاً أو فنجاناً أو ظهر اليد أو قبضة مغلقة أو شيئاً آخر، اجعل isValidPalm = false واشرح بأدب في rejectionReasonAr السبب واطلب تصوير باطن الكف مفتوحاً بإضاءة جيدة.
2. إذا كانت الصورة باطن كف مفتوح (isValidPalm = true):
   - حدد هل هي اليد اليمنى أم اليسرى، وصف شكل الكف وتناسب الأصابع الفعلي في الصورة.
   - قدّم تحليلاً لـ 4 خطوط رئيسية بناءً على ما تراه فعلياً في هذه الصورة بالذات:
     1) خط المشاعر (القلب)
     2) خط التفكير (العقل)
     3) خط الحيوية (النشاط) — تذكّر: في التراث الثقافي يرمز للحيوية والنشاط فقط، ممنوع تماماً التحدث عن طول العمر أو الأمراض!
     4) خط الطموح (الإنجاز)
   - صف شكل الخط الفعلي الظاهر في الصورة (مقوس/مستقيم، عميق/ناعم، طويل/متقطع/خفيف) ثم اربطه بسمات شخصية ثقافية ونصيحة تطوير ذات عملية بدون أي تنبؤ بالمستقبل.`;

    const gem = await callGeminiVisionJson<GeminiPalmRaw>(imagePart, prompt, PALM_SCHEMA);
    if (gem?.data) {
      const d = gem.data;
      if (!d.isValidPalm) {
        return {
          valid: false,
          provider: "gemini_vision",
          modelName: gem.modelName,
          rejectionReasonAr:
            d.rejectionReasonAr ||
            "لم نتمكن من رصد باطن كف يد مفتوح وواضح في هذه الصورة. يرجى تصوير راحة اليد المفتوحة بإضاءة واضحة.",
          handSideAr: "",
          palmTypeAr: "",
          summaryAr: "",
          lines: [],
          disclaimerAr,
        };
      }

      return {
        valid: true,
        provider: "gemini_vision",
        modelName: gem.modelName,
        handSideAr: sanitizeZeroPrediction(d.handSideAr),
        palmTypeAr: sanitizeZeroPrediction(d.palmTypeAr),
        summaryAr: sanitizeZeroPrediction(d.summaryAr),
        lines: (d.lines || []).slice(0, 4).map((item) => ({
          lineNameAr: sanitizeZeroPrediction(item.lineNameAr),
          observedVisualAr: sanitizeZeroPrediction(item.observedVisualAr),
          personalityInsightAr: sanitizeZeroPrediction(item.personalityInsightAr),
          practicalAdviceAr: sanitizeZeroPrediction(item.practicalAdviceAr),
          traitsAr: Array.isArray(item.traitsAr) ? item.traitsAr.slice(0, 3) : [],
        })),
        disclaimerAr,
      };
    }
  } catch {
    // Fall through to real on-device MediaPipe HandLandmarker + Sobel crease scanner
  }

  // Layer 2: Real On-Device MediaPipe 21-Joint HandLandmarker + Canvas Sobel Crease Analysis
  const local = await analyzePalmOnDevice(dataUrl);
  if (!local.handDetected) {
    return {
      valid: false,
      provider: "on_device_vision",
      rejectionReasonAr: local.summaryAr,
      handSideAr: "",
      palmTypeAr: "",
      summaryAr: "",
      lines: [],
      disclaimerAr,
    };
  }

  return {
    valid: true,
    provider: "on_device_vision",
    handSideAr: local.handSideAr,
    palmTypeAr: local.palmTypeAr,
    summaryAr: local.summaryAr,
    lines: local.lines,
    disclaimerAr,
  };
}
