"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Crown,
  Hand,
  Loader2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { PALM_LINE_PROFILES } from "@/data/entertainment-studios";
import { ARTICLE_IMAGE_LIBRARY } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { analyzePalmHybrid, type HybridPalmResult } from "@/lib/hybrid-vision";
import { getVisionQuotaStatus, recordVisionAnalysisUsage } from "@/lib/vision-quota";
import { useAbragAuth } from "./AuthProvider";
import { triggerHaptic } from "@/lib/native-bridge";
import { requestCoinOrAdUnlock } from "./CoinGateModal";
import { NativeAdSlot } from "./NativeAdSlot";
import { addJournalEntry } from "@/lib/user-store";

export function PalmReadingStudio() {
  const { isAdmin } = useAbragAuth();
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "heart-curved",
    "head-long",
    "vitality-deep",
    "ambition-clear",
  ]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [visionResult, setVisionResult] = useState<HybridPalmResult | null>(null);
  const [quotaBlocked, setQuotaBlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const toggleProfile = (id: string) => {
    triggerHaptic("light");
    setVisionResult(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const runRealPalmAnalysis = async (dataUrl: string) => {
    setErrorMsg(null);
    setQuotaBlocked(false);

    const quota = getVisionQuotaStatus(isAdmin);
    if (!quota.allowed) {
      setQuotaBlocked(true);
      return;
    }

    const ok = await requestCoinOrAdUnlock("قراءة كف اليد البصرية", "palm");
    if (!ok) return;

    setLoading(true);
    setVisionResult(null);
    try {
      const analysis = await analyzePalmHybrid(dataUrl);
      setVisionResult(analysis);
      if (analysis.valid) {
        recordVisionAnalysisUsage("palm");
      }
      triggerHaptic("medium");
    } catch {
      setErrorMsg("تعذر تحليل صورة الكف حالياً. يرجى تصوير باطن الكف بإضاءة واضحة والمحاولة مجدداً.");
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
      void runRealPalmAnalysis(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const activeProfiles = PALM_LINE_PROFILES.filter((p) => selectedIds.includes(p.id));

  const handleSave = () => {
    if (visionResult?.valid) {
      addJournalEntry({
        type: "coffee",
        title: `قراءة كف اليد الفعلية — ${visionResult.handSideAr}`,
        content: `${visionResult.summaryAr}\n\n${visionResult.lines
          .map((l) => `${l.lineNameAr}: ${l.observedVisualAr}`)
          .join("\n")}`,
      });
    } else {
      addJournalEntry({
        type: "coffee",
        title: "قراءة كف اليد الترفيهية — تحليل السمات الشخصية",
        content: activeProfiles.map((p) => `${p.lineNameAr}: ${p.patternLabelAr}`).join(" · "),
      });
    }
    setSavedNotice(true);
    triggerHaptic("light");
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="editorial-split-2">
      {/* Left Interactive Selector & Real Palm Photo Upload */}
      <div className="editorial-pane">
        <span className="zero-prediction-pill" style={{ width: "fit-content" }}>
          <ShieldCheck size={14} />
          <span>قراءة بصرية فعلية لخطوط الكف وسمات الشخصية · 0% تنبؤ بالغيب</span>
        </span>
        <h2 className="font-serif" style={{ fontSize: "1.48rem", marginTop: "0.35rem" }}>
          صوّر راحة يدك المفتوحة لقراءة خطوط الكف الفعلية ونصائح تطوير الذات
        </h2>
        <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
          يفحص المحرك البصري الهجين شكل كفك وتناسب الأصابع ووضوح الخطوط الأربعة الفعلية (المشاعر، التفكير، الحيوية، الطموح) في صورتك، مع إمكانية الاستكشاف اليدوي للأنماط أدناه.
        </p>

        <label
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.6rem",
            padding: "1.35rem",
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
              alt="صورة كف اليد"
              style={{ width: "120px", height: "120px", borderRadius: "22px", objectFit: "cover", border: "2px solid var(--gold)" }}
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
              ? "جارٍ فحص خطوط راحة اليد بدقة..."
              : previewUrl
                ? "تحديث صورة الكف وإعادة القراءة الفعلية"
                : "التقط أو اختر صورة واضحة لباطن كف يدك المفتوح"}
          </strong>
          <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
            <Upload size={13} /> إضاءة واضحة + باطن الكف مفتوح — لا نُخزّن صورك أبداً
          </span>
          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoSelect} style={{ display: "none" }} />
        </label>

        {previewUrl && !loading && (
          <button
            type="button"
            id="rerun-palm-vision-btn"
            className="btn-primary"
            style={{ justifyContent: "center" }}
            onClick={() => void runRealPalmAnalysis(previewUrl)}
          >
            <Hand size={16} />
            <span>إعادة تحليل خطوط الكف الآن</span>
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
              اشترك في باقة «أبراج VIP» للحصول على قراءات يومية مفتوحة لكف اليد والفنجان والوجه.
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

        <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginTop: "0.35rem" }}>
          أو استكشف أنماط الخطوط يدوياً:
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.7rem" }}>
          {PALM_LINE_PROFILES.map((item) => {
            const active = !visionResult && selectedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleProfile(item.id)}
                style={{
                  textAlign: "start",
                  padding: "0.95rem 1.05rem",
                  borderRadius: "20px",
                  border: active ? "2px solid var(--gold)" : "1px solid var(--hairline)",
                  background: active ? "var(--gold-soft)" : "var(--bg-canvas)",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: "0.75rem", color: "var(--gold)", fontWeight: 700 }}>{item.lineNameAr}</div>
                <strong style={{ display: "block", fontSize: "0.95rem", marginTop: "0.15rem" }}>{item.symbolTitleAr}</strong>
                <span style={{ fontSize: "0.78rem", color: "var(--ink-secondary)" }}>{item.patternLabelAr}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Reading Output */}
      <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="photo-frame" style={{ aspectRatio: "16 / 9", marginBottom: "1.1rem" }}>
            <img src={previewUrl || assetPath(ARTICLE_IMAGE_LIBRARY.studiosCover)} alt="استوديو قراءة كف اليد" />
            <div className="photo-overlay-caption">
              <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
                <Hand size={13} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                {loading
                  ? "جارٍ فحص خطوط الكف الفعلية..."
                  : visionResult && !visionResult.valid
                    ? "لم يتم رصد كف مفتوح في الصورة"
                    : visionResult?.valid
                      ? `${visionResult.handSideAr} · ${visionResult.palmTypeAr}`
                      : `تم اختيار ${activeProfiles.length} سمات ترفيهية`}
              </span>
              <div className="font-serif" style={{ fontSize: "1.3rem", marginTop: "0.3rem", color: "#fff" }}>
                {visionResult && !visionResult.valid
                  ? "بانتظار صورة واضحة لباطن الكف"
                  : visionResult?.valid
                    ? "تقرير خطوط كفك الفعلية وسمات الشخصية"
                    : "تقرير الشخصية والعمل والإيجابية الترفيهي"}
              </div>
            </div>
          </div>

          {/* Native Ad #2 (Middle of Palm Reading Studio) */}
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
              <strong style={{ fontSize: "0.94rem" }}>جارٍ قراءة مسارات الخطوط وتناسب الكف...</strong>
              <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                يتم فحص باطن الكف الفعلي لإصدار تحليل فريد خاص بصورتك.
              </span>
            </div>
          )}

          {/* Invalid Non-Palm Photo Card */}
          {!loading && visionResult && !visionResult.valid && (
            <div
              id="palm-invalid-notice"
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
                <AlertCircle size={17} /> لم يتم رصد باطن كف يد مفتوح في الصورة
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
                تصوير أو اختيار صورة كف أخرى
              </button>
            </div>
          )}

          {/* Real Vision Palm Lines Output */}
          {!loading && visionResult?.valid && (
            <div id="palm-vision-output" style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <div
                style={{
                  padding: "0.95rem 1.15rem",
                  borderRadius: "18px",
                  background: "var(--bg-canvas)",
                  border: "1px solid var(--gold)",
                  fontSize: "0.87rem",
                  color: "var(--ink-primary)",
                  lineHeight: 1.75,
                }}
              >
                <strong style={{ color: "var(--gold)", display: "block", marginBottom: "0.25rem" }}>
                  الملاحظة البصرية العامة لكفك ({visionResult.handSideAr}):
                </strong>
                {visionResult.summaryAr}
              </div>

              {visionResult.lines.map((line) => (
                <div
                  key={line.lineNameAr}
                  style={{
                    padding: "1.05rem 1.2rem",
                    borderRadius: "20px",
                    background: "var(--bg-canvas)",
                    border: "1px solid var(--hairline)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <strong style={{ color: "var(--gold)", fontSize: "0.95rem" }}>{line.lineNameAr}</strong>
                    <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                      {line.traitsAr.map((t) => (
                        <span key={t} className="tag-pill" style={{ fontSize: "0.7rem" }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--ink-primary)", marginTop: "0.45rem", lineHeight: 1.7 }}>
                    <strong>ما يظهر في صورتك: </strong>
                    {line.observedVisualAr}
                  </p>
                  <p style={{ fontSize: "0.85rem", color: "var(--ink-secondary)", marginTop: "0.3rem", lineHeight: 1.75 }}>
                    {line.personalityInsightAr}
                  </p>
                  <div style={{ fontSize: "0.82rem", color: "var(--emerald)", marginTop: "0.45rem", display: "flex", alignItems: "flex-start", gap: "0.4rem" }}>
                    <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: "0.2rem" }} />
                    <span><strong>نصيحة عملية:</strong> {line.practicalAdviceAr}</span>
                  </div>
                </div>
              ))}

              <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                {visionResult.provider === "gemini_vision"
                  ? "تم التحليل عبر المحرك البصري الذكي (Firebase AI Logic)"
                  : "تم التحليل محلياً عبر مسح 21 مفصلاً وكثافة خطوط الكف (MediaPipe Hand Landmarker)"}
              </span>
            </div>
          )}

          {/* Manual Fallback Cards */}
          {!loading && !visionResult && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {activeProfiles.map((prof) => (
                <div
                  key={prof.id}
                  style={{
                    padding: "1.05rem 1.2rem",
                    borderRadius: "22px",
                    background: "var(--bg-canvas)",
                    border: "1px solid var(--hairline)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <strong style={{ color: "var(--gold)", fontSize: "0.96rem" }}>
                      {prof.lineNameAr} · {prof.symbolTitleAr}
                    </strong>
                    <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                      {prof.traitsAr.map((t) => (
                        <span key={t} className="tag-pill" style={{ fontSize: "0.7rem" }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", marginTop: "0.45rem", lineHeight: 1.78 }}>
                    {prof.culturalMeaningAr} {prof.personalityInsightAr}
                  </p>
                  <div style={{ fontSize: "0.83rem", color: "var(--emerald)", marginTop: "0.5rem", display: "flex", alignItems: "flex-start", gap: "0.4rem" }}>
                    <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: "0.2rem" }} />
                    <span><strong>نصيحة عملية قوية:</strong> {prof.practicalAdviceAr}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--hairline)" }}>
          <button type="button" className="btn-outline btn-sm" onClick={handleSave}>
            {savedNotice ? "تم الحفظ في ملفك الشخصي ✓" : "حفظ التقرير في دفتري"}
          </button>
          <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
            محتوى ترفيهي ثقافي خالٍ تماماً من التنبؤ بالمستقبل.
          </span>
        </div>
      </div>
    </div>
  );
}
