"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  Coffee,
  Grid2x2,
  Hand,
  HeartHandshake,
  Layers,
  Moon,
  Palette,
  Smile,
  Sun,
  User,
  Users,
  Wind,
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
import { ARTICLE_IMAGE_LIBRARY, getPublishingWindow } from "@/lib/abrag-config";
import { EditorialArticle } from "@/data/articles";
import { assetPath } from "@/lib/asset-path";
import { Theme, useFalakTheme } from "./ThemeProvider";
import { useAbragAuth } from "./AuthProvider";
import {
  shareContent,
  subscribeDailyHoroscopePush,
  triggerHaptic,
} from "@/lib/native-bridge";
import { getGoldenHourForElement, syncAndroidHomeWidgets } from "@/lib/widget-bridge";
import { loadUserProfile } from "@/lib/user-store";
import { NativeAdSlot } from "./NativeAdSlot";
import { openPrimarySignPicker } from "./ZodiacWelcomePicker";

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
  { id: "calm", label: "هادئ", color: "#3b82f6" },
  { id: "focused", label: "مركّز", color: "#10b981" },
  { id: "inspired", label: "ملهم", color: "#d4af6a" },
  { id: "grateful", label: "ممتن", color: "#f59e0b" },
  { id: "reflective", label: "متأمل", color: "#8b5cf6" },
] as const;

const THEME_CYCLE: Theme[] = ["light", "dark", "obsidian"];

function CosmicKpiRing({
  label,
  score,
  tone,
}: {
  label: string;
  score: number;
  tone: "gold" | "amber" | "sapphire";
}) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, score)) / 100) * c;
  const strokeMap = {
    gold: "#f0d394",
    amber: "#f59e0b",
    sapphire: "#60a5fa",
  };
  return (
    <div className={`celestial-kpi-ring is-${tone}`}>
      <svg width="60" height="60" viewBox="0 0 62 62" aria-hidden="true">
        <circle
          cx="31"
          cy="31"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="5"
        />
        <circle
          cx="31"
          cy="31"
          r={r}
          fill="none"
          stroke={strokeMap[tone]}
          strokeWidth="5"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 31 31)"
          className="ios-kpi-arc"
        />
        <text
          x="31"
          y="32"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#ffffff"
          fontSize="13"
          fontWeight="800"
        >
          {score}%
        </text>
      </svg>
      <span className="celestial-kpi-label">{label}</span>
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
  const [pushNotice, setPushNotice] = useState<string | null>(null);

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

  const handleEnableBell = async () => {
    void triggerHaptic("light");
    const res = await subscribeDailyHoroscopePush(activeSign.slug, 22);
    setPushNotice(res.messageAr);
    setTimeout(() => setPushNotice(null), 3500);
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

  const handleShareQuote = () => {
    void triggerHaptic("medium");
    void shareContent({
      title: `حظك اليوم ${activeSign.fullNameAr} — أبراج نت`,
      text: `${activeHoroscope.headline}\n«${todayQuote}»`,
      url: `https://abrag.net/daily-horoscopes/${activeSign.slug}/`,
    });
  };

  const firstName = user?.displayName ? user.displayName.split(" ")[0] : "";
  const activeMoodLabel =
    MOOD_OPTIONS.find((m) => m.id === selectedMood)?.label || "ملهم";

  return (
    <div className="mapp-home-root celestial-home-root">
      {/* ================================================================
          STAGE 1: DEEP ROYAL COSMIC NIGHT SKY HEADER + FEATURED CARDS
          ================================================================ */}
      <div className="celestial-sky-stage">
        <div className="celestial-sky-stars" aria-hidden="true" />
        <div className="container celestial-sky-inner">
          {/* 1. Minimal Celestial Top Brand Bar */}
          <header className="celestial-top-bar">
            <div className="celestial-top-group">
              <button
                type="button"
                className="celestial-circle-btn"
                onClick={handleEnableBell}
                aria-label="تفعيل تنبيه حظك اليوم"
                title="تنبيه حظك اليوم"
              >
                <Bell size={16} />
              </button>
              <button
                type="button"
                className="celestial-circle-btn"
                onClick={handleCycleTheme}
                aria-label="تبديل مظهر التطبيق"
                title="تبديل المظهر (سماوي / ليلي / أوبسيديان)"
              >
                <Palette size={16} />
              </button>
            </div>

            <div className="celestial-brand-lockup" aria-label="أبراج ABRAG">
              <img
                src={assetPath(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass)}
                alt=""
                aria-hidden="true"
                className="celestial-brand-icon"
              />
              <span className="celestial-brand-text" dir="ltr">
                ABRAG
              </span>
            </div>

            <div className="celestial-top-group">
              <Link
                href="/profile"
                className="celestial-circle-btn"
                aria-label="الملف الشخصي"
                title="ملفي الشخصي"
              >
                <User size={16} />
              </Link>
            </div>
          </header>

          {pushNotice && (
            <div className="celestial-push-toast" role="status">
              {pushNotice}
            </div>
          )}

          {/* 2. Greeting + 1-Tap Primary Sign Switcher */}
          <div className="celestial-greeting-row">
            <h2 className="celestial-greeting-title">
              {firstName ? `${greetingLabel}، ${firstName}` : greetingLabel}
            </h2>
            <div className="celestial-greeting-meta">
              <button
                type="button"
                id="celestial-change-sign-btn"
                className="celestial-sign-badge-btn"
                onClick={() => {
                  void triggerHaptic("light");
                  openPrimarySignPicker();
                }}
              >
                <span>برجك: {activeSign.nameAr}</span>
                <ChevronDown size={13} />
              </button>
              <span className="celestial-date-chip">{shortDateAr}</span>
            </div>
          </div>

          {/* 3. Compact 12-Sign Horizontal Glass Pills + 12-Sign Grid Toggle */}
          <section className="celestial-zodiac-rail-wrap" aria-label="اختر برجك">
            <div className="ios-zodiac-bar-head">
              <div
                className="ios-zodiac-pills-scroll"
                role="listbox"
                aria-label="الأبراج الاثنا عشر"
              >
                {ZODIAC_SIGNS.map((sign) => {
                  const isSelected = sign.slug === activeSign.slug;
                  return (
                    <button
                      key={sign.slug}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`celestial-sign-pill${isSelected ? " is-active" : ""}`}
                      onClick={() => handleSelectSign(sign.slug)}
                    >
                      <img
                        src={assetPath(getZodiacImage(sign.slug, "dark"))}
                        alt=""
                        aria-hidden="true"
                        className="ios-sign-pill-img"
                      />
                      <span>{sign.nameAr}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                id="mapp-toggle-all-signs"
                className={`celestial-circle-btn is-sm${showAllGrid ? " is-active" : ""}`}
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
              <div className="celestial-zodiac-grid-12">
                {ZODIAC_SIGNS.map((sign) => {
                  const isSelected = sign.slug === activeSign.slug;
                  return (
                    <Link
                      key={sign.slug}
                      href={`/horoscope/${sign.slug}`}
                      onClick={() => handleSelectSign(sign.slug)}
                      className={`celestial-zodiac-mini-tile${isSelected ? " active" : ""}`}
                    >
                      <img
                        src={assetPath(getZodiacImage(sign.slug, "dark"))}
                        alt={sign.fullNameAr}
                        className="celestial-zodiac-mini-img"
                      />
                      <span>{sign.nameAr}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* 4. FEATURED DARK COSMIC CARD 1: TODAY'S HOROSCOPE & 3 KPI RINGS */}
          <section
            className="celestial-hero-card"
            aria-label={`حظك اليوم ${activeSign.fullNameAr}`}
          >
            <div className="celestial-hero-head">
              <div className="celestial-hero-sign-id">
                <img
                  src={assetPath(getZodiacImage(activeSign.slug, "dark"))}
                  alt={activeSign.fullNameAr}
                  className="celestial-hero-emblem"
                />
                <div>
                  <strong className="celestial-hero-title">
                    {activeSign.fullNameAr} · حظك اليوم
                  </strong>
                  <span className="celestial-hero-sub">
                    {activeSign.element} · {activeSign.dateRangeAr}
                  </span>
                </div>
              </div>
              <Link
                href={`/horoscope/${activeSign.slug}`}
                className="celestial-profile-chip"
              >
                ملف البرج
              </Link>
            </div>

            <Link
              href={`/daily-horoscopes/${activeSign.slug}`}
              className="celestial-hero-copy"
            >
              <p className="celestial-hero-headline">
                {activeHoroscope.headline} — {activeHoroscope.advice}
              </p>
            </Link>

            <div className="celestial-kpi-row">
              <CosmicKpiRing
                label="العمل"
                score={activeHoroscope.scoreCareer}
                tone="gold"
              />
              <CosmicKpiRing
                label="العاطفة"
                score={activeHoroscope.scoreLove}
                tone="amber"
              />
              <CosmicKpiRing
                label="الصحة"
                score={activeHoroscope.scoreHealth}
                tone="sapphire"
              />
            </div>

            <div className="celestial-hero-cta-row">
              <Link
                href={`/daily-horoscopes/${activeSign.slug}`}
                className="celestial-primary-cta"
              >
                <span>اقرأ حظك اليوم كاملاً</span>
                <ArrowLeft size={15} />
              </Link>
            </div>
          </section>

          {/* 5. FEATURED PHOTOGRAPHIC DARK CARD 2: MOON TODAY & GOLDEN HOUR */}
          <button
            type="button"
            className="celestial-moon-banner"
            onClick={handleShareQuote}
            aria-label="القمر اليوم والساعة الذهبية — اضغط لمشاركة رسالة اليوم"
          >
            <div className="celestial-moon-copy">
              <span className="celestial-moon-eyebrow">القمر اليوم والساعة الذهبية</span>
              <strong className="celestial-moon-phase">
                {liveData.lunar.phaseNameAr} · الإضاءة {liveData.lunar.illuminationPct}%
              </strong>
              <span className="celestial-moon-detail">
                القمر في {liveData.lunar.moonSignNameAr} · الساعة الذهبية {goldenHour}
              </span>
            </div>
            <img
              src={assetPath("/images/lunar-macro.jpg")}
              alt={`طور القمر اليوم: ${liveData.lunar.phaseNameAr}`}
              className="celestial-moon-photo"
            />
          </button>
        </div>
      </div>

      {/* ================================================================
          STAGE 2: CRISP PEARL-WHITE ROUNDED SHEET (3x2 GRID + CARDS)
          ================================================================ */}
      <div className="celestial-pearl-sheet">
        <div className="container celestial-pearl-stack">
          {/* 6. ICONIC 3x2 ELEVATED WHITE SERVICE TILES */}
          <section aria-label="الأقسام والخدمات التفاعلية">
            <div className="celestial-grid-3x2">
              <Link href="/compatibility" className="celestial-app-tile">
                <span className="celestial-tile-badge is-rose">
                  <HeartHandshake size={21} strokeWidth={2} />
                </span>
                <strong className="celestial-tile-title">توافق الأبراج</strong>
                <span className="celestial-tile-sub">
                  {activeSign.nameAr} × {bestPartner.nameAr} {compatReport?.overallScore || 92}%
                </span>
              </Link>

              <Link href="/coffee-reading" className="celestial-app-tile">
                <span className="celestial-tile-badge is-amber">
                  <Coffee size={21} strokeWidth={2} />
                </span>
                <strong className="celestial-tile-title">قراءة الفنجان</strong>
                <span className="celestial-tile-sub">تحليل فوري</span>
              </Link>

              <Link href="/face-reading" className="celestial-app-tile">
                <span className="celestial-tile-badge is-blue">
                  <Smile size={21} strokeWidth={2} />
                </span>
                <strong className="celestial-tile-title">تحليل الوجه</strong>
                <span className="celestial-tile-sub">فراسة ثقافية</span>
              </Link>

              <Link href="/palm-reading" className="celestial-app-tile">
                <span className="celestial-tile-badge is-emerald">
                  <Hand size={21} strokeWidth={2} />
                </span>
                <strong className="celestial-tile-title">قراءة الكف</strong>
                <span className="celestial-tile-sub">خطوط الكف</span>
              </Link>

              <Link href="/sleep" className="celestial-app-tile">
                <span className="celestial-tile-badge is-violet">
                  <Moon size={21} strokeWidth={2} />
                </span>
                <strong className="celestial-tile-title">أصوات النوم</strong>
                <span className="celestial-tile-sub">20 صوتاً هادئاً</span>
              </Link>

              <Link href="/dreams" className="celestial-app-tile">
                <span className="celestial-tile-badge is-cyan">
                  <BookOpen size={21} strokeWidth={2} />
                </span>
                <strong className="celestial-tile-title">تفسير الأحلام</strong>
                <span className="celestial-tile-sub">ابن سيرين</span>
              </Link>
            </div>
          </section>

          {/* Native Ad Slot #1 on Home (Android AdMob Native Advanced) */}
          <NativeAdSlot slotKey="home-mid" size="small" />

          {/* 7. SECONDARY QUICK TOOLS RAIL */}
          <div className="mapp-chips-rail">
            <Link href="/wellness" className="celestial-quick-pill">
              <Wind size={15} />
              <span>التنفس والتركيز والمفكرة</span>
            </Link>
            <Link href="/community" className="celestial-quick-pill">
              <Users size={15} />
              <span>المجتمع والريلز</span>
            </Link>
            <Link href="/astrologers" className="celestial-quick-pill">
              <Award size={15} />
              <span>علماء الأبراج</span>
            </Link>
            <Link href="/tools#story-card" className="celestial-quick-pill">
              <Layers size={15} />
              <span>بطاقة ستوري 3D</span>
            </Link>
            <Link href="/daily-horoscopes" className="celestial-quick-pill">
              <Sun size={15} />
              <span>كل الأبراج الـ 12</span>
            </Link>
          </div>

          {/* 8. COMPACT STREAK + DAILY MOOD CHECK-IN CARD */}
          <section className="celestial-mood-card" aria-label="سلسلتك اليومية ومزاجك">
            <div className="celestial-mood-copy">
              <strong className="celestial-mood-title">
                سلسلتك اليومية · {streakDays}{" "}
                {streakDays === 1 ? "يوم" : streakDays <= 10 ? "أيام" : "يوماً"}
              </strong>
              <span className="celestial-mood-sub">
                مزاجك اليوم: {activeMoodLabel} · «{todayQuote}»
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
          </section>

          {/* 9. CRISP WHITE HORIZONTAL MAGAZINE ARTICLE ROWS */}
          <section aria-label="مختارات مجلة أبراج">
            <div className="mapp-section-head">
              <h2 className="mapp-section-label">مختارات مجلة أبراج</h2>
              <Link href="/articles" className="mapp-link-more">
                عرض الكل ←
              </Link>
            </div>

            <div className="celestial-articles-stack">
              {featuredArticles.slice(0, 4).map((art) => (
                <Link
                  key={art.slug}
                  href={`/articles/${art.slug}`}
                  className="celestial-article-card"
                >
                  <img
                    src={assetPath(art.image)}
                    alt={art.titleAr}
                    className="celestial-article-thumb"
                  />
                  <div className="celestial-article-body">
                    <span className="celestial-article-cat">{art.categoryLabelAr}</span>
                    <strong className="celestial-article-title">{art.titleAr}</strong>
                  </div>
                  <ChevronLeft size={17} className="celestial-article-chevron" />
                </Link>
              ))}
            </div>
          </section>

          {/* Native Ad Slot #2 on Home (Android AdMob Native Advanced) */}
          <NativeAdSlot slotKey="home-bottom" size="small" />
        </div>
      </div>
    </div>
  );
}
