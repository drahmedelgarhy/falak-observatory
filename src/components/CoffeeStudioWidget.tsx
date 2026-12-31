"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Coffee,
  Crown,
  Eye,
  Loader2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { assetPath } from "@/lib/asset-path";
import { analyzeCoffeeCupHybrid, type HybridCoffeeResult } from "@/lib/hybrid-vision";
import { getVisionQuotaStatus, recordVisionAnalysisUsage } from "@/lib/vision-quota";
import { useAbragAuth } from "./AuthProvider";
import { triggerHaptic } from "@/lib/native-bridge";
import { requestCoinOrAdUnlock } from "./CoinGateModal";
import { NativeAdSlot } from "./NativeAdSlot";
import { addJournalEntry } from "@/lib/user-store";

export function CoffeeStudioWidget() {
  const { isAdmin } = useAbragAuth();
  const [mode, setMode] = useState<"vision" | "symbols">("vision");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  const [bottomSlug, setBottomSlug] = useState("crescent");
  const [middleSlug, setMiddleSlug] = useState("key");
  const [rimSlug, setRimSlug] = useState("bird");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<HybridCoffeeResult | null>(null);
  const [quotaBlocked, setQuotaBlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setQuotaBlocked(false);
    setResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setPreviewUrl(dataUrl);
      setImageBase64(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const runManualSymbolsReading = (): HybridCoffeeResult => {
    const sBottom = COFFEE_SYMBOLS.find((s) => s.slug === bottomSlug) || COFFEE_SYMBOLS[0];
    const sMiddle = COFFEE_SYMBOLS.find((s) => s.slug === middleSlug) || COFFEE_SYMBOLS[1];
    const sRim = COFFEE_SYMBOLS.find((s) => s.slug === rimSlug) || COFFEE_SYMBOLS[2];

    return {
      valid: true,
      provider: "on_device_vision",
      headlineAr: `قراءة فنجانك: تلاقي ${sBottom.nameAr} و${sMiddle.nameAr} مع ${sRim.nameAr}`,
      visualObservationsAr: `تم دمج الرموز الثلاثة التي اخترتها يدوياً من القاع (${sBottom.nameAr}) والوسط (${sMiddle.nameAr}) والحافة (${sRim.nameAr}).`,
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
    setErrorMsg(null);
    setQuotaBlocked(false);

    if (mode === "symbols") {
      const ok = await requestCoinOrAdUnlock("قراءة رموز الفنجان", "coffee");
      if (!ok) return;
      setResult(runManualSymbolsReading());
      triggerHaptic("light");
      return;
    }

    if (!imageBase64) return;

    const quota = getVisionQuotaStatus(isAdmin);
    if (!quota.allowed) {
      setQuotaBlocked(true);
      return;
    }

    const ok = await requestCoinOrAdUnlock("قراءة فنجان القهوة البصرية", "coffee");
    if (!ok) return;

    setLoading(true);
    setResult(null);
    try {
      const analysis = await analyzeCoffeeCupHybrid(imageBase64);
      setResult(analysis);
      if (analysis.valid) {
        recordVisionAnalysisUsage("coffee");
      }
      triggerHaptic("medium");
    } catch {
      setErrorMsg("تعذر تحليل الصورة حالياً. تأكد من وضوح الصورة وحاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!result || !result.valid) return;
    addJournalEntry({
      type: "coffee",
      title: result.headlineAr,
      content: `${result.visualObservationsAr}\n\nالقاع: ${result.pastZoneAr}\nالوسط: ${result.presentZoneAr}\nالحافة: ${result.futureZoneAr}`,
    });
    setSavedNotice(true);
    triggerHaptic("light");
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="editorial-split-2" style={{ background: "var(--bg-surface)" }}>
      {/* Right Pane: Atmospheric Photographic Studio Preview */}
      <div className="editorial-pane">
        <span className="eyebrow">
          <Coffee size={14} />
          استوديو قراءة الفنجان البصري المباشر
        </span>
        <h2 className="font-serif" style={{ fontSize: "clamp(1.75rem, 2.8vw, 2.4rem)", lineHeight: 1.25 }}>
          قراءة فعلية لخطوط وتشكيلات فنجانك من الصورة الحقيقية
        </h2>
        <p style={{ fontSize: "0.93rem", color: "var(--ink-secondary)" }}>
          التقط صورة واضحة لفنجان قهوتك من الأعلى؛ يفحص المحرك البصري الهجين توزيع البن والخطوط الفعلية في القاع والوسط والحافة ويصيغ لك قراءة ثقافية وترفيهية فريدة خاصة بفنجانك.
        </p>

        <div className="photo-frame" style={{ aspectRatio: "4 / 3" }}>
          <img
            src={previewUrl || assetPath("/images/studio-coffee.webp")}
            alt="استوديو قراءة الفنجان العربي الفاخر"
            loading="lazy"
          />
          <div className="photo-overlay-caption">
            <span className="eyebrow" style={{ color: "#E7CB8F" }}>
              خريطة المناطق الثلاث الفعلية
            </span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem", marginTop: "0.5rem", fontSize: "0.78rem" }}>
              <div style={{ borderTop: "1px solid rgba(231,203,143,0.4)", paddingTop: "0.35rem" }}>
                <strong>القاع</strong>
                <div style={{ opacity: 0.8 }}>جذور القصة</div>
              </div>
              <div style={{ borderTop: "1px solid rgba(231,203,143,0.4)", paddingTop: "0.35rem" }}>
                <strong>الوسط</strong>
                <div style={{ opacity: 0.8 }}>الواقع الحاضر</div>
              </div>
              <div style={{ borderTop: "1px solid rgba(231,203,143,0.4)", paddingTop: "0.35rem" }}>
                <strong>الحافة</strong>
                <div style={{ opacity: 0.8 }}>الأفق والنصيحة</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Left Pane: Interactive Vision Upload + 3-Zone Symbol Selector + Real Reading Output */}
      <div className="editorial-pane">
        <div className="arch-tabs">
          <button
            type="button"
            className={`arch-tab${mode === "vision" ? " active" : ""}`}
            onClick={() => setMode("vision")}
          >
            التحليل البصري المباشر (الكاميرا)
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
                border: "1.5px dashed var(--hairline-strong)",
                borderRadius: "20px",
                background: "var(--bg-canvas)",
                padding: "1.8rem 1.25rem",
                textAlign: "center",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "inline-flex", gap: "0.75rem", color: "var(--gold)", marginBottom: "0.65rem" }}>
                <Camera size={24} strokeWidth={1.5} />
                <Upload size={24} strokeWidth={1.5} />
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                {previewUrl ? "تم اختيار صورة الفنجان — اضغط لتغييرها" : "اضغط لالتقاط صورة الفنجان بالكاميرا أو رفعها"}
              </div>
              <p style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "0.35rem" }}>
                صوّر الفنجان من الأعلى بإضاءة واضحة — يرفض النظام تلقائياً الصور غير الواضحة أو غير المتعلقة بالفنجان.
              </p>
            </div>

            <button
              type="button"
              id="run-coffee-vision-btn"
              className="btn-primary"
              onClick={runReading}
              disabled={loading || !imageBase64}
              style={{ justifyContent: "center" }}
            >
              {loading ? <Loader2 size={16} className="spin" /> : <Eye size={16} />}
              <span>{loading ? "جارٍ فحص خطوط وتشكيلات فنجانك بدقة..." : "ابدأ قراءة الفنجان الحقيقية"}</span>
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
                1. الرمز الأقرب في قاع الفنجان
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
                2. الرمز الظاهر في وسط الفنجان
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
                3. الرمز القريب من حافة الفنجان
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
              style={{ justifyContent: "center" }}
            >
              <Coffee size={15} />
              <span>اقرأ فنجاني الآن</span>
            </button>
          </div>
        )}

        {/* Native Ad #2 (Middle of Coffee Reading Studio) */}
        <NativeAdSlot slotKey="page-mid" size="small" />

        {/* Quota / Store Subscription Upgrade Notice (Ready for Google Play / App Store Billing) */}
        {quotaBlocked && (
          <div
            style={{
              padding: "1.1rem",
              borderRadius: "18px",
              background: "var(--bg-canvas)",
              border: "1px solid var(--gold)",
              display: "flex",
              flexDirection: "column",
              gap: "0.6rem",
            }}
          >
            <strong style={{ color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
              <Crown size={16} /> وصلت إلى الحد اليومي المجاني لتحليل الصور
            </strong>
            <p style={{ fontSize: "0.85rem", color: "var(--ink-secondary)", margin: 0 }}>
              اشترك في باقة «أبراج VIP» للحصول على قراءات يومية مفتوحة للفنجان وملامح الوجه وكف اليد بدون حدود.
            </p>
            <Link href="/vip" className="btn-primary btn-sm" style={{ width: "fit-content" }}>
              ترقية الحساب إلى VIP
            </Link>
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              padding: "0.9rem 1rem",
              borderRadius: "16px",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
              color: "var(--ink-primary)",
              fontSize: "0.86rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <AlertCircle size={17} style={{ color: "#f87171", flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Invalid Photo Rejection Card */}
        {result && !result.valid && (
          <div
            id="coffee-invalid-notice"
            style={{
              marginTop: "0.5rem",
              padding: "1.1rem 1.2rem",
              borderRadius: "18px",
              background: "var(--bg-canvas)",
              border: "1px solid rgba(245, 158, 11, 0.45)",
              display: "flex",
              flexDirection: "column",
              gap: "0.55rem",
            }}
          >
            <strong style={{ color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.45rem", fontSize: "0.95rem" }}>
              <AlertCircle size={17} />
              الصورة لا تُظهر فنجان قهوة واضحاً
            </strong>
            <p style={{ fontSize: "0.87rem", color: "var(--ink-secondary)", margin: 0, lineHeight: 1.7 }}>
              {result.rejectionReasonAr}
            </p>
            <button
              type="button"
              className="btn-outline btn-sm"
              style={{ width: "fit-content" }}
              onClick={() => fileRef.current?.click()}
            >
              تصوير أو اختيار صورة فنجان أخرى
            </button>
          </div>
        )}

        {/* Real Visual Reading Output */}
        {result && result.valid && (
          <div
            id="coffee-reading-output"
            style={{
              marginTop: "0.5rem",
              borderTop: "1px solid var(--hairline-strong)",
              paddingTop: "1.15rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.8rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
              <span className="tag-pill tag-pill-gold">
                <ShieldCheck size={12} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                {result.provider === "gemini_vision"
                  ? "تحليل بصري حي لخطوط الفنجان"
                  : "تحليل بصري محلي لتوزيع البن"}
              </span>
              <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                {result.detectedSymbolsAr.map((sym) => (
                  <span key={sym} className="tag-pill" style={{ fontSize: "0.72rem" }}>
                    {sym}
                  </span>
                ))}
              </div>
            </div>

            <h3 className="font-serif" style={{ fontSize: "1.35rem", color: "var(--gold)", margin: 0 }}>
              {result.headlineAr}
            </h3>

            {result.visualObservationsAr && (
              <div
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "14px",
                  background: "var(--bg-canvas)",
                  border: "1px solid var(--hairline)",
                  fontSize: "0.85rem",
                  color: "var(--ink-primary)",
                  lineHeight: 1.75,
                }}
              >
                <strong style={{ color: "var(--gold)", display: "block", marginBottom: "0.25rem", fontSize: "0.8rem" }}>
                  ما تم رصده فعلياً في فنجانك:
                </strong>
                {result.visualObservationsAr}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", margin: 0, lineHeight: 1.75 }}>
                <strong style={{ color: "var(--ink-primary)" }}>القاع: </strong>
                {result.pastZoneAr}
              </p>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", margin: 0, lineHeight: 1.75 }}>
                <strong style={{ color: "var(--ink-primary)" }}>الوسط: </strong>
                {result.presentZoneAr}
              </p>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-primary)", margin: 0, lineHeight: 1.75 }}>
                <strong style={{ color: "var(--gold)" }}>الحافة والأفق: </strong>
                {result.futureZoneAr}
              </p>
            </div>

            <blockquote className="advice-quote">{result.goldenAdviceAr}</blockquote>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                {result.relatedSymbols.map((s) => (
                  <Link key={s.slug} href={`/coffee-reading/${s.slug}`} className="tag-pill tag-pill-gold">
                    موسوعة رمز {s.nameAr}
                  </Link>
                ))}
              </div>
              <button type="button" className="btn-outline btn-sm" onClick={handleSave}>
                <CheckCircle2 size={14} />
                <span>{savedNotice ? "تم الحفظ ✓" : "حفظ في دفتري"}</span>
              </button>
            </div>

            <p style={{ fontSize: "0.74rem", color: "var(--ink-muted)", margin: 0 }}>{result.disclaimerAr}</p>
          </div>
        )}
      </div>
    </div>
  );
}
