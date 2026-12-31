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
  Coins,
  Compass,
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
import { openCoinWalletModal } from "./CoinGateModal";
import { getCoinBalance, isUnlimitedVipUser } from "@/lib/coins-store";
import { trackGaEvent } from "@/lib/analytics";
import {
  fetchMobileControlConfig,
  setPeriodicNotificationsMutedByUser,
  syncPeriodicNotifications,
} from "@/lib/mobile-control";
import { ZodiacIcon } from "./ZodiacIcon";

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
  const [coinBalance, setCoinBalance] = useState<number>(5);
  const [isVipUser, setIsVipUser] = useState<boolean>(false);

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
    const syncWallet = () => {
      setCoinBalance(getCoinBalance());
      setIsVipUser(isUnlimitedVipUser());
    };
    syncWallet();
    window.addEventListener("abrag:coins-updated", syncWallet);
    window.addEventListener("abrag:vip-updated", syncWallet);
    try {
      const savedMood = localStorage.getItem(`abrag_mood_${win.todayIso}`);
      if (savedMood) setSelectedMood(savedMood);
    } catch {
      // ignore
    }
    return () => {
      window.removeEventListener("abrag:coins-updated", syncWallet);
      window.removeEventListener("abrag:vip-updated", syncWallet);
    };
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
    trackGaEvent("select_zodiac_sign", { sign: slug });
  };

  const handleCycleTheme = () => {
    void triggerHaptic("light");
    const idx = THEME_CYCLE.indexOf(theme);
    const nextTheme = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    setTheme(nextTheme);
    trackGaEvent("switch_app_theme", { theme: nextTheme });
  };

  const handleEnableBell = async () => {
    void triggerHaptic("light");
    setPeriodicNotificationsMutedByUser(false);
    const res = await subscribeDailyHoroscopePush(activeSign.slug, 22);
    const cfg = await fetchMobileControlConfig();
    const syncRes = await syncPeriodicNotifications(cfg, true);
    setPushNotice(
      syncRes.scheduled > 0
        ? `تم تفعيل تنبيهات أبراج الدورية (كل ${cfg.intervalMinutes} دقيقة) وتنبيه برجك اليومي بنجاح.`
        : res.messageAr
    );
    setTimeout(() => setPushNotice(null), 3800);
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
          STAGE 1: COMPACT ROYAL COSMIC NIGHT SKY (GOLDEN RATIO TOP ~44%)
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
                id="celestial-top-profile-btn"
                className="celestial-profile-pill-btn"
                aria-label="ملفي الشخصي"
                title="ملفي الشخصي"
              >
                <User size={14} />
                <span>ملفي</span>
              </Link>
            </div>
          </header>

          {pushNotice && (
            <div className="celestial-push-toast" role="status">
              {pushNotice}
            </div>
          )}

          {/* 2. Single-Row Greeting + Primary Sign Pill + Live Coin Wallet */}
          <div className="celestial-greeting-inline">
            <div>
              <h2 className="celestial-greeting-title">
                {firstName ? `${greetingLabel}، ${firstName}` : greetingLabel}
              </h2>
              <span className="celestial-date-chip">{shortDateAr}</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.38rem", flexWrap: "wrap" }}>
              <button
                type="button"
                id="celestial-coin-wallet-btn"
                className="celestial-coin-chip-btn"
                onClick={() => {
                  void triggerHaptic("light");
                  openCoinWalletModal();
                }}
                aria-label="محفظة عملات أبراج"
              >
                <Coins size={13} />
                <span>{isVipUser ? "VIP" : `${coinBalance}`}</span>
              </button>

              <button
                type="button"
                id="celestial-change-sign-btn"
                className="celestial-sign-badge-btn"
                onClick={() => {
                  void triggerHaptic("light");
                  openPrimarySignPicker();
                }}
              >
                <ZodiacIcon slug={activeSign.slug} size={14} variant="bare" />
                <span>برجك: {activeSign.nameAr}</span>
                <ChevronDown size={13} />
              </button>
            </div>
          </div>

          {/* 3. Crisp Vector 12-Sign Horizontal Switcher Pills */}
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
                      <ZodiacIcon slug={sign.slug} size={14} variant="bare" />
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
                      <ZodiacIcon slug={sign.slug} size={18} variant="cosmic" />
                      <span>{sign.nameAr}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* 4. COMPACT FEATURED CARD 1: TODAY'S HOROSCOPE + INLINE KPI METERS */}
          <section
            className="celestial-hero-card"
            aria-label={`حظك اليوم ${activeSign.fullNameAr}`}
          >
            <div className="celestial-hero-head">
              <div className="celestial-hero-sign-id">
                <ZodiacIcon slug={activeSign.slug} size={22} variant="cosmic" />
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

            {/* Sleek Compact 3-Metric Strip (keeps Pearl-White 3x2 grid visible above the fold!) */}
            <div className="celestial-kpi-pills-row" aria-label="مؤشرات اليوم">
              <div className="celestial-kpi-pill">
                <span className="celestial-kpi-dot is-gold" aria-hidden="true" />
                <span className="celestial-kpi-pill-name">العمل</span>
                <strong className="celestial-kpi-pill-val">{activeHoroscope.scoreCareer}%</strong>
              </div>
              <div className="celestial-kpi-pill">
                <span className="celestial-kpi-dot is-amber" aria-hidden="true" />
                <span className="celestial-kpi-pill-name">العاطفة</span>
                <strong className="celestial-kpi-pill-val">{activeHoroscope.scoreLove}%</strong>
              </div>
              <div className="celestial-kpi-pill">
                <span className="celestial-kpi-dot is-sapphire" aria-hidden="true" />
                <span className="celestial-kpi-pill-name">الصحة</span>
                <strong className="celestial-kpi-pill-val">{activeHoroscope.scoreHealth}%</strong>
              </div>
            </div>

            <Link
              href={`/daily-horoscopes/${activeSign.slug}`}
              className="celestial-primary-cta"
            >
              <span>اقرأ حظك اليوم كاملاً</span>
              <ArrowLeft size={15} />
            </Link>
          </section>

          {/* 5. SLIM PHOTOGRAPHIC MOON & GOLDEN HOUR STRIP */}
          <button
            type="button"
            className="celestial-moon-banner"
            onClick={handleShareQuote}
            aria-label="القمر اليوم والساعة الذهبية — اضغط لمشاركة رسالة اليوم"
          >
            <img
              src={assetPath("/images/lunar-macro.webp")}
              alt={`طور القمر اليوم: ${liveData.lunar.phaseNameAr}`}
              width={56}
              height={56}
              className="celestial-moon-photo"
            />
            <div className="celestial-moon-copy">
              <strong className="celestial-moon-phase">
                {liveData.lunar.phaseNameAr} · الإضاءة {liveData.lunar.illuminationPct}%
              </strong>
              <span className="celestial-moon-detail">
                القمر في {liveData.lunar.moonSignNameAr} · الساعة الذهبية {goldenHour}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* ================================================================
          STAGE 2: CRISP PEARL-WHITE ROUNDED SHEET (IMMEDIATELY VISIBLE!)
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
                <span className="celestial-tile-sub">58 صوتاً استوديو</span>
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

          {/* Native Ad Slot #1 on Home (Top of Pearl Sheet) */}
          <NativeAdSlot slotKey="home-top" size="small" />

          {/* 7. SECONDARY QUICK TOOLS RAIL */}
          <div className="mapp-chips-rail">
            <Link href="/birth-chart" className="celestial-quick-pill is-featured-chart">
              <Compass size={15} />
              <span>الخريطة الفلكية الكاملة 360°</span>
            </Link>
            <Link href="/more" className="celestial-quick-pill">
              <Wind size={15} />
              <span>اختبارات الشخصية والطالع</span>
            </Link>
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

          {/* Native Ad Slot #2 on Home (Middle of Page) */}
          <NativeAdSlot slotKey="home-mid" size="small" />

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
