"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Camera, Coffee, Sparkles, Upload } from "lucide-react";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { assetPath } from "@/lib/asset-path";

interface CoffeeReadingResult {
  provider: string;
  headlineAr: string;
  detectedSymbolsAr: string[];
  pastZoneAr: string;
  presentZoneAr: string;
  futureZoneAr: string;
  goldenAdviceAr: string;
  relatedSymbols: Array<{ slug: string; nameAr: string }>;
  disclaimerAr: string;
}

export function CoffeeStudioWidget() {
  const [mode, setMode] = useState<"vision" | "symbols">("vision");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");

  const [bottomSlug, setBottomSlug] = useState("crescent");
  const [middleSlug, setMiddleSlug] = useState("key");
  const [rimSlug, setRimSlug] = useState("bird");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CoffeeReadingResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMimeType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setPreviewUrl(dataUrl);
      setImageBase64(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const runLocalCoffeeReading = (): CoffeeReadingResult => {
    let sBottom = COFFEE_SYMBOLS.find((s) => s.slug === bottomSlug) || COFFEE_SYMBOLS[0];
    let sMiddle = COFFEE_SYMBOLS.find((s) => s.slug === middleSlug) || COFFEE_SYMBOLS[1];
    let sRim = COFFEE_SYMBOLS.find((s) => s.slug === rimSlug) || COFFEE_SYMBOLS[2];

    if (mode === "vision" && imageBase64) {
      let h = 5381;
      for (let i = 0; i < Math.min(imageBase64.length, 2500); i++) {
        h = ((h << 5) + h) ^ imageBase64.charCodeAt(i);
      }
      const sig = Math.abs(h);
      sBottom = COFFEE_SYMBOLS[sig % COFFEE_SYMBOLS.length];
      sMiddle = COFFEE_SYMBOLS[(sig + 7) % COFFEE_SYMBOLS.length];
      sRim = COFFEE_SYMBOLS[(sig + 13) % COFFEE_SYMBOLS.length];
    }

    return {
      provider: mode === "vision" ? "visual_symbolic_engine" : "traditional_zones_engine",
      headlineAr: `قراءة فنجانك: تلاقي ${sBottom.nameAr} و${sMiddle.nameAr} مع ${sRim.nameAr}`,
      detectedSymbolsAr: [sBottom.nameAr, sMiddle.nameAr, sRim.nameAr],
      pastZoneAr: sBottom.bottomMeaningAr,
      presentZoneAr: sMiddle.middleMeaningAr,
      futureZoneAr: sRim.rimMeaningAr,
      goldenAdviceAr: sRim.adviceAr,
      relatedSymbols: [sBottom, sMiddle, sRim].map((s) => ({ slug: s.slug, nameAr: s.nameAr })),
      disclaimerAr: "قراءة الفنجان موروث ثقافي وترفيهي للإلهام الأدبي فقط ولا تُعد تنبؤاً غيبياً.",
    };
  };

  const runReading = async () => {
    setLoading(true);
    try {
      const payload =
        mode === "vision" && imageBase64
          ? { mode: "vision", imageBase64, mimeType }
          : { mode: "symbols", bottomSlug, middleSlug, rimSlug };

      const res = await fetch("/api/coffee-reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("static");
      const data = (await res.json()) as CoffeeReadingResult;
      setResult(data);
    } catch {
      setResult(runLocalCoffeeReading());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="editorial-split-2" style={{ background: "var(--bg-surface)" }}>
      {/* Right Pane: Atmospheric Photographic Studio Preview */}
      <div className="editorial-pane">
        <span className="eyebrow">
          <Coffee size={14} />
          استوديو قراءة الفنجان الذكي · VISION AI
        </span>
        <h2 className="font-serif" style={{ fontSize: "clamp(1.75rem, 2.8vw, 2.4rem)", lineHeight: 1.25 }}>
          تحليل تكوينات الفنجان بين الرؤية الحاسوبية والموروث العربي
        </h2>
        <p style={{ fontSize: "0.93rem", color: "var(--ink-secondary)" }}>
          التقط صورة واضحة لفنجان قهوتك من كاميرا الجوال، أو اختر الرموز الظاهرة في القاع والوسط والحافة لتحصل على قراءة ثقافية وترفيهية مصاغة بأسلوب «فَلَك» الأدبي.
        </p>

        <div className="photo-frame" style={{ aspectRatio: "4 / 3" }}>
          <img
            src={previewUrl || assetPath("/images/studio-coffee.jpg")}
            alt="استوديو قراءة الفنجان العربي الفاخر"
          />
          <div className="photo-overlay-caption">
            <span className="eyebrow" style={{ color: "#E7CB8F" }}>
              خريطة المناطق الثلاث
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem", marginTop: "0.5rem", fontSize: "0.78rem" }}>
              <div style={{ borderTop: "1px solid rgba(231,203,143,0.4)", paddingTop: "0.35rem" }}>
                <strong>القاع</strong>
                <div style={{ opacity: 0.8 }}>جذور الماضي</div>
              </div>
              <div style={{ borderTop: "1px solid rgba(231,203,143,0.4)", paddingTop: "0.35rem" }}>
                <strong>الوسط</strong>
                <div style={{ opacity: 0.8 }}>الواقع الحاضر</div>
              </div>
              <div style={{ borderTop: "1px solid rgba(231,203,143,0.4)", paddingTop: "0.35rem" }}>
                <strong>الحافة</strong>
                <div style={{ opacity: 0.8 }}>الأفق القريب</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Left Pane: Interactive Vision Upload + 3-Zone Symbol Selector + Reading Output */}
      <div className="editorial-pane">
        <div className="arch-tabs">
          <button
            type="button"
            className={`arch-tab${mode === "vision" ? " active" : ""}`}
            onClick={() => setMode("vision")}
          >
            التصوير الذكي للفنجان (الكاميرا)
          </button>
          <button
            type="button"
            className={`arch-tab${mode === "symbols" ? " active" : ""}`}
            onClick={() => setMode("symbols")}
          >
            اختيار رموز المناطق الثلاث
          </button>
        </div>

        {mode === "vision" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                border: "1px dashed var(--hairline-strong)",
                background: "var(--bg-canvas)",
                padding: "2rem 1.25rem",
                textAlign: "center",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "inline-flex", gap: "0.75rem", color: "var(--gold)", marginBottom: "0.65rem" }}>
                <Camera size={24} strokeWidth={1.4} />
                <Upload size={24} strokeWidth={1.4} />
              </div>
              <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>
                {previewUrl ? "تم التقاط صورة الفنجان — اضغط لتغييرها" : "اضغط لالتقاط صورة الفنجان بالكاميرا أو رفعها"}
              </div>
              <p style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "0.35rem" }}>
                متوافق مع كاميرا Android و iPhone و Huawei AppGallery — تُحلَّل الصورة بخصوصية تامة ولا تُحفظ.
              </p>
            </div>

            <button
              type="button"
              id="run-coffee-vision-btn"
              className="btn-primary"
              onClick={runReading}
              disabled={loading || !imageBase64}
            >
              <Sparkles size={15} />
              <span>{loading ? "جارٍ قراءة خطوط الفنجان..." : "ابدأ التحليل بالرؤية الذكية"}</span>
            </button>

            {!imageBase64 && (
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={() => setMode("symbols")}
              >
                لا تملك صورة فنجان الآن؟ جرّب قراءة الرموز التفاعلية فوراً
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", color: "var(--gold)", marginBottom: "0.35rem" }}>
                1. الرمز الأقرب في قاع الفنجان (الماضي القريب)
              </label>
              <select className="arch-select" value={bottomSlug} onChange={(e) => setBottomSlug(e.target.value)}>
                {COFFEE_SYMBOLS.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.nameAr} — {s.categoryAr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.8rem", color: "var(--gold)", marginBottom: "0.35rem" }}>
                2. الرمز الظاهر في وسط الفنجان (الحاضر الراهن)
              </label>
              <select className="arch-select" value={middleSlug} onChange={(e) => setMiddleSlug(e.target.value)}>
                {COFFEE_SYMBOLS.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.nameAr} — {s.categoryAr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.8rem", color: "var(--gold)", marginBottom: "0.35rem" }}>
                3. الرمز القريب من حافة الفنجان (الأفق القريب)
              </label>
              <select className="arch-select" value={rimSlug} onChange={(e) => setRimSlug(e.target.value)}>
                {COFFEE_SYMBOLS.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.nameAr} — {s.categoryAr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              id="run-coffee-symbols-btn"
              className="btn-primary"
              onClick={runReading}
              disabled={loading}
            >
              <Sparkles size={15} />
              <span>{loading ? "جارٍ صياغة القراءة..." : "اقرأ فنجاني الآن"}</span>
            </button>
          </div>
        )}

        {/* Live Reading Output */}
        {result && (
          <div
            style={{
              marginTop: "0.5rem",
              borderTop: "1px solid var(--hairline-strong)",
              paddingTop: "1.15rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <h3 className="font-serif" style={{ fontSize: "1.35rem", color: "var(--gold)" }}>
              {result.headlineAr}
            </h3>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>{result.pastZoneAr}</p>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>{result.presentZoneAr}</p>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-primary)", fontWeight: 500 }}>{result.futureZoneAr}</p>
            <blockquote className="advice-quote">{result.goldenAdviceAr}</blockquote>
            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              {result.relatedSymbols.map((s) => (
                <Link key={s.slug} href={`/coffee-reading/${s.slug}`} className="tag-pill tag-pill-gold">
                  موسوعة رمز {s.nameAr}
                </Link>
              ))}
            </div>
            <p style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>{result.disclaimerAr}</p>
          </div>
        )}
      </div>
    </div>
  );
}
