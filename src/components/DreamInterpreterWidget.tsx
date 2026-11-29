"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Search, Sparkles } from "lucide-react";
import { ARABIC_LETTERS, DREAM_ENTRIES, DreamEntry } from "@/data/dreams";
import { normalizeArabic } from "@/lib/astronomy";

interface InterpreterResult {
  provider: string;
  headlineAr: string;
  traditionalSummaryAr: string;
  psychologicalSummaryAr: string;
  stateSpecificNoteAr: string;
  adviceAr: string;
  matchedSymbols: Array<{ slug: string; symbolAr: string; titleAr: string }>;
  disclaimerAr: string;
}

export function DreamInterpreterWidget({ compact = false }: { compact?: boolean }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [dreamText, setDreamText] = useState("");
  const [socialStatus, setSocialStatus] = useState<"single" | "married" | "pregnant" | "man">("single");
  const [feeling, setFeeling] = useState<"calm" | "anxious" | "curious">("calm");
  const [interpreting, setInterpreting] = useState(false);
  const [result, setResult] = useState<InterpreterResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredDreams: DreamEntry[] = useMemo(() => {
    let list = DREAM_ENTRIES;
    if (activeLetter) {
      const normL = normalizeArabic(activeLetter);
      list = list.filter((d) => normalizeArabic(d.letter) === normL);
    }
    if (searchTerm.trim()) {
      const normQ = normalizeArabic(searchTerm);
      list = list.filter((d) =>
        normalizeArabic(`${d.symbolAr} ${d.titleAr} ${d.keywords.join(" ")}`).includes(normQ)
      );
    }
    return compact ? list.slice(0, 6) : list;
  }, [activeLetter, searchTerm, compact]);

  const runLocalDreamInterpret = (): InterpreterResult => {
    const norm = normalizeArabic(dreamText);
    const matched = DREAM_ENTRIES.filter((entry) =>
      entry.keywords.some((kw) => {
        const kwNorm = normalizeArabic(kw);
        const stem = kwNorm.startsWith("ال") && kwNorm.length > 4 ? kwNorm.slice(2) : kwNorm;
        return norm.includes(kwNorm) || (stem.length >= 3 && norm.includes(stem));
      })
    ).slice(0, 4);

    const statusField = (entry: DreamEntry) => {
      if (socialStatus === "married") return entry.forMarriedAr;
      if (socialStatus === "pregnant") return entry.forPregnantAr;
      if (socialStatus === "man") return entry.forManAr;
      return entry.forSingleAr;
    };

    const feelingNote =
      feeling === "calm"
        ? "شعورك بالطمأنينة داخل الحلم يرجّح بقوة وجه البشارة والانفراج القريب."
        : feeling === "anxious"
          ? "القلق المصاحب للحلم يعكس غالباً تفريغاً لضغط يومي عابر ويدعوك للهدوء."
          : "صفاء تفاصيل الرؤيا يشير إلى رسالة وعي داخلية تساعدك على اتخاذ قرار متزن.";

    if (matched.length > 0) {
      const primary = matched[0];
      return {
        provider: "scholarly_engine",
        headlineAr: `دلالات رموز (${matched.map((m) => m.symbolAr).join("، ")}) في حلمك`,
        traditionalSummaryAr: `${primary.ibnSirinAr} ${matched[1] ? `كما يضيف رمز ${matched[1].symbolAr}: ${matched[1].nabulsiAr}` : primary.nabulsiAr}`,
        psychologicalSummaryAr: `${primary.psychologyAr} ${feelingNote}`,
        stateSpecificNoteAr: statusField(primary),
        adviceAr: "استبشر بالخير ودوّن أهم التفاصيل الإيجابية التي لاحظتها، وابدأ خطواتك القادمة بوضوح وهدوء.",
        matchedSymbols: matched.map((m) => ({ slug: m.slug, symbolAr: m.symbolAr, titleAr: m.titleAr })),
        disclaimerAr: "تفسير الأحلام اجتهاد ثقافي ونفسي للاستئناس والتفاؤل ولا يُبنى عليه حكم قطعي.",
      };
    }

    return {
      provider: "scholarly_engine",
      headlineAr: "قراءة رمزية ونفسية شاملة لحلمك",
      traditionalSummaryAr:
        "تشير تفاصيل حلمك إلى مرحلة انتقال وتجدد في الوعي والأولويات؛ وفي قواعد ابن سيرين والنابلسي يُحمل كل حلم خالٍ من الأذى على وجه البشارة وتيسير الأمور.",
      psychologicalSummaryAr: `يعكس هذا المشهد في اللاوعي محاولة عقلك لترتيب تجارب الأيام الأخيرة. ${feelingNote}`,
      stateSpecificNoteAr: "تحمل المرحلة القادمة تيسيراً ووضوحاً أكبر في مسارك المهني والعاطفي بإذن الله.",
      adviceAr: "يمكنك البحث أيضاً في الموسوعة أعلاه بأهم كلمة بارزة في حلمك.",
      matchedSymbols: DREAM_ENTRIES.slice(0, 3).map((m) => ({ slug: m.slug, symbolAr: m.symbolAr, titleAr: m.titleAr })),
      disclaimerAr: "تفسير الأحلام اجتهاد ثقافي ونفسي للاستئناس والتفاؤل ولا يُبنى عليه حكم قطعي.",
    };
  };

  const handleInterpret = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (dreamText.trim().length < 6) {
      setErrorMsg("اكتب تفاصيل حلمك بجملة واضحة ليقوم المفسّر الذكي بتحليل الرموز.");
      return;
    }
    setInterpreting(true);
    try {
      const res = await fetch("/api/dreams/interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dreamText, status: socialStatus, feeling }),
      });
      if (!res.ok) throw new Error("static");
      const data = await res.json();
      setResult(data as InterpreterResult);
    } catch {
      setResult(runLocalDreamInterpret());
    } finally {
      setInterpreting(false);
    }
  };

  return (
    <div>
      {/* Smart Search + Alphabetical Filter */}
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ position: "relative" }}>
          <Search
            size={16}
            style={{
              position: "absolute",
              top: "50%",
              insetInlineStart: "1rem",
              transform: "translateY(-50%)",
              color: "var(--gold)",
            }}
          />
          <input
            type="text"
            id="dream-encyclopedia-search"
            className="arch-input"
            style={{ paddingInlineStart: "2.75rem" }}
            placeholder="ابحث عن رمز حلمك (مثال: الثعبان، الذهب، البحر، الزواج، المطر، الأسنان)..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setActiveLetter(null);
            }}
          />
        </div>

        {/* 28-Letter Arabic Index */}
        <div className="alpha-grid" role="group" aria-label="تصفح الأحلام حسب الحرف الأبجدي">
          {ARABIC_LETTERS.map((letter) => (
            <button
              key={letter}
              type="button"
              className={`alpha-btn${activeLetter === letter ? " active" : ""}`}
              onClick={() => setActiveLetter((prev) => (prev === letter ? null : letter))}
            >
              {letter}
            </button>
          ))}
        </div>

        {activeLetter && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.82rem" }}>
            <span style={{ color: "var(--gold)" }}>
              عرض رموز حرف «{activeLetter}» ({filteredDreams.length} نتائج)
            </span>
            <button type="button" className="filter-chip" onClick={() => setActiveLetter(null)}>
              عرض كل الحروف
            </button>
          </div>
        )}

        {/* Matching Dreams Hairline Grid */}
        <div className="hairline-grid-3">
          {filteredDreams.map((dream) => (
            <Link key={dream.slug} href={`/dreams/${dream.slug}`} className="hairline-cell">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="tag-pill tag-pill-gold">{dream.categoryAr}</span>
                <span className="font-serif" style={{ color: "var(--gold)", fontSize: "1.1rem" }}>
                  {dream.letter}
                </span>
              </div>
              <h3 className="font-serif" style={{ fontSize: "1.22rem", color: "var(--ink-primary)", marginTop: "0.2rem" }}>
                تفسير حلم {dream.symbolAr}
              </h3>
              <p
                style={{
                  fontSize: "0.83rem",
                  color: "var(--ink-secondary)",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {dream.excerptAr}
              </p>
              <span
                style={{
                  marginTop: "auto",
                  paddingTop: "0.5rem",
                  fontSize: "0.78rem",
                  color: "var(--gold)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                }}
              >
                <span>ابن سيرين · النابلسي · النفسي</span>
                <ArrowLeft size={13} />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Interactive AI Dream Interpreter Form */}
      <div
        style={{
          marginTop: "2rem",
          border: "1px solid var(--hairline-strong)",
          background: "var(--bg-surface)",
          padding: "clamp(1.25rem, 2.5vw, 2rem)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <div>
            <span className="eyebrow">
              <Sparkles size={13} />
              مفسّر الأحلام الذكي الفوري
            </span>
            <h3 className="font-serif" style={{ fontSize: "1.55rem", marginTop: "0.25rem" }}>
              اكتب تفاصيل حلمك واحصل على قراءة مقارنة (تراثية + نفسية)
            </h3>
          </div>
          <span className="tag-pill">ابن سيرين × النابلسي × علم النفس</span>
        </div>

        <form onSubmit={handleInterpret} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <textarea
            id="dream-text-input"
            className="arch-textarea"
            placeholder="مثال: رأيت في المنام أنني أمشي على شاطئ بحر صافٍ وتنزل أمطار خفيفة ثم وجدت مفتاحاً ذهبياً وشعرت براحة كبيرة..."
            value={dreamText}
            onChange={(e) => setDreamText(e.target.value)}
          />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "0.85rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.35rem" }}>
                الحالة الاجتماعية
              </label>
              <select
                className="arch-select"
                value={socialStatus}
                onChange={(e) => setSocialStatus(e.target.value as typeof socialStatus)}
              >
                <option value="single">عزباء / أعزب</option>
                <option value="married">متزوجة / متزوج</option>
                <option value="pregnant">حامل</option>
                <option value="man">رجل (سياق مهني وأسري)</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.78rem", color: "var(--ink-muted)", marginBottom: "0.35rem" }}>
                شعورك أثناء الحلم
              </label>
              <select
                className="arch-select"
                value={feeling}
                onChange={(e) => setFeeling(e.target.value as typeof feeling)}
              >
                <option value="calm">طمأنينة وراحة</option>
                <option value="curious">فضول ودهشة</option>
                <option value="anxious">قلق أو توتر</option>
              </select>
            </div>

            <div style={{ display: "flex", alignItems: "flex-end" }}>
              <button type="submit" id="interpret-dream-submit" className="btn-primary" style={{ width: "100%" }} disabled={interpreting}>
                <BookOpen size={15} />
                <span>{interpreting ? "جارٍ قراءة الرموز..." : "فسّر حلمي الآن"}</span>
              </button>
            </div>
          </div>
        </form>

        {errorMsg && (
          <p style={{ color: "var(--terracotta)", fontSize: "0.86rem", marginTop: "0.85rem" }}>{errorMsg}</p>
        )}

        {result && (
          <div
            style={{
              marginTop: "1.5rem",
              borderTop: "1px solid var(--hairline-strong)",
              paddingTop: "1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <h4 className="font-serif" style={{ fontSize: "1.45rem", color: "var(--gold)" }}>
                {result.headlineAr}
              </h4>
              <span className="tag-pill tag-pill-gold">
                {result.provider === "gemini_ai" ? "تحليل Gemini AI" : "محرك الموسوعة التراثية"}
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
              <div style={{ padding: "1rem", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
                <strong style={{ color: "var(--gold)", fontSize: "0.82rem", display: "block", marginBottom: "0.4rem" }}>
                  المنظور التراثي (ابن سيرين والنابلسي)
                </strong>
                <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{result.traditionalSummaryAr}</p>
              </div>

              <div style={{ padding: "1rem", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
                <strong style={{ color: "var(--gold)", fontSize: "0.82rem", display: "block", marginBottom: "0.4rem" }}>
                  التحليل النفسي المعاصر
                </strong>
                <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{result.psychologicalSummaryAr}</p>
              </div>

              <div style={{ padding: "1rem", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
                <strong style={{ color: "var(--gold)", fontSize: "0.82rem", display: "block", marginBottom: "0.4rem" }}>
                  دلالة مخصصة لحالتك
                </strong>
                <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{result.stateSpecificNoteAr}</p>
              </div>
            </div>

            <blockquote className="advice-quote">{result.adviceAr}</blockquote>

            {result.matchedSymbols.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>صفحات موسوعية مرتبطة بحلمك:</span>
                {result.matchedSymbols.map((m) => (
                  <Link key={m.slug} href={`/dreams/${m.slug}`} className="tag-pill tag-pill-gold">
                    تفسير {m.symbolAr}
                  </Link>
                ))}
              </div>
            )}

            <p style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>{result.disclaimerAr}</p>
          </div>
        )}
      </div>
    </div>
  );
}
