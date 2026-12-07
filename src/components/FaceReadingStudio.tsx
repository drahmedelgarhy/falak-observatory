"use client";

import React, { useState } from "react";
import { Camera, CheckCircle2, ShieldCheck, Smile, Sparkles, Upload } from "lucide-react";
import { FACE_FEATURE_OPTIONS } from "@/data/entertainment-studios";
import { ARTICLE_IMAGE_LIBRARY } from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { triggerHaptic } from "@/lib/native-bridge";
import { addJournalEntry } from "@/lib/user-store";

export function FaceReadingStudio() {
  const [selectedShape, setSelectedShape] = useState("shape-oval");
  const [selectedEyes, setSelectedEyes] = useState("eyes-wide");
  const [selectedBrows, setSelectedBrows] = useState("brows-straight");
  const [selectedSmile, setSelectedSmile] = useState("smile-warm");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzed, setAnalyzed] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const chosen = [selectedShape, selectedEyes, selectedBrows, selectedSmile]
    .map((id) => FACE_FEATURE_OPTIONS.find((f) => f.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const avgCharisma = Math.round(
    chosen.reduce((acc, item) => acc + item.charismaScore, 0) / Math.max(1, chosen.length)
  );

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(typeof reader.result === "string" ? reader.result : null);
      // Deterministically pick a fun preset combo from image bytes (local in browser only!)
      const hash = file.size + file.name.length;
      const shapes = FACE_FEATURE_OPTIONS.filter((f) => f.group === "shape");
      const eyes = FACE_FEATURE_OPTIONS.filter((f) => f.group === "eyes");
      const brows = FACE_FEATURE_OPTIONS.filter((f) => f.group === "brows");
      const smiles = FACE_FEATURE_OPTIONS.filter((f) => f.group === "smile");
      setSelectedShape(shapes[hash % shapes.length].id);
      setSelectedEyes(eyes[(hash >> 1) % eyes.length].id);
      setSelectedBrows(brows[(hash >> 2) % brows.length].id);
      setSelectedSmile(smiles[(hash >> 3) % smiles.length].id);
      setAnalyzed(true);
      triggerHaptic("medium");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    addJournalEntry({
      type: "coffee",
      title: `قراءة ملامح الوجه الترفيهية — كاريزما ${avgCharisma}%`,
      content: chosen.map((c) => `${c.groupLabelAr}: ${c.labelAr}`).join(" · "),
    });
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

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div className="editorial-split-2">
        {/* Left / Input Column */}
        <div className="editorial-pane">
          <span className="zero-prediction-pill" style={{ width: "fit-content" }}>
            <ShieldCheck size={14} />
            <span>استوديو ترفيهي ثقافي 100% · بدون تنبؤات مستقبلية</span>
          </span>
          <h2 className="font-serif" style={{ fontSize: "1.5rem", marginTop: "0.35rem" }}>
            اكتشف انطباع الكاريزما ولغة الملامح (معالجة محلية على جهازك)
          </h2>
          <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
            ارفع صورة اختيارية للمعاينة المحلية (لا يتم رفع صورك لأي سيرفر خارجي حفاظاً على خصوصيتك التامة) أو اختر ملامحك من القائمة التفاعلية للحصول على قراءة فورية لطيفة ونصائح قوية للثقة والتواصل.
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
                alt="معاينة الصورة المحلية"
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
              {previewUrl ? "تغيير الصورة المحلية" : "اختر صورة من جهازك أو الكاميرا (اختياري)"}
            </strong>
            <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              <Upload size={13} /> خصوصية 100%: لا نرفع صورك لأي خادم خارجي
            </span>
            <input type="file" accept="image/*" onChange={handlePhotoSelect} style={{ display: "none" }} />
          </label>

          {/* Interactive Feature Selectors */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "0.5rem" }}>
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
                        setAnalyzed(true);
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

          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: "0.5rem", justifyContent: "center" }}
            onClick={() => {
              setAnalyzed(true);
              triggerHaptic("medium");
            }}
          >
            <Sparkles size={16} />
            <span>عرض نتيجة الفراسة الترفيهية ونصائح الكاريزما</span>
          </button>
        </div>

        {/* Right / Result Column */}
        <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="photo-frame" style={{ aspectRatio: "16 / 9", marginBottom: "1.1rem" }}>
              <img src={assetPath(ARTICLE_IMAGE_LIBRARY.studiosCover)} alt="استوديو الفراسة الترفيهية" />
              <div className="photo-overlay-caption">
                <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
                  مؤشر الكاريزما الترفيهي: {avgCharisma}%
                </span>
                <div className="font-serif" style={{ fontSize: "1.35rem", marginTop: "0.3rem", color: "#fff" }}>
                  <Smile size={18} style={{ display: "inline", marginInlineEnd: "0.35rem" }} />
                  {analyzed ? "بطاقة انطباعك الأول ونقاط حضورك" : "اختر ملامحك لتظهر نتيجتك الترفيهية فوراً"}
                </div>
              </div>
            </div>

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
