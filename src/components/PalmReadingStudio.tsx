"use client";

import React, { useState } from "react";
import { Camera, CheckCircle2, Hand, ShieldCheck, Sparkles } from "lucide-react";
import { PALM_LINE_PROFILES } from "@/data/entertainment-studios";
import { ARTICLE_IMAGE_LIBRARY } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { triggerHaptic } from "@/lib/native-bridge";
import { addJournalEntry } from "@/lib/user-store";

export function PalmReadingStudio() {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "heart-curved",
    "head-long",
    "vitality-deep",
    "ambition-clear",
  ]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const toggleProfile = (id: string) => {
    triggerHaptic("light");
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(typeof reader.result === "string" ? reader.result : null);
      const hash = file.size + file.name.length;
      const pickHeart = hash % 2 === 0 ? "heart-curved" : "heart-straight";
      const pickHead = (hash >> 1) % 2 === 0 ? "head-long" : "head-creative";
      setSelectedIds([pickHeart, pickHead, "vitality-deep", "ambition-clear"]);
      triggerHaptic("medium");
    };
    reader.readAsDataURL(file);
  };

  const activeProfiles = PALM_LINE_PROFILES.filter((p) => selectedIds.includes(p.id));

  const handleSave = () => {
    addJournalEntry({
      type: "coffee",
      title: "قراءة كف اليد الترفيهية — تحليل السمات الشخصية",
      content: activeProfiles.map((p) => `${p.lineNameAr}: ${p.patternLabelAr}`).join(" · "),
    });
    setSavedNotice(true);
    triggerHaptic("light");
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="editorial-split-2">
      {/* Left Interactive Selector & Local Image Preview */}
      <div className="editorial-pane">
        <span className="zero-prediction-pill" style={{ width: "fit-content" }}>
          <ShieldCheck size={14} />
          <span>قراءة ثقافية وترفيهية لسمات الشخصية · 0% تنبؤ بالغيب</span>
        </span>
        <h2 className="font-serif" style={{ fontSize: "1.48rem", marginTop: "0.35rem" }}>
          اختر أنماط خطوط الكف للاستمتاع بقراءة ترفيهية ونصائح تطوير ذات قوية
        </h2>
        <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
          في التراث الثقافي العالمي، استُخدمت خطوط الكف كلعبة ترفيهية للتأمل في سمات الشخصية (العاطفة، أسلوب التفكير، الحيوية، والطموح). اختر الأنماط الأقرب إليك أو التقط صورة محلية لا تُرسل لأي خادم.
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
              alt="صورة الكف المحلية"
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
            {previewUrl ? "تحديث صورة الكف (معالجة محلية)" : "تصوير أو اختيار صورة الكف (اختياري — محلياً فقط)"}
          </strong>
          <input type="file" accept="image/*" onChange={handlePhotoSelect} style={{ display: "none" }} />
        </label>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.7rem", marginTop: "0.5rem" }}>
          {PALM_LINE_PROFILES.map((item) => {
            const active = selectedIds.includes(item.id);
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
            <img src={assetPath(ARTICLE_IMAGE_LIBRARY.studiosCover)} alt="استوديو قراءة كف اليد الترفيهي" />
            <div className="photo-overlay-caption">
              <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
                <Hand size={13} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                تم تحليل {activeProfiles.length} سمات ترفيهية
              </span>
              <div className="font-serif" style={{ fontSize: "1.35rem", marginTop: "0.3rem", color: "#fff" }}>
                تقرير الشخصية والعمل والإيجابية الترفيهي
              </div>
            </div>
          </div>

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
                    <Sparkles size={14} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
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
