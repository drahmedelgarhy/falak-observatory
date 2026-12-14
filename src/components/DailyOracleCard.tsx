"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Bookmark, RotateCcw, Share2, Sparkles } from "lucide-react";
import { getSignBySlug } from "@/data/zodiac";
import { getPublishingWindow } from "@/lib/abrag-config";
import { useFalakTheme } from "./ThemeProvider";
import { shareContent, triggerHaptic } from "@/lib/native-bridge";
import { addJournalEntry } from "@/lib/user-store";

const ORACLE_MESSAGES = [
  {
    title: "بطاقة المفتاح الذهبي",
    archetype: "الانفراج والجرأة الهادئة",
    message:
      "ما تؤجله منذ أسابيع ينتظر خطوة واحدة هادئة اليوم. لا تبحث عن التوقيت المثالي؛ التوقيت يُصبح مثالياً لحظة أن تبدأ بوضوح وثقة.",
    affirmation: "أستقبل الفرص الجديدة بصفاء ذهن واتزان قرار.",
    luckyHour: "11:00 صباحاً – 01:30 ظهراً",
  },
  {
    title: "بطاقة القمر الصافي",
    archetype: "الحدس والسكينة العاطفية",
    message:
      "إشارة صغيرة في حديث عابر اليوم تحمل لك جواباً كنت تبحث عنه طويلاً. أنصت لما وراء الكلمات واترك للعفوية مساحة تقودك للأجمل.",
    affirmation: "حدسي صادق، وقلبي مطمئن لما هو قادم.",
    luckyHour: "07:30 مساءً – 09:45 مساءً",
  },
  {
    title: "بطاقة الميزان البرونزي",
    archetype: "التوازن والوفرة المالية",
    message:
      "ترتيب أولوية مالية أو مهنية واحدة اليوم سيصنع لك فائضاً ملموساً من الوقت والطمأنينة طوال الشهر. القيمة الحقيقية في التركيز لا في الكثرة.",
    affirmation: "أختار ما يضيف قيمة حقيقية لوقتي ومستقبلي.",
    luckyHour: "02:00 ظهراً – 04:15 عصراً",
  },
  {
    title: "بطاقة النجم القطبي",
    archetype: "القيادة والوضوح",
    message:
      "تملك اليوم حضوراً هادئاً يفرض احترامه دون جهد. احتفظ بخططك الكبرى حتى تنضج، ودع جودة أعمالك تتحدث نيابة عنك بأناقة.",
    affirmation: "خطواتي ثابتة ورؤيتي واضحة مهما تغيّرت الظروف.",
    luckyHour: "09:30 صباحاً – 11:45 صباحاً",
  },
  {
    title: "بطاقة البوابة المفتوحة",
    archetype: "التجدد وكسر الروتين",
    message:
      "فصل قديم استنفد دروسه، وباب جديد ينفتح أمامك بلطف غير متوقع. استجب للدعوات الجديدة وافتح نافذة قلبك للبهجة البسيطة.",
    affirmation: "أرحب بالتحولات الإيجابية وأثق بحكمة المسار.",
    luckyHour: "05:00 مساءً – 07:15 مساءً",
  },
  {
    title: "بطاقة الفنجان الدافئ",
    archetype: "المودة وتجدد الروابط",
    message:
      "رسالة لطيفة أو اتصال صادق منك اليوم سيُحيي جسراً جميلاً مع شخص يقدّرك أكثر مما تتصور. اللطف الهادئ هو أقصر طريق للقلوب.",
    affirmation: "أحيط نفسي بعلاقات صادقة تمنحني الدفء والإلهام.",
    luckyHour: "06:30 مساءً – 09:00 مساءً",
  },
];

export function DailyOracleCard({ dateIso }: { dateIso: string }) {
  const { pinnedSign } = useFalakTheme();
  const [liveDateIso, setLiveDateIso] = useState(dateIso);
  const [flipped, setFlipped] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setLiveDateIso(getPublishingWindow(new Date()).activeHeadlineDateIso);
  }, []);

  const sign = getSignBySlug(pinnedSign);

  const todayCard = useMemo(() => {
    const seedStr = `${liveDateIso}:${pinnedSign}:abrag-oracle`;
    let h = 0;
    for (let i = 0; i < seedStr.length; i++) {
      h = (h * 31 + seedStr.charCodeAt(i)) % 997;
    }
    return ORACLE_MESSAGES[h % ORACLE_MESSAGES.length];
  }, [liveDateIso, pinnedSign]);

  const handleFlip = async () => {
    await triggerHaptic("medium");
    setFlipped((v) => !v);
  };

  const handleShare = async () => {
    await shareContent({
      title: `أبراج ✦ ${todayCard.title} (${sign?.fullNameAr || ""})`,
      text: `${todayCard.message}\nتوكيد اليوم: «${todayCard.affirmation}»\nعبر تطبيق أبراج (Abrag)`,
    });
  };

  const handleSave = async () => {
    await triggerHaptic("light");
    addJournalEntry({
      type: "oracle",
      title: `${todayCard.title} — ${liveDateIso}`,
      content: todayCard.message,
      summary: todayCard.affirmation,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  return (
    <section className="arch-section">
      <div className="container">
        <div className="editorial-split-2" style={{ background: "var(--bg-surface)" }}>
          <div className="editorial-pane" style={{ justifyContent: "center" }}>
            <span className="eyebrow">
              <Sparkles size={14} />
              رسالة اليوم التفاعلية · DAILY ORACLE CARD
            </span>
            <h2 className="font-serif" style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", lineHeight: 1.25 }}>
              اكشف بطاقة الإلهام اليومية الخاصة بـ {sign?.fullNameAr || "برجك"}
            </h2>
            <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              اضغط على البطاقة الذهبية لقلبها بلمسة تفاعلية ثلاثية الأبعاد واكتشف رسالة يومك وتوكيده الإيجابي وساعته الذهبية — مخصصة لتاريخ اليوم وتتجدد تلقائياً كل 24 ساعة حتى بدون إنترنت.
            </p>

            {flipped && (
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                <button type="button" className="btn-primary btn-sm" onClick={handleShare}>
                  <Share2 size={14} />
                  <span>مشاركة البطاقة</span>
                </button>
                <button type="button" className="btn-outline btn-sm" onClick={handleSave}>
                  <Bookmark size={14} />
                  <span>{savedToast ? "تم الحفظ في دفترك ✓" : "حفظ في ملفي الشخصي"}</span>
                </button>
                <button type="button" className="btn-outline btn-sm" onClick={handleFlip}>
                  <RotateCcw size={14} />
                  <span>قلب البطاقة</span>
                </button>
              </div>
            )}
          </div>

          <div className="editorial-pane" style={{ alignItems: "center", justifyContent: "center" }}>
            <div className="oracle-scene" onClick={handleFlip} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && handleFlip()}>
              <div className={`oracle-card-3d${flipped ? " is-flipped" : ""}`}>
                {/* Front Face (Embossed Gold Astrolabe Card Back) */}
                <div className="oracle-face oracle-front">
                  <div className="oracle-inner-border">
                    <span style={{ fontSize: "0.72rem", letterSpacing: "0.14em", color: "var(--gold)" }}>
                      ABRAG DAILY REVEAL
                    </span>
                    <svg viewBox="0 0 120 120" width="96" height="96" fill="none" style={{ color: "var(--gold)" }}>
                      <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="1.2" />
                      <circle cx="60" cy="60" r="40" stroke="currentColor" strokeWidth="0.7" strokeDasharray="3 3" />
                      <path d="M60 12L66 54L108 60L66 66L60 108L54 66L12 60L54 54L60 12Z" stroke="currentColor" strokeWidth="1" />
                      <circle cx="60" cy="60" r="8" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                    <div>
                      <div className="font-serif" style={{ fontSize: "1.5rem", color: "var(--ink-primary)" }}>
                        اضغط لكشف رسالة اليوم
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "var(--gold)", marginTop: "0.25rem" }}>
                        {sign?.symbol} {sign?.fullNameAr} · {liveDateIso}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Back Face (Revealed Message) */}
                <div className="oracle-face oracle-back">
                  <div className="oracle-inner-border" style={{ justifyContent: "space-between", textAlign: "center" }}>
                    <div>
                      <span className="tag-pill tag-pill-gold">{todayCard.archetype}</span>
                      <h3 className="font-serif" style={{ fontSize: "1.6rem", color: "var(--gold)", marginTop: "0.55rem" }}>
                        {todayCard.title}
                      </h3>
                    </div>

                    <p style={{ fontSize: "0.94rem", color: "var(--ink-primary)", lineHeight: 1.85 }}>
                      {todayCard.message}
                    </p>

                    <div
                      style={{
                        borderTop: "1px solid var(--hairline-strong)",
                        paddingTop: "0.75rem",
                        width: "100%",
                      }}
                    >
                      <div className="font-serif" style={{ fontSize: "1.02rem", color: "var(--gold)" }}>
                        «{todayCard.affirmation}»
                      </div>
                      <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)", marginTop: "0.3rem" }}>
                        الساعة الذهبية: {todayCard.luckyHour}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
