"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Coffee,
  Grid2x2,
  Hand,
  HeartHandshake,
  KeyRound,
  Layers,
  Moon,
  Palette,
  Smile,
  Sun,
  User,
  Users,
} from "lucide-react";
import {
  DailyHoroscopeRecord,
  ZODIAC_SIGNS,
  buildDailyHoroscope,
  getSignBySlug,
  getZodiacImage,
} from "@/data/zodiac";
import { getCompatibilityReport } from "@/data/compatibility";
import { LunarTelemetry, getArabicDates, getLunarTelemetry } from "@/lib/astronomy";
import { getPublishingWindow } from "@/lib/abrag-config";
import { EditorialArticle } from "@/data/articles";
import { assetPath } from "@/lib/asset-path";
import { Theme, useFalakTheme } from "./ThemeProvider";
import { useAbragAuth } from "./AuthProvider";
import { shareContent, triggerHaptic } from "@/lib/native-bridge";
import { getGoldenHourForElement, syncAndroidHomeWidgets } from "@/lib/widget-bridge";
import { loadUserProfile } from "@/lib/user-store";

interface MobileAppHomeProps {
  dailyHoroscopes: DailyHoroscopeRecord[];
  lunar: LunarTelemetry;
  gregorianDate: string;
  featuredArticles: EditorialArticle[];
}

const DAILY_QUOTES_AR = [
  "الوضوح يصنع الفرص الهادئة.",
  "خطوة منظمة اليوم تختصر أسبوعاً من التشتت.",
  "الهدوء قبل القرار هو نصف النجاح.",
  "تركيزك على أولوية واحدة يصنع فارقاً حقيقياً.",
  "الكلمة اللطيفة تفتح أبواباً لا يفتحها الاستعجال.",
  "التوازن اليومي يبني طمأنينة تدوم طويلاً.",
];

const MOOD_OPTIONS = [
  { id: "calm", label: "هادئ", color: "#5b8def" },
  { id: "focused", label: "مركّز", color: "#4b9c75" },
  { id: "inspired", label: "ملهم", color: "#d4af6a" },
  { id: "grateful", label: "ممتن", color: "#e8cb92" },
  { id: "reflective", label: "متأمل", color: "#8ba6d9" },
] as const;

const THEME_CYCLE: Theme[] = ["dark", "obsidian", "light"];

function FitnessKpiRing({
  label,
  score,
  tone,
}: {
  label: string;
  score: number;
  tone: "gold" | "amber" | "sapphire";
}) {
  const r = 27;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, score)) / 100) * c;
  const strokeMap = {
    gold: "var(--gold-bright, #e8cb92)",
    amber: "#d4a259",
    sapphire: "#6ea4f7",
  };
  return (
    <div className={`ios-kpi-ring is-${tone}`}>
      <svg width="70" height="70" viewBox="0 0 70 70" aria-hidden="true">
        <circle
          cx="35"
          cy="35"
          r={r}
          fill="none"
          stroke="var(--hairline-strong)"
          strokeOpacity="0.45"
          strokeWidth="5.5"
        />
        <circle
          cx="35"
          cy="35"
          r={r}
          fill="none"
          stroke={strokeMap[tone]}
          strokeWidth="5.5"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 35 35)"
          className="ios-kpi-arc"
        />
        <text
          x="35"
          y="36"
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--ink-primary)"
          fontSize="14"
          fontWeight="800"
        >
          {score}%
        </text>
      </svg>
      <span className="ios-kpi-label">{label}</span>
    </div>
  );
}

export function MobileAppHome({
  dailyHoroscopes,
  lunar,
  gregorianDate,
  featuredArticles,
}: MobileAppHomeProps) {
  const { theme, setTheme, pinnedSign, setPinnedSign } = useFalakTheme();
  const { user } = useAbragAuth();
  const [selectedSlug, setSelectedSlug] = useState<string>("leo");
  const [showAllGrid, setShowAllGrid] = useState<boolean>(false);
  const [streakDays, setStreakDays] = useState<number>(1);
  const [selectedMood, setSelectedMood] = useState<string>("inspired");
  const [greetingLabel, setGreetingLabel] = useState<string>("أهلاً بك");
  const [quoteFlipped, setQuoteFlipped] = useState<boolean>(false);

  const [liveData, setLiveData] = useState(() => ({
    dailyHoroscopes,
    lunar,
    gregorianDate,
    activeDateIso: dailyHoroscopes[0]?.dateIso || "",
  }));

  useEffect(() => {
    const hour = new Date().getHours();
    setGreetingLabel(hour < 12 ? "صباح الخير" : "مساء الخير");

    const win = getPublishingWindow(new Date());
    const initialIso = dailyHoroscopes[0]?.dateIso || "";
    if (win.activeHeadlineDateIso !== initialIso) {
      setLiveData({
        dailyHoroscopes: ZODIAC_SIGNS.map((s) =>
          buildDailyHoroscope(s.slug, win.activeHeadlineDateIso)
        ),
        lunar: getLunarTelemetry(win.todayIso),
        gregorianDate: getArabicDates(win.activeHeadlineDateIso).gregorian,
        activeDateIso: win.activeHeadlineDateIso,
      });
    }

    const p = loadUserProfile();
    setStreakDays(Math.max(1, p.streakDays || 1));
    try {
      const savedMood = localStorage.getItem(`abrag_mood_${win.todayIso}`);
      if (savedMood) setSelectedMood(savedMood);
    } catch {
      // ignore
    }
  }, [dailyHoroscopes]);

  useEffect(() => {
    const p = loadUserProfile();
    if (pinnedSign) setSelectedSlug(pinnedSign);
    else if (p.sunSignSlug) setSelectedSlug(p.sunSignSlug);
  }, [pinnedSign]);

  const activeSign = getSignBySlug(selectedSlug) || ZODIAC_SIGNS[4];
  const activeHoroscope =
    liveData.dailyHoroscopes.find((h) => h.signSlug === activeSign.slug) ||
    liveData.dailyHoroscopes[0];

  const bestPartner =
    getSignBySlug(activeHoroscope.bestMatchSlug || activeSign.bestMatches[0]) ||
    ZODIAC_SIGNS[6];
  const compatReport = useMemo(
    () => getCompatibilityReport(activeSign.slug, bestPartner.slug),
    [activeSign.slug, bestPartner.slug]
  );

  const todayQuote = useMemo(() => {
    const key = `${liveData.activeDateIso}:${activeSign.slug}`;
    let h = 0;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 997;
    return DAILY_QUOTES_AR[h % DAILY_QUOTES_AR.length];
  }, [liveData.activeDateIso, activeSign.slug]);

  const goldenHour = getGoldenHourForElement(activeSign.element);
  const shortDateAr = liveData.gregorianDate.replace(/\s+\d{4}$/u, "").trim();

  const handleSelectSign = (slug: string) => {
    void triggerHaptic("light");
    setSelectedSlug(slug);
    setPinnedSign(slug);
    void syncAndroidHomeWidgets(slug);
  };

  const handleCycleTheme = () => {
    void triggerHaptic("light");
    const idx = THEME_CYCLE.indexOf(theme);
    setTheme(THEME_CYCLE[(idx + 1) % THEME_CYCLE.length]);
  };

  const handleSelectMood = (moodId: string) => {
    void triggerHaptic("light");
    setSelectedMood(moodId);
    try {
      const todayIso = getPublishingWindow(new Date()).todayIso;
      localStorage.setItem(`abrag_mood_${todayIso}`, moodId);
    } catch {
      // ignore
    }
  };

  const handleQuoteTap = () => {
    void triggerHaptic("medium");
    if (quoteFlipped) {
      void shareContent({
        title: `رسالة اليوم لـ ${activeSign.fullNameAr} — أبراج نت`,
        text: `«${todayQuote}»\n${activeHoroscope.advice}`,
        url: `https://abrag.net/daily-horoscopes/${activeSign.slug}/`,
      });
    }
    setQuoteFlipped((v) => !v);
  };

  const firstName = user?.displayName ? user.displayName.split(" ")[0] : "";
  const activeMoodLabel =
    MOOD_OPTIONS.find((m) => m.id === selectedMood)?.label || "ملهم";

  return (
    <div className="mapp-home-root ios-bento-root">
      <div className="container mapp-home-stack">
        {/* 1. iOS LIQUID GLASS TOP GREETING HEADER */}
        <header className="ios-home-header">
          <div className="ios-home-greeting-col">
            <h2 className="ios-home-greeting">
              {firstName ? `${greetingLabel}، ${firstName}` : greetingLabel}
            </h2>
            <p className="ios-home-date">{shortDateAr}</p>
          </div>
          <div className="ios-home-header-actions">
            <button
              type="button"
              className="ios-glass-circle-btn"
              onClick={handleCycleTheme}
              aria-label="تبديل مظهر التطبيق"
              title="تبديل المظهر"
            >
              <Palette size={17} />
            </button>
            <Link
              href="/profile"
              className="ios-glass-circle-btn"
              aria-label="الملف الشخصي"
              title="ملفي الشخصي"
            >
              <User size={17} />
            </Link>
          </div>
        </header>

        {/* 2. HORIZONTAL 12-SIGN GLASS PILL CAROUSEL + 12-SIGN GRID TOGGLE */}
        <section className="mapp-zodiac-section" aria-label="اختر برجك">
          <div className="ios-zodiac-bar-head">
            <div className="ios-zodiac-pills-scroll" role="listbox" aria-label="الأبراج الاثني عشر">
              {ZODIAC_SIGNS.map((sign) => {
                const isSelected = sign.slug === activeSign.slug;
                return (
                  <button
                    key={sign.slug}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`ios-sign-pill${isSelected ? " is-active" : ""}`}
                    onClick={() => handleSelectSign(sign.slug)}
                  >
                    <img
                      src={assetPath(getZodiacImage(sign.slug, theme))}
                      alt=""
                      aria-hidden="true"
                      className="ios-sign-pill-img"
                    />
                    <span>{sign.fullNameAr}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              id="mapp-toggle-all-signs"
              className={`ios-glass-circle-btn ios-grid-toggle${showAllGrid ? " is-active" : ""}`}
              onClick={() => {
                void triggerHaptic("light");
                setShowAllGrid((v) => !v);
              }}
              aria-label={showAllGrid ? "إخفاء شبكة الأبراج" : "عرض كل الأبراج الـ 12"}
              title="كل الأبراج الـ 12"
            >
              <Grid2x2 size={15} />
            </button>
          </div>

          {showAllGrid && (
            <div className="mapp-zodiac-grid-12" style={{ marginTop: "0.75rem" }}>
              {ZODIAC_SIGNS.map((sign) => {
                const isSelected = sign.slug === activeSign.slug;
                return (
                  <Link
                    key={sign.slug}
                    href={`/horoscope/${sign.slug}`}
                    onClick={() => handleSelectSign(sign.slug)}
                    className={`mapp-zodiac-tile${isSelected ? " active" : ""}`}
                  >
                    <span className="mapp-orb-wrap">
                      <img
                        src={assetPath(getZodiacImage(sign.slug, theme))}
                        alt={sign.fullNameAr}
                        className="mapp-orb-img"
                      />
                    </span>
                    <span className="mapp-orb-name">{sign.nameAr}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. HERO LIQUID GLASS WIDGET CARD (SIGN + 3 APPLE FITNESS+ GLOWING KPI RINGS) */}
        <section className="ios-hero-widget" aria-label={`حظك اليوم ${activeSign.fullNameAr}`}>
          <div className="ios-hero-widget-glow" aria-hidden="true" />
          <div className="ios-hero-widget-head">
            <img
              src={assetPath(getZodiacImage(activeSign.slug, theme))}
              alt={activeSign.fullNameAr}
              className="ios-hero-widget-emblem"
            />
            <span className="ios-hero-widget-title">
              {activeSign.fullNameAr} · حظك اليوم
            </span>
          </div>

          <Link
            href={`/daily-horoscopes/${activeSign.slug}`}
            className="ios-hero-widget-copy"
          >
            <p className="ios-hero-widget-headline">
              {activeHoroscope.headline} — {activeHoroscope.advice}
            </p>
          </Link>

          <div className="ios-kpi-rings-row">
            <FitnessKpiRing label="العمل" score={activeHoroscope.scoreCareer} tone="gold" />
            <FitnessKpiRing label="العاطفة" score={activeHoroscope.scoreLove} tone="amber" />
            <FitnessKpiRing label="الصحة" score={activeHoroscope.scoreHealth} tone="sapphire" />
          </div>

          <div className="ios-hero-widget-actions">
            <Link href={`/daily-horoscopes/${activeSign.slug}`} className="mapp-primary-pill">
              <span>اقرأ حظك اليوم كاملاً</span>
              <ArrowLeft size={15} />
            </Link>
            <Link href={`/horoscope/${activeSign.slug}`} className="mapp-ghost-pill">
              <span>ملف البرج</span>
            </Link>
          </div>
        </section>

        {/* 4. 2x2 LIVE iOS BENTO WIDGETS GRID */}
        <section className="ios-bento-2x2" aria-label="لوحة الويدجيتات السريعة">
          {/* Widget 1: Moon Phase & Golden Hour */}
          <Link href="/daily-horoscopes" className="ios-bento-widget">
            <span className="ios-bento-icon-wrap is-moon">
              <Moon size={19} />
            </span>
            <strong className="ios-bento-title">
              طور القمر {liveData.lunar.illuminationPct}%
            </strong>
            <span className="ios-bento-sub">الساعة الذهبية {goldenHour}</span>
          </Link>

          {/* Widget 2: Today's Top Compatibility */}
          <Link
            href={`/compatibility/${activeSign.slug}-${bestPartner.slug}`}
            className="ios-bento-widget"
          >
            <span className="ios-bento-icon-wrap is-gold">
              <HeartHandshake size={19} />
            </span>
            <strong className="ios-bento-title">توافق اليوم</strong>
            <span className="ios-bento-sub">
              {activeSign.nameAr} × {bestPartner.nameAr}{" "}
              {compatReport?.overallScore || 92}%
            </span>
          </Link>

          {/* Widget 3: Daily Message / Affirmation */}
          <button
            type="button"
            className={`ios-bento-widget ios-bento-widget-btn${quoteFlipped ? " is-flipped" : ""}`}
            onClick={handleQuoteTap}
          >
            <span className="ios-bento-icon-wrap is-gold">
              <KeyRound size={18} />
            </span>
            <strong className="ios-bento-title">رسالة اليوم</strong>
            <span className="ios-bento-sub">
              {quoteFlipped ? "اضغط مجدداً للمشاركة ←" : todayQuote}
            </span>
          </button>

          {/* Widget 4: Daily Streak + Interactive Mood Dots */}
          <div className="ios-bento-widget ios-streak-widget">
            <div className="ios-streak-top">
              <strong className="ios-bento-title">سلسلتك اليومية</strong>
              <span className="ios-bento-sub">
                {streakDays} {streakDays === 1 ? "يوم" : streakDays <= 10 ? "أيام" : "يوماً"} · {activeMoodLabel}
              </span>
            </div>
            <div className="ios-mood-dots" role="group" aria-label="اختر حالتك المزاجية اليوم">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-label={m.label}
                  title={m.label}
                  className={`ios-mood-dot${selectedMood === m.id ? " is-active" : ""}`}
                  style={{ ["--dot-color" as string]: m.color }}
                  onClick={() => handleSelectMood(m.id)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 4.5 SLEEP SOUNDS & MADAR WELLNESS GLASS QUICK CARD */}
        <section className="ios-sleep-promo-row" aria-label="أصوات النوم والهدوء">
          <Link href="/sleep" className="ios-sleep-card">
            <span className="ios-bento-icon-wrap is-moon">
              <Moon size={19} />
            </span>
            <div className="ios-sleep-card-copy">
              <strong>أصوات النوم العميق (20 صوتاً)</strong>
              <span>مطر · بحر · بابور الجاز · مروحة · معاينة 5ث</span>
            </div>
            <ArrowLeft size={15} style={{ color: "var(--gold)", flexShrink: 0 }} />
          </Link>
        </section>

        {/* 5. QUICK STUDIOS & MORE TOOLS GLASS RAIL */}
        <section aria-label="الاستوديوهات والمزيد">
          <div className="mapp-section-head">
            <h2 className="mapp-section-label">المزيد والاستوديوهات</h2>
            <Link href="/wellness" className="mapp-link-more">
              التأمل والتركيز ←
            </Link>
          </div>

          <div className="mapp-chips-rail">
            <Link href="/sleep" className="mapp-quick-chip is-featured">
              <Moon size={15} />
              <span>أصوات النوم</span>
            </Link>
            <Link href="/wellness" className="mapp-quick-chip is-featured">
              <Sun size={15} />
              <span>التنفس والتركيز</span>
            </Link>
            <Link href="/dreams" className="mapp-quick-chip">
              <BookOpen size={15} />
              <span>تفسير الأحلام</span>
            </Link>
            <Link href="/coffee-reading" className="mapp-quick-chip">
              <Coffee size={15} />
              <span>قراءة الفنجان</span>
            </Link>
            <Link href="/face-reading" className="mapp-quick-chip">
              <Smile size={15} />
              <span>تحليل الوجه</span>
            </Link>
            <Link href="/palm-reading" className="mapp-quick-chip">
              <Hand size={15} />
              <span>قراءة الكف</span>
            </Link>
            <Link href="/tools#story-card" className="mapp-quick-chip">
              <Layers size={15} />
              <span>بطاقة ستوري 3D</span>
            </Link>
            <Link href="/astrologers" className="mapp-quick-chip">
              <Award size={15} />
              <span>علماء الأبراج</span>
            </Link>
            <Link href="/community" className="mapp-quick-chip">
              <Users size={15} />
              <span>المجتمع</span>
            </Link>
            <Link href="/daily-horoscopes" className="mapp-quick-chip">
              <Sun size={15} />
              <span>الأبراج الـ 12</span>
            </Link>
          </div>
        </section>

        {/* 6. APPLE NEWS+ STYLE COMPACT LATEST MAGAZINE CARDS */}
        <section className="mapp-articles-card ios-articles-sheet" aria-label="المجلة اليومية">
          <div className="mapp-section-head" style={{ marginBottom: "0.4rem" }}>
            <h2 className="mapp-section-label">مختارات مجلة أبراج</h2>
            <Link href="/articles" className="mapp-link-more">
              عرض الكل ←
            </Link>
          </div>

          <div className="mapp-articles-list">
            {featuredArticles.slice(0, 3).map((art) => (
              <Link key={art.slug} href={`/articles/${art.slug}`} className="mapp-article-row">
                <img
                  src={assetPath(art.image)}
                  alt={art.titleAr}
                  className="mapp-article-thumb"
                />
                <div className="mapp-article-info">
                  <span className="mapp-article-cat">{art.categoryLabelAr}</span>
                  <strong className="mapp-article-title">{art.titleAr}</strong>
                </div>
                <ArrowLeft size={15} className="mapp-article-arrow" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
