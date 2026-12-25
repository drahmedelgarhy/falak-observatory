"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Crown,
  Loader2,
  ScanFace,
  ShieldCheck,
  Smile,
  Upload,
} from "lucide-react";
import { FACE_FEATURE_OPTIONS } from "@/data/entertainment-studios";
import { ARTICLE_IMAGE_LIBRARY } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { analyzeFaceHybrid, type HybridFaceResult } from "@/lib/hybrid-vision";
import { getVisionQuotaStatus, recordVisionAnalysisUsage } from "@/lib/vision-quota";
import { useAbragAuth } from "./AuthProvider";
import { triggerHaptic } from "@/lib/native-bridge";
import { requestCoinOrAdUnlock } from "./CoinGateModal";
import { NativeAdSlot } from "./NativeAdSlot";
import { addJournalEntry } from "@/lib/user-store";

export function FaceReadingStudio() {
  const { isAdmin } = useAbragAuth();
  const [selectedShape, setSelectedShape] = useState("shape-oval");
  const [selectedEyes, setSelectedEyes] = useState("eyes-wide");
  const [selectedBrows, setSelectedBrows] = useState("brows-straight");
  const [selectedSmile, setSelectedSmile] = useState("smile-warm");

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [visionResult, setVisionResult] = useState<HybridFaceResult | null>(null);
  const [quotaBlocked, setQuotaBlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [manualAnalyzed, setManualAnalyzed] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const chosen = [selectedShape, selectedEyes, selectedBrows, selectedSmile]
    .map((id) => FACE_FEATURE_OPTIONS.find((f) => f.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const manualCharisma = Math.round(
    chosen.reduce((acc, item) => acc + item.charismaScore, 0) / Math.max(1, chosen.length)
  );

  const runRealFaceAnalysis = async (dataUrl: string) => {
    setErrorMsg(null);
    setQuotaBlocked(false);

    const quota = getVisionQuotaStatus(isAdmin);
    if (!quota.allowed) {
      setQuotaBlocked(true);
      return;
    }

    const ok = await requestCoinOrAdUnlock("تحليل ملامح الوجه البصري", "face");
    if (!ok) return;

    setLoading(true);
    setVisionResult(null);
    try {
      const analysis = await analyzeFaceHybrid(dataUrl);
      setVisionResult(analysis);
      if (analysis.valid) {
        recordVisionAnalysisUsage("face");
        if (analysis.matchedIds?.shape) setSelectedShape(analysis.matchedIds.shape);
        if (analysis.matchedIds?.eyes) setSelectedEyes(analysis.matchedIds.eyes);
        if (analysis.matchedIds?.brows) setSelectedBrows(analysis.matchedIds.brows);
        if (analysis.matchedIds?.smile) setSelectedSmile(analysis.matchedIds.smile);
      }
      triggerHaptic("medium");
    } catch {
      setErrorMsg("تعذر تحليل ملامح الصورة حالياً. يرجى المحاولة بصورة أوضح للوجه.");
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : null;
      if (!dataUrl) return;
      setPreviewUrl(dataUrl);
      void runRealFaceAnalysis(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (visionResult?.valid) {
      addJournalEntry({
        type: "coffee",
        title: `تحليل ملامح الوجه — ${visionResult.smileStatusAr} (${visionResult.charismaScore}%)`,
        content: `${visionResult.expressionSummaryAr}\n\n${visionResult.practicalAdviceAr}`,
      });
    } else {
      addJournalEntry({
        type: "coffee",
        title: `قراءة ملامح الوجه الترفيهية — كاريزما ${manualCharisma}%`,
        content: chosen.map((c) => `${c.groupLabelAr}: ${c.labelAr}`).join(" · "),
      });
    }
    setSavedNotice(true);
    triggerHaptic("light");
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const groups: Array<{
    key: "shape" | "eyes" | "brows" | "smile";
    title: string;
    value: string;
    setter: (v: string) => void;
  }> = [
    { key: "shape", title: "1. شكل الوجه العام", value: selectedShape, setter: setSelectedShape },
    { key: "eyes", title: "2. نظرة العيون", value: selectedEyes, setter: setSelectedEyes },
    { key: "brows", title: "3. رسمة الحاجبين", value: selectedBrows, setter: setSelectedBrows },
    { key: "smile", title: "4. تعبير الابتسامة", value: selectedSmile, setter: setSelectedSmile },
  ];

  const displayCharisma = visionResult?.valid ? visionResult.charismaScore : manualCharisma;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div className="editorial-split-2">
        {/* Input Column */}
        <div className="editorial-pane">
          <span className="zero-prediction-pill" style={{ width: "fit-content" }}>
            <ShieldCheck size={14} />
            <span>تحليل بصري حقيقي للتعبيرات والملامح · 0% تنبؤ بالغيب</span>
          </span>
          <h2 className="font-serif" style={{ fontSize: "1.5rem", marginTop: "0.35rem" }}>
            اكتشف تعبير وجهك الحقيقي ومؤشر الكاريزما من صورتك
          </h2>
          <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
            ارفع صورة واضحة لوجهك؛ يقرأ المحرك البصري الهجين تعبيرك الفعلي (هل أنت مبتسم أم جاد وهادئ)، شكل الوجه، نظرة العين، ورسمة الحاجبين ليقدم قراءة فريدة لكل صورة، كما يمكنك التخصيص اليدوي أدناه.
          </p>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.65rem",
              padding: "1.4rem",
              borderRadius: "24px",
              border: "2px dashed var(--hairline-strong)",
              background: "var(--bg-canvas)",
              cursor: "pointer",
              textAlign: "center",
            }}
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="معاينة صورة الوجه"
                style={{ width: "120px", height: "120px", borderRadius: "24px", objectFit: "cover", border: "2px solid var(--gold)" }}
              />
            ) : (
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "18px",
                  background: "var(--gold-soft)",
                  display: "grid",
                  placeItems: "center",
                  color: "var(--gold)",
                }}
              >
                <Camera size={26} />
              </div>
            )}
            <strong style={{ fontSize: "0.92rem" }}>
              {loading
                ? "جارٍ فحص تعبيرات الوجه والابتسامة بدقة..."
                : previewUrl
                  ? "تغيير الصورة وإعادة التحليل البصري"
                  : "التقط أو ارفع صورة واضحة لوجهك للتحليل الفعلي"}
            </strong>
            <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              <Upload size={13} /> لا نُخزّن صورك نهائياً — تُحلَّل لحظياً فقط
            </span>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoSelect} style={{ display: "none" }} />
          </label>

          {previewUrl && !loading && (
            <button
              type="button"
              id="rerun-face-vision-btn"
              className="btn-primary"
              style={{ justifyContent: "center" }}
              onClick={() => void runRealFaceAnalysis(previewUrl)}
            >
              <ScanFace size={16} />
              <span>إعادة تحليل ملامح الصورة الآن</span>
            </button>
          )}

          {quotaBlocked && (
            <div
              style={{
                padding: "1rem",
                borderRadius: "16px",
                background: "var(--bg-canvas)",
                border: "1px solid var(--gold)",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              <strong style={{ color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <Crown size={15} /> وصلت إلى الحد اليومي المجاني لتحليل الصور
              </strong>
              <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", margin: 0 }}>
                اشترك في باقة «أبراج VIP» للاستمتاع بتحليل غير محدود للملامح والكف والفنجان.
              </p>
              <Link href="/vip" className="btn-primary btn-sm" style={{ width: "fit-content" }}>
                الترقية إلى VIP
              </Link>
            </div>
          )}

          {errorMsg && (
            <div style={{ padding: "0.85rem", borderRadius: "14px", background: "rgba(239,68,68,0.1)", color: "var(--ink-primary)", fontSize: "0.85rem" }}>
              {errorMsg}
            </div>
          )}

          {/* Optional Manual Feature Selectors */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem", marginTop: "0.35rem" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
              أو اختر ملامحك يدوياً للمقارنة والاستكشاف:
            </div>
            {groups.map((g) => (
              <div key={g.key}>
                <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--gold)", marginBottom: "0.45rem" }}>
                  {g.title}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                  {FACE_FEATURE_OPTIONS.filter((opt) => opt.group === g.key).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`filter-chip${g.value === opt.id ? " active" : ""}`}
                      onClick={() => {
                        g.setter(opt.id);
                        setVisionResult(null);
                        setManualAnalyzed(true);
                        triggerHaptic("light");
                      }}
                    >
                      {opt.labelAr}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Result Column */}
        <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="photo-frame" style={{ aspectRatio: "16 / 9", marginBottom: "1.1rem" }}>
              <img src={previewUrl || assetPath(ARTICLE_IMAGE_LIBRARY.studiosCover)} alt="نتيجة تحليل ملامح الوجه" />
              <div className="photo-overlay-caption">
                <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
                  {loading
                    ? "جارٍ المسح البصري للتعبيرات..."
                    : visionResult && !visionResult.valid
                      ? "لم يتم رصد وجه في الصورة"
                      : visionResult?.valid
                        ? `مؤشر الكاريزما والحضور: ${displayCharisma}% · ${visionResult.isSmiling ? "تعبير مبتسم" : "تعبير هادئ / جاد"}`
                        : `مؤشر الكاريزما الترفيهي: ${displayCharisma}%`}
                </span>
                <div className="font-serif" style={{ fontSize: "1.3rem", marginTop: "0.3rem", color: "#fff" }}>
                  <Smile size={18} style={{ display: "inline", marginInlineEnd: "0.35rem" }} />
                  {visionResult && !visionResult.valid
                    ? "بانتظار صورة واضحة لوجهك"
                    : visionResult?.valid
                      ? visionResult.smileStatusAr
                      : manualAnalyzed
                        ? "بطاقة انطباعك الأول ونقاط حضورك"
                        : "ارفع صورة وجهك لتقرأ المنصة تعبيراتك الفعلية"}
                </div>
              </div>
            </div>

            {/* Native Ad #2 (Middle of Face Reading Studio) */}
            <NativeAdSlot slotKey="page-mid" size="small" />

            {loading && (
              <div
                style={{
                  padding: "1.5rem",
                  borderRadius: "20px",
                  background: "var(--bg-canvas)",
                  border: "1px solid var(--hairline)",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.6rem",
                }}
              >
                <Loader2 size={24} className="spin" style={{ color: "var(--gold)" }} />
                <strong style={{ fontSize: "0.94rem" }}>جارٍ تحليل الابتسامة وشكل الوجه ونظرة العين...</strong>
                <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                  يتم فحص الملامح الحقيقية في الصورة لإعداد تقرير مخصص لك.
                </span>
              </div>
            )}

            {/* Rejection Card for Non-Face Photos */}
            {!loading && visionResult && !visionResult.valid && (
              <div
                id="face-invalid-notice"
                style={{
                  padding: "1.15rem 1.25rem",
                  borderRadius: "20px",
                  background: "var(--bg-canvas)",
                  border: "1px solid rgba(245, 158, 11, 0.45)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.55rem",
                }}
              >
                <strong style={{ color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                  <AlertCircle size={17} /> لم يتم رصد وجه بشري واضح في الصورة
                </strong>
                <p style={{ fontSize: "0.87rem", color: "var(--ink-secondary)", margin: 0, lineHeight: 1.75 }}>
                  {visionResult.rejectionReasonAr}
                </p>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  style={{ width: "fit-content" }}
                  onClick={() => fileRef.current?.click()}
                >
                  اختيار صورة أخرى للوجه
                </button>
              </div>
            )}

            {/* Real Photo Analysis Output */}
            {!loading && visionResult?.valid && (
              <div id="face-vision-output" style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <div
                  style={{
                    padding: "1.05rem 1.15rem",
                    borderRadius: "20px",
                    background: "var(--bg-canvas)",
                    border: "1px solid var(--gold)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
                    <strong style={{ color: "var(--gold)", fontSize: "0.96rem" }}>
                      حالة التعبير المرصودة: {visionResult.smileStatusAr}
                    </strong>
                    <span className="tag-pill tag-pill-gold">
                      مقياس الابتسامة: {visionResult.smilePct}%
                    </span>
                  </div>
                  <p style={{ fontSize: "0.88rem", color: "var(--ink-primary)", lineHeight: 1.78, margin: 0 }}>
                    {visionResult.expressionSummaryAr}
                  </p>
                  {visionResult.strengthsAr.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.65rem" }}>
                      {visionResult.strengthsAr.map((st) => (
                        <span key={st} className="tag-pill" style={{ fontSize: "0.73rem" }}>
                          {st}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    padding: "0.95rem 1.1rem",
                    borderRadius: "18px",
                    background: "var(--bg-canvas)",
                    border: "1px solid var(--hairline)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.55rem",
                    fontSize: "0.86rem",
                    color: "var(--ink-secondary)",
                    lineHeight: 1.72,
                  }}
                >
                  <div>
                    <strong style={{ color: "var(--gold)" }}>شكل الوجه: </strong>
                    {visionResult.faceShapeAr}
                  </div>
                  <div>
                    <strong style={{ color: "var(--gold)" }}>نظرة العيون: </strong>
                    {visionResult.eyesImpressionAr}
                  </div>
                  <div>
                    <strong style={{ color: "var(--gold)" }}>رسمة الحاجبين: </strong>
                    {visionResult.browsImpressionAr}
                  </div>
                </div>

                <div
                  style={{
                    padding: "0.95rem 1.1rem",
                    borderRadius: "18px",
                    background: "var(--bg-canvas)",
                    border: "1px solid var(--hairline)",
                    fontSize: "0.85rem",
                    color: "var(--emerald)",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "0.45rem",
                    lineHeight: 1.7,
                  }}
                >
                  <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: "0.2rem" }} />
                  <span>
                    <strong>نصيحة عملية لحضورك:</strong> {visionResult.practicalAdviceAr}
                  </span>
                </div>

                <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                  {visionResult.provider === "gemini_vision"
                    ? "تم التحليل عبر المحرك البصري الذكي (Firebase AI Logic)"
                    : "تم التحليل محلياً عبر قياس 478 نقطة وجهية (MediaPipe Face Landmarker)"}
                </span>
              </div>
            )}

            {/* Manual Feature Fallback Cards (when no photo uploaded or user picked manual chips) */}
            {!loading && !visionResult && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                {chosen.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: "1rem 1.15rem",
                      borderRadius: "20px",
                      background: "var(--bg-canvas)",
                      border: "1px solid var(--hairline)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.35rem" }}>
                      <strong style={{ color: "var(--gold)", fontSize: "0.95rem" }}>
                        {item.groupLabelAr}: {item.labelAr}
                      </strong>
                      <span className="tag-pill">{item.charismaScore}%</span>
                    </div>
                    <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", lineHeight: 1.75 }}>
                      {item.impressionAr}
                    </p>
                    <div style={{ fontSize: "0.82rem", color: "var(--emerald)", marginTop: "0.45rem", display: "flex", alignItems: "flex-start", gap: "0.4rem" }}>
                      <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: "0.2rem" }} />
                      <span><strong>نصيحة عملية:</strong> {item.tipAr}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--hairline)" }}>
            <button type="button" className="btn-outline btn-sm" onClick={handleSave}>
              {savedNotice ? "تم الحفظ في ملفك الشخصي ✓" : "حفظ النتيجة في دفتري الشخصي"}
            </button>
            <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
              لأغراض الترفيه الثقافي وتطوير مهارات التواصل فقط.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
