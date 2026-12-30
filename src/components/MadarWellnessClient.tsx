"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookMarked,
  Compass,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  Wind,
} from "lucide-react";
import {
  addJournalEntry,
  deleteJournalEntry,
  loadJournalEntries,
  type JournalEntry,
} from "@/lib/user-store";
import { triggerHaptic } from "@/lib/native-bridge";
import { NativeAdSlot } from "./NativeAdSlot";

type WellnessTab = "breathing" | "focus" | "journal" | "mbti" | "compass";

const BREATHING_MODES = [
  {
    id: "sleep-478",
    titleAr: "تنفس 4-7-8 للنوم العميق",
    descAr: "يهدّئ الجهاز العصبي ويحضّر الذهن للنوم خلال دقائق.",
    phases: [
      { label: "شهيق هادئ", seconds: 4 },
      { label: "احبس النفس", seconds: 7 },
      { label: "زفير بطيء", seconds: 8 },
    ],
  },
  {
    id: "box-4444",
    titleAr: "التنفس الصندوقي للتركيز (4-4-4-4)",
    descAr: "يعيد الاتزان الذهني قبل الاجتماعات والقرارات المهمة.",
    phases: [
      { label: "شهيق", seconds: 4 },
      { label: "ثبات", seconds: 4 },
      { label: "زفير", seconds: 4 },
      { label: "راحة", seconds: 4 },
    ],
  },
  {
    id: "calm-46",
    titleAr: "تهدئة التوتر السريعة (4-6)",
    descAr: "دقيقة واحدة لتفريغ ضغط اليوم وإبطاء نبض القلب.",
    phases: [
      { label: "شهيق عميق", seconds: 4 },
      { label: "زفير مريح", seconds: 6 },
    ],
  },
] as const;

const MBTI_QUESTIONS = [
  { dim: "EI", q: "بعد يوم عمل طويل، تستعيد طاقتك بشكل أسرع عبر:", a: "لقاء الأصدقاء والحديث الحيوي (E)", b: "الهدوء والاختلاء بنفسك قليلاً (I)" },
  { dim: "EI", q: "في التجمعات الجديدة تميل غالباً إلى:", a: "المبادرة بفتح الحديث والتعارف سريعاً (E)", b: "الإنصات أولاً ثم التفاعل مع أشخاص محددين (I)" },
  { dim: "SN", q: "عند تعلم مهارة جديدة تفضل:", a: "الخطوات العملية والأمثلة الواقعية الواضحة (S)", b: "فهم الفكرة الكبرى والاحتمالات المستقبلية (N)" },
  { dim: "SN", q: "في تفاصيل يومك تلاحظ أكثر:", a: "الحقائق الملموسة والتفاصيل الدقيقة الحاضرة (S)", b: "المعاني العميقة والروابط غير المباشرة (N)" },
  { dim: "TF", q: "عند اتخاذ قرار مهم تعتمد بالدرجة الأولى على:", a: "المنطق الموضوعي وتحليل النتائج (T)", b: "القيم الإنسانية وأثر القرار على المشاعر (F)" },
  { dim: "TF", q: "عندما يشتكي لك صديق، يكون رد فعلك الأول:", a: "اقتراح حل عملي مباشر للمشكلة (T)", b: "الاحتواء العاطفي والاستماع المتعاطف (F)" },
  { dim: "JP", q: "في تنظيم أسبوعك تشعر براحة أكبر مع:", a: "خطة واضحة وقائمة مهام محددة مسبقاً (J)", b: "مساحة مرنة تتكيف مع مستجدات اليوم (P)" },
  { dim: "JP", q: "أمام موعد نهائي مهم، تميل عادةً إلى:", a: "البدء مبكراً والإنهاء قبل الموعد بوقت مريح (J)", b: "العمل بحماس أعلى حين يقترب الموعد (P)" },
] as const;

const MBTI_SUMMARIES: Record<string, { title: string; note: string }> = {
  INTJ: { title: "المخطط الاستراتيجي", note: "رؤية بعيدة المدى، استقلال فكري، وقدرة عالية على بناء الأنظمة المتماسكة." },
  INFJ: { title: "المستشار الملهم", note: "عمق إنساني نادر، حدس صادق، ورغبة حقيقية في ترك أثر إيجابي هادئ." },
  ENTJ: { title: "القائد المنجز", note: "حسم واضح، طموح عملي، ومهارة عالية في تحويل الأهداف الكبرى إلى خطوات." },
  ENFJ: { title: "الملهم الاجتماعي", note: "كاريزما دافئة، ذكاء عاطفي لافت، وقدرة طبيعية على جمع الناس حول هدف مشترك." },
  INTP: { title: "المحلل المبتكر", note: "فضول معرفي عميق، تفكير منطقي مرن، وشغف بفهم كيف تعمل الأشياء من جذورها." },
  INFP: { title: "المبدع الهادئ", note: "قيم أصيلة، خيال ثري، ووفاء عميق لمن يشعر معهم بالأمان والصدق." },
  ENTP: { title: "المبتكر المحاور", note: "سرعة بديهة، أفكار متجددة، وقدرة رائعة على رؤية الحلول خارج الصندوق." },
  ENFP: { title: "المبادر المتفائل", note: "حماس معدٍ، دفء إنساني، ومرونة عالية في استكشاف الفرص والعلاقات." },
};

const DAILY_JOURNAL_PROMPTS = [
  "ما هو الموقف الصغير الذي أسعدك اليوم وتستحق أن تتذكره؟",
  "ما الأولوية الواحدة التي إن أنجزتها غداً ستشعر بطمأنينة كبيرة؟",
  "ما الفكرة التي شغلت ذهنك اليوم وتحتاج أن تتركها بهدوء قبل النوم؟",
];

export function MadarWellnessClient() {
  const [tab, setTab] = useState<WellnessTab>("breathing");

  // Breathing state
  const [breathModeIdx, setBreathModeIdx] = useState(0);
  const [breathRunning, setBreathRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseSec, setPhaseSec] = useState<number>(BREATHING_MODES[0].phases[0].seconds);
  const [cyclesDone, setCyclesDone] = useState(0);

  // Focus timer state
  const [focusPreset, setFocusPreset] = useState(25);
  const [focusSec, setFocusSec] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  // Journal state
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [journalTitle, setJournalTitle] = useState("");
  const [journalBody, setJournalBody] = useState("");

  // MBTI state
  const [mbtiAnswers, setMbtiAnswers] = useState<Record<number, "a" | "b">>({});

  // Decision compass state
  const [decisionTopic, setDecisionTopic] = useState("");
  const [pros, setPros] = useState<string[]>(["يضيف قيمة طويلة المدى لوقتي"]);
  const [cons, setCons] = useState<string[]>(["يحتاج التزاماً إضافياً في البداية"]);
  const [newPro, setNewPro] = useState("");
  const [newCon, setNewCon] = useState("");

  useEffect(() => {
    setEntries(loadJournalEntries());
  }, []);

  // Breathing interval
  const activeBreath = BREATHING_MODES[breathModeIdx];
  const currentPhase = activeBreath.phases[phaseIdx] || activeBreath.phases[0];

  useEffect(() => {
    if (!breathRunning) return;
    const id = setInterval(() => {
      setPhaseSec((prev) => {
        if (prev > 1) return prev - 1;
        void triggerHaptic("light");
        const nextPhase = (phaseIdx + 1) % activeBreath.phases.length;
        if (nextPhase === 0) setCyclesDone((c) => c + 1);
        setPhaseIdx(nextPhase);
        return activeBreath.phases[nextPhase].seconds;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [breathRunning, phaseIdx, activeBreath]);

  // Focus interval
  useEffect(() => {
    if (!focusRunning) return;
    const id = setInterval(() => {
      setFocusSec((prev) => {
        if (prev > 1) return prev - 1;
        void triggerHaptic("medium");
        setFocusRunning(false);
        setSessionsCompleted((s) => s + 1);
        return focusPreset * 60;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [focusRunning, focusPreset]);

  const mbtiResult = useMemo(() => {
    if (Object.keys(mbtiAnswers).length < MBTI_QUESTIONS.length) return null;
    const score = (idx1: number, idx2: number, aChar: string, bChar: string) =>
      (mbtiAnswers[idx1] === "a" ? 1 : 0) + (mbtiAnswers[idx2] === "a" ? 1 : 0) >= 1
        ? aChar
        : bChar;
    const code =
      score(0, 1, "E", "I") +
      score(2, 3, "S", "N") +
      score(4, 5, "T", "F") +
      score(6, 7, "J", "P");
    const info = MBTI_SUMMARIES[code] || {
      title: `نمط ${code} المتوازن`,
      note: "توازن عملي بين الوضوح الذهني والمرونة اليومية مع قدرة عالية على التكيف مع المواقف.",
    };
    return { code, ...info };
  }, [mbtiAnswers]);

  const compassScore = useMemo(() => {
    const total = pros.length + cons.length;
    if (total === 0) return 50;
    return Math.round((pros.length / total) * 100);
  }, [pros.length, cons.length]);

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalBody.trim()) return;
    void triggerHaptic("medium");
    const next = addJournalEntry({
      type: "note",
      title: journalTitle.trim() || "تدوينة يومية هادئة",
      content: journalBody.trim(),
    });
    setEntries(next);
    setJournalTitle("");
    setJournalBody("");
  };

  const todayPrompt = DAILY_JOURNAL_PROMPTS[new Date().getDate() % DAILY_JOURNAL_PROMPTS.length];

  return (
    <div className="wellness-hub-wrap">
      {/* Quick Banner to Sleep Sounds */}
      <Link href="/sleep" className="wellness-sleep-banner">
        <span className="ios-bento-icon-wrap is-moon" style={{ width: 42, height: 42 }}>
          <Moon size={19} />
        </span>
        <div style={{ flex: 1 }}>
          <strong style={{ display: "block", color: "var(--ink-primary)", fontSize: "0.96rem" }}>
            مكتبة أصوات النوم العميق (58 صوتاً استوديو + معاينة 5ث)
          </strong>
          <span style={{ fontSize: "0.78rem", color: "var(--ink-secondary)" }}>
            مطر، بحر، بابور الجاز، الغسالة، المروحة، القطار وخلطات جاهزة تعمل بدون إنترنت
          </span>
        </div>
        <span style={{ color: "var(--gold)", fontWeight: 700, fontSize: "0.82rem" }}>افتح ←</span>
      </Link>

      {/* iOS Segmented Tabs */}
      <div className="ios-segmented-wrap" role="tablist" aria-label="أدوات الهدوء وتطوير الذات">
        <div className="ios-segmented-track">
          {[
            { id: "breathing", label: "التنفس" },
            { id: "focus", label: "مؤقت التركيز" },
            { id: "journal", label: "المفكرة" },
            { id: "mbti", label: "اختبار MBTI" },
            { id: "compass", label: "بوصلة القرار" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`ios-segmented-pill${tab === item.id ? " is-active" : ""}`}
              onClick={() => {
                void triggerHaptic("light");
                setTab(item.id as WellnessTab);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Native Ad #2 (Middle of Wellness Hub) */}
      <NativeAdSlot slotKey="page-mid" size="small" />

      {/* TAB 1: BREATHING STUDIO */}
      {tab === "breathing" && (
        <section className="wellness-card">
          <div className="sleep-timer-pills" style={{ marginBottom: "1.1rem" }}>
            {BREATHING_MODES.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                className={`sleep-mini-pill${breathModeIdx === idx ? " is-active" : ""}`}
                onClick={() => {
                  void triggerHaptic("light");
                  setBreathRunning(false);
                  setBreathModeIdx(idx);
                  setPhaseIdx(0);
                  setPhaseSec(m.phases[0].seconds);
                }}
              >
                {m.titleAr}
              </button>
            ))}
          </div>

          <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", marginBottom: "1.25rem" }}>
            {activeBreath.descAr}
          </p>

          <div className="breathing-stage">
            <div
              className={`breathing-orb${
                breathRunning
                  ? currentPhase.label.includes("شهيق")
                    ? " is-inhale"
                    : currentPhase.label.includes("زفير")
                      ? " is-exhale"
                      : " is-hold"
                  : ""
              }`}
            >
              <Wind size={24} style={{ color: "var(--gold)", marginBottom: "0.25rem" }} />
              <strong style={{ fontSize: "1.08rem", color: "var(--ink-primary)" }}>
                {breathRunning ? currentPhase.label : "جاهز للبدء"}
              </strong>
              <span style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--gold)" }}>
                {phaseSec}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: "0.7rem", marginTop: "1.25rem" }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                void triggerHaptic("medium");
                setBreathRunning((v) => !v);
              }}
            >
              {breathRunning ? <Pause size={15} /> : <Play size={15} />}
              <span>{breathRunning ? "إيقاف مؤقت" : "ابدأ جلسة التنفس"}</span>
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setBreathRunning(false);
                setPhaseIdx(0);
                setPhaseSec(activeBreath.phases[0].seconds);
              }}
            >
              <RotateCcw size={15} />
              <span>إعادة</span>
            </button>
          </div>
          {cyclesDone > 0 && (
            <p style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--emerald)", marginTop: "0.8rem" }}>
              أنجزت {cyclesDone} دورة تنفس هادئة في هذه الجلسة.
            </p>
          )}
        </section>
      )}

      {/* TAB 2: FOCUS TIMER */}
      {tab === "focus" && (
        <section className="wellness-card" style={{ textAlign: "center" }}>
          <div className="sleep-timer-pills" style={{ justifyContent: "center", marginBottom: "1.2rem" }}>
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                className={`sleep-mini-pill${focusPreset === m ? " is-active" : ""}`}
                onClick={() => {
                  void triggerHaptic("light");
                  setFocusRunning(false);
                  setFocusPreset(m);
                  setFocusSec(m * 60);
                }}
              >
                {m} دقيقة
              </button>
            ))}
          </div>

          <div className="focus-clock-display">
            <Timer size={22} style={{ color: "var(--gold)" }} />
            <span>
              {String(Math.floor(focusSec / 60)).padStart(2, "0")}:
              {String(focusSec % 60).padStart(2, "0")}
            </span>
          </div>

          <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", marginBottom: "1.2rem" }}>
            جلسة عمل عميق خالية من التشتت · الجلسات المنجزة اليوم: <strong style={{ color: "var(--gold)" }}>{sessionsCompleted}</strong>
          </p>

          <div style={{ display: "flex", justifyContent: "center", gap: "0.7rem" }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                void triggerHaptic("medium");
                setFocusRunning((v) => !v);
              }}
            >
              {focusRunning ? <Pause size={15} /> : <Play size={15} />}
              <span>{focusRunning ? "إيقاف مؤقت" : "ابدأ التركيز"}</span>
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setFocusRunning(false);
                setFocusSec(focusPreset * 60);
              }}
            >
              <RotateCcw size={15} />
              <span>إعادة</span>
            </button>
          </div>
        </section>
      )}

      {/* TAB 3: PRIVATE JOURNAL */}
      {tab === "journal" && (
        <section className="wellness-card">
          <div className="quick-answer-box" style={{ marginBottom: "1.1rem" }}>
            <span className="quick-answer-label">
              <BookMarked size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
              سؤال التأمل اليومي (محفوظ بخصوصية على جهازك فقط)
            </span>
            <p className="quick-answer-text" style={{ margin: 0 }}>{todayPrompt}</p>
          </div>

          <form onSubmit={handleSaveJournal} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <input
              type="text"
              className="arch-input"
              placeholder="عنوان مختصر لتدوينتك (اختياري)..."
              value={journalTitle}
              onChange={(e) => setJournalTitle(e.target.value)}
            />
            <textarea
              className="arch-textarea"
              placeholder="اكتب خواطرك، امتنانك، أو خطواتك القادمة بحرية..."
              value={journalBody}
              onChange={(e) => setJournalBody(e.target.value)}
            />
            <button type="submit" className="btn-primary" style={{ alignSelf: "flex-start" }}>
              <Plus size={15} />
              <span>حفظ في مفكرتي الخاصة</span>
            </button>
          </form>

          {entries.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginTop: "1.4rem" }}>
              <strong style={{ fontSize: "0.86rem", color: "var(--gold)" }}>
                تدويناتك المحفوظة ({entries.length})
              </strong>
              {entries.slice(0, 8).map((entry) => (
                <div key={entry.id} className="sleep-track-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <strong style={{ fontSize: "0.92rem", color: "var(--ink-primary)" }}>{entry.title}</strong>
                    <button
                      type="button"
                      className="ios-reader-icon-btn"
                      aria-label="حذف التدوينة"
                      onClick={() => setEntries(deleteJournalEntry(entry.id))}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", margin: "0.35rem 0 0", lineHeight: 1.7 }}>
                    {entry.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: QUICK MBTI ASSESSMENT */}
      {tab === "mbti" && (
        <section className="wellness-card">
          <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", marginBottom: "1rem" }}>
            أجب عن 8 أسئلة سريعة لاكتشاف نمط شخصيتك السلوكي (MBTI) وأسلوبك في اتخاذ القرار والتواصل.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {MBTI_QUESTIONS.map((item, idx) => (
              <div key={idx} className="sleep-track-card">
                <strong style={{ display: "block", fontSize: "0.9rem", color: "var(--ink-primary)", marginBottom: "0.55rem" }}>
                  {idx + 1}. {item.q}
                </strong>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {(["a", "b"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`mbti-option-btn${mbtiAnswers[idx] === opt ? " is-selected" : ""}`}
                      onClick={() => {
                        void triggerHaptic("light");
                        setMbtiAnswers((prev) => ({ ...prev, [idx]: opt }));
                      }}
                    >
                      {opt === "a" ? item.a : item.b}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {mbtiResult && (
            <div className="quick-answer-box" style={{ marginTop: "1.25rem", marginBottom: 0 }}>
              <span className="quick-answer-label">نتيجة تحليل نمط شخصيتك</span>
              <h3 className="font-serif" style={{ fontSize: "1.55rem", color: "var(--gold)", margin: "0.25rem 0" }}>
                {mbtiResult.code} — {mbtiResult.title}
              </h3>
              <p className="quick-answer-text" style={{ margin: 0 }}>{mbtiResult.note}</p>
            </div>
          )}
        </section>
      )}

      {/* TAB 5: DECISION COMPASS */}
      {tab === "compass" && (
        <section className="wellness-card">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <Compass size={18} style={{ color: "var(--gold)" }} />
            <strong style={{ color: "var(--ink-primary)" }}>بوصلة القرار الموضوعي</strong>
          </div>
          <input
            type="text"
            className="arch-input"
            placeholder="ما القرار الذي تفكر فيه اليوم؟ (مثال: عرض عمل جديد، مشروع جانبي...)"
            value={decisionTopic}
            onChange={(e) => setDecisionTopic(e.target.value)}
            style={{ marginBottom: "1rem" }}
          />

          <div className="editorial-split-2" style={{ gap: "0.85rem", background: "transparent", border: "none" }}>
            <div className="sleep-track-card">
              <strong style={{ color: "var(--emerald)", fontSize: "0.88rem" }}>المزايا ({pros.length})</strong>
              <ul style={{ margin: "0.5rem 0", paddingInlineStart: "1.1rem", fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                {pros.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <input
                  type="text"
                  className="arch-input"
                  placeholder="أضف ميزة..."
                  value={newPro}
                  onChange={(e) => setNewPro(e.target.value)}
                />
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => {
                    if (!newPro.trim()) return;
                    setPros((list) => [...list, newPro.trim()]);
                    setNewPro("");
                  }}
                >
                  +
                </button>
              </div>
            </div>

            <div className="sleep-track-card">
              <strong style={{ color: "var(--terracotta)", fontSize: "0.88rem" }}>التحديات ({cons.length})</strong>
              <ul style={{ margin: "0.5rem 0", paddingInlineStart: "1.1rem", fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                {cons.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <input
                  type="text"
                  className="arch-input"
                  placeholder="أضف تحدياً..."
                  value={newCon}
                  onChange={(e) => setNewCon(e.target.value)}
                />
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={() => {
                    if (!newCon.trim()) return;
                    setCons((list) => [...list, newCon.trim()]);
                    setNewCon("");
                  }}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="quick-answer-box" style={{ marginTop: "1rem", marginBottom: 0 }}>
            <span className="quick-answer-label">مؤشر وضوح القرار</span>
            <p className="quick-answer-text" style={{ margin: 0 }}>
              ترجّح المعطيات الحالية كفّة الإيجابيات بنسبة <strong>{compassScore}%</strong>
              {decisionTopic ? ` حول «${decisionTopic}»` : ""} —{" "}
              {compassScore >= 60
                ? "المؤشر يميل بقوة للمضي قدماً مع خطة واضحة."
                : compassScore <= 40
                  ? "ينصح بالتريث ومراجعة التحديات قبل الالتزام."
                  : "الكفّتان متقاربتان؛ امنح نفسك 24 ساعة قبل القرار النهائي."}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
