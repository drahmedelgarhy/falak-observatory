"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Coffee,
  Film,
  Hand,
  HeartHandshake,
  Home,
  Layers,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Palette,
  Search,
  ShieldCheck,
  Smartphone,
  Smile,
  Sun,
  User,
  Users,
  Wind,
  X,
} from "lucide-react";
import { LunarTelemetry, getArabicDates, getLunarTelemetry, getPlanetaryPositions, normalizeArabic } from "@/lib/astronomy";
import { assetPath } from "@/lib/asset-path";
import {
  APPLE_APP_STORE_MADAR_URL,
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  GOOGLE_PLAY_APP_URL,
  getPublishingWindow,
} from "@/lib/abrag-config";
import { trackGaEvent } from "@/lib/analytics";
import { Theme, useFalakTheme } from "./ThemeProvider";
import { useAbragAuth } from "./AuthProvider";
import { subscribeDailyHoroscopePush, triggerHaptic } from "@/lib/native-bridge";
import { ZODIAC_SIGNS, getSignBySlug } from "@/data/zodiac";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import { ResolvedImage } from "./ResolvedMedia";
import { VerifiedBadge } from "./VerifiedBadge";

interface SiteHeaderProps {
  lunar: LunarTelemetry;
  gregorianDate: string;
  hijriDate: string;
  mercuryTransit: string;
  venusTransit: string;
  totalPages: number;
}

interface SearchHit {
  type: string;
  typeLabelAr: string;
  titleAr: string;
  excerptAr: string;
  href: string;
}

const PRIMARY_NAV = [
  { href: "/daily-horoscopes", label: "حظك اليوم" },
  { href: "/community", label: "المجتمع", highlight: true },
  { href: "/compatibility", label: "توافق الأبراج" },
  { href: "/astrologers", label: "علماء الأبراج" },
  { href: "/articles", label: "المجلة" },
];

const STUDIOS_MENU = [
  { href: "/birth-chart", label: "الخريطة الفلكية الكاملة 360°", sub: "البيوت الـ 12، الكواكب السبعة، والطالع والزوايا", icon: Sun },
  { href: "/sleep", label: "أصوات النوم العميق (58 صوتاً استوديو)", sub: "الغسالات، شعلة النار، بابور الجاز، الناي، أطفال + معاينة 5ث", icon: Moon },
  { href: "/wellness", label: "التنفس والتركيز والمفكرة (المزيد)", sub: "تمارين التنفس، مؤقت التركيز، MBTI وبوصلة القرار", icon: Wind },
  { href: "/coffee-reading", label: "قراءة الفنجان", sub: "رموز تراثية وترفيهية", icon: Coffee },
  { href: "/face-reading", label: "تحليل ملامح الوجه", sub: "فراسة ثقافية ممتعة", icon: Smile },
  { href: "/palm-reading", label: "قراءة كف اليد", sub: "تحليل خطوط الكف الترفيهي", icon: Hand },
  { href: "/tools#story-card", label: "بطاقات الستوري 3D", sub: "تصميم 1080×1920 للمشاركة", icon: Layers },
  { href: "/dreams", label: "موسوعة الأحلام والرموز", sub: "معاني الرموز التراثية", icon: Film },
];

const THEME_OPTIONS: {
  id: Theme;
  nameAr: string;
  descAr: string;
  swatchStyle: string;
  ringColor: string;
}[] = [
  {
    id: "dark",
    nameAr: "الأزرق الملكي الليلي",
    descAr: "ياقوت ليلي عميق × ذهب 24K",
    swatchStyle: "linear-gradient(135deg, #061430 0%, #1542a6 62%, #d4af6a 100%)",
    ringColor: "#d4af6a",
  },
  {
    id: "obsidian",
    nameAr: "الأوبسيديان والذهب المنحوت 3D",
    descAr: "أسود مطفي كلاسيكي × عملات ذهبية",
    swatchStyle: "linear-gradient(135deg, #07080b 0%, #1b1e26 56%, #d4af6a 100%)",
    ringColor: "#ebd096",
  },
  {
    id: "light",
    nameAr: "السماوي اللؤلؤي (أبراج)",
    descAr: "سماء ليلية ملكية × بطاقات لؤلؤية ناصعة",
    swatchStyle: "linear-gradient(135deg, #071a40 0%, #1456d2 48%, #ffffff 100%)",
    ringColor: "#1456d2",
  },
];

function runLocalSearch(q: string): SearchHit[] {
  const normQ = normalizeArabic(q);
  if (!normQ) return [];
  const results: SearchHit[] = [];

  for (const s of ZODIAC_SIGNS) {
    if (normalizeArabic(`${s.fullNameAr} ${s.nameAr} ${s.element} صفات عيوب مميزات اسرار`).includes(normQ)) {
      results.push({
        type: "zodiac",
        typeLabelAr: "بوابة البرج",
        titleAr: `${s.fullNameAr} — حظك اليوم وصفاته الكاملة`,
        excerptAr: s.overviewAr,
        href: `/horoscope/${s.slug}`,
      });
    }
  }
  for (const ex of FAMOUS_ASTROLOGERS) {
    if (normalizeArabic(`${ex.nameAr} ${ex.nameEn} ${ex.specialtyAr}`).includes(normQ)) {
      results.push({
        type: "astrologer",
        typeLabelAr: "علماء الأبراج",
        titleAr: `${ex.nameAr} — ${ex.specialtyAr}`,
        excerptAr: ex.signatureStyleAr,
        href: `/astrologers/${ex.slug}`,
      });
    }
  }
  for (const d of DREAM_ENTRIES) {
    if (normalizeArabic(`${d.titleAr} ${d.symbolAr} ${d.keywords.join(" ")}`).includes(normQ)) {
      results.push({
        type: "dream",
        typeLabelAr: "موسوعة الرموز",
        titleAr: d.titleAr,
        excerptAr: d.excerptAr,
        href: `/dreams/${d.slug}`,
      });
    }
  }
  for (const c of COFFEE_SYMBOLS) {
    if (normalizeArabic(`${c.nameAr} ${c.keywords.join(" ")} ${c.summaryAr}`).includes(normQ)) {
      results.push({
        type: "coffee",
        typeLabelAr: "رموز الفنجان",
        titleAr: `رمز ${c.nameAr} في قراءة الفنجان الترفيهية`,
        excerptAr: c.summaryAr,
        href: `/coffee-reading/${c.slug}`,
      });
    }
  }
  for (const a of EDITORIAL_ARTICLES) {
    if (normalizeArabic(`${a.titleAr} ${a.subtitleAr} ${a.tags.join(" ")}`).includes(normQ)) {
      results.push({
        type: "article",
        typeLabelAr: a.categoryLabelAr,
        titleAr: a.titleAr,
        excerptAr: a.subtitleAr,
        href: `/articles/${a.slug}`,
      });
    }
  }
  return results.slice(0, 16);
}

export function SiteHeader({
  lunar,
  gregorianDate,
  hijriDate,
  mercuryTransit,
  venusTransit,
  totalPages,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme, pinnedSign } = useFalakTheme();
  const { user, isAdmin, signOut } = useAbragAuth();

  const [searchOpen, setSearchOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [studiosMenuOpen, setStudiosMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isNativeShell, setIsNativeShell] = useState(false);

  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [pushToast, setPushToast] = useState<string | null>(null);
  const [liveTelemetry, setLiveTelemetry] = useState(() => ({
    lunar,
    gregorianDate,
    hijriDate,
    mercuryTransit,
    venusTransit,
  }));

  useEffect(() => {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    const isLocalPreview =
      (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
      window.location.search.includes("native_preview=1");
    if (cap?.isNativePlatform?.() || isLocalPreview) {
      setIsNativeShell(true);
    }
    const win = getPublishingWindow(new Date());
    const dates = getArabicDates(win.todayIso);
    const liveLunar = getLunarTelemetry(win.todayIso);
    const planets = getPlanetaryPositions(win.todayIso);
    const mercury = planets.find((p) => p.id === "mercury");
    const venus = planets.find((p) => p.id === "venus");
    setLiveTelemetry({
      lunar: liveLunar,
      gregorianDate: dates.gregorian,
      hijriDate: dates.hijri,
      mercuryTransit: mercury ? `عطارد في ${mercury.signNameAr}${mercury.retrograde ? " (تراجع)" : ""}` : "",
      venusTransit: venus ? `الزهرة في ${venus.signNameAr}` : "",
    });
  }, []);

  const themeWrapRef = useRef<HTMLDivElement>(null);
  const studiosWrapRef = useRef<HTMLLIElement>(null);
  const accountWrapRef = useRef<HTMLDivElement>(null);

  const pinnedSignObj = getSignBySlug(pinnedSign);
  const isStudioRoute =
    pathname.startsWith("/sleep") ||
    pathname.startsWith("/wellness") ||
    pathname.startsWith("/coffee-reading") ||
    pathname.startsWith("/face-reading") ||
    pathname.startsWith("/palm-reading") ||
    pathname.startsWith("/dreams") ||
    pathname.startsWith("/tools");

  useEffect(() => {
    setThemeMenuOpen(false);
    setStudiosMenuOpen(false);
    setAccountMenuOpen(false);
    setMobileDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setThemeMenuOpen(false);
        setStudiosMenuOpen(false);
        setAccountMenuOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (themeWrapRef.current && !themeWrapRef.current.contains(target)) setThemeMenuOpen(false);
      if (studiosWrapRef.current && !studiosWrapRef.current.contains(target)) setStudiosMenuOpen(false);
      if (accountWrapRef.current && !accountWrapRef.current.contains(target)) setAccountMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setHits([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (!res.ok) throw new Error("static");
        const data = (await res.json()) as { hits?: SearchHit[] };
        setHits(data.hits || []);
      } catch {
        setHits(runLocalSearch(trimmed));
      } finally {
        setLoading(false);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const handleEnablePush = async () => {
    const res = await subscribeDailyHoroscopePush(pinnedSign, 22);
    setPushToast(res.messageAr);
    setTimeout(() => setPushToast(null), 4000);
  };

  const activeThemeObj = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0];
  const hasOwnIosBar =
    pathname === "/" ||
    pathname.startsWith("/more") ||
    pathname.startsWith("/birth-chart") ||
    pathname.startsWith("/sleep") ||
    pathname.startsWith("/wellness") ||
    /^\/horoscope\/[^/]+/.test(pathname) ||
    /^\/daily-horoscopes\/[^/]+/.test(pathname) ||
    /^\/articles\/[^/]+/.test(pathname);

  const nativePageTitle = (() => {
    if (pathname.startsWith("/daily-horoscopes")) return "حظك اليوم";
    if (pathname.startsWith("/compatibility")) return "توافق الأبراج";
    if (pathname.startsWith("/community")) return "مجتمع أبراج";
    if (pathname.startsWith("/profile")) return "ملفي الشخصي";
    if (pathname.startsWith("/dreams")) return "تفسير الأحلام";
    if (pathname.startsWith("/coffee-reading")) return "قراءة الفنجان";
    if (pathname.startsWith("/face-reading")) return "تحليل الوجه";
    if (pathname.startsWith("/palm-reading")) return "قراءة الكف";
    if (pathname.startsWith("/astrologers")) return "علماء الأبراج";
    if (pathname.startsWith("/articles")) return "مجلة أبراج";
    if (pathname.startsWith("/tools")) return "الأدوات والبطاقات";
    if (pathname.startsWith("/vip")) return "باقة VIP";
    return BRAND_NAME_AR;
  })();

  return (
    <>
      {/* Sleek Native Android Subpage iOS Top Bar (replaces heavy web masthead inside Capacitor Android) */}
      {isNativeShell && !hasOwnIosBar && (
        <div className="native-subpage-topbar" role="banner">
          <button
            type="button"
            className="ios-reader-back"
            onClick={() => {
              void triggerHaptic("light");
              if (window.history.length > 1) router.back();
              else router.push("/");
            }}
            aria-label="رجوع"
          >
            <ChevronRight size={19} strokeWidth={2.2} />
            <span>رجوع</span>
          </button>
          <span className="ios-sign-topbar-title">{nativePageTitle}</span>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <Link
              href="/profile"
              className="celestial-profile-pill-btn is-compact"
              aria-label="ملفي الشخصي"
            >
              <User size={13} />
              <span>ملفي</span>
            </Link>
            <button
              type="button"
              className="ios-reader-icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث"
            >
              <Search size={15} />
            </button>
            <button
              type="button"
              className="ios-reader-icon-btn"
              onClick={() => {
                void triggerHaptic("light");
                const order: Theme[] = ["light", "dark", "obsidian"];
                setTheme(order[(order.indexOf(theme) + 1) % order.length]);
              }}
              aria-label="تبديل المظهر"
            >
              <Palette size={15} />
            </button>
          </div>
        </div>
      )}
      {/* Live Astronomical Ephemeris Telemetry Bar */}
      <div className="telemetry-bar">
        <div className="container telemetry-inner">
          <div className="telemetry-group">
            <span className="telemetry-item">
              <img src={assetPath("/images/lunar-macro-thumb.webp")} alt="طور القمر اليوم" width={22} height={22} className="telemetry-moon-thumb" />
              <span>
                القمر في <strong className="telemetry-gold">{liveTelemetry.lunar.moonSignNameAr}</strong> ({liveTelemetry.lunar.moonDegree}°)
              </span>
            </span>
            <span className="telemetry-divider" />
            <span className="telemetry-item">
              {liveTelemetry.lunar.phaseNameAr} · إضاءة <strong className="telemetry-gold">{liveTelemetry.lunar.illuminationPct}%</strong>
            </span>
            {liveTelemetry.mercuryTransit && (
              <>
                <span className="telemetry-divider" />
                <span className="telemetry-item">{liveTelemetry.mercuryTransit}</span>
              </>
            )}
            {liveTelemetry.venusTransit && (
              <>
                <span className="telemetry-divider" />
                <span className="telemetry-item">{liveTelemetry.venusTransit}</span>
              </>
            )}
          </div>

          <div className="telemetry-group">
            <span className="telemetry-item">{liveTelemetry.gregorianDate}</span>
            {liveTelemetry.hijriDate && (
              <>
                <span className="telemetry-divider" />
                <span className="telemetry-item">{liveTelemetry.hijriDate}</span>
              </>
            )}
            <span className="telemetry-divider" />
            <Link
              href={isAdmin ? "/admin" : "/articles"}
              className="telemetry-item"
              style={{ color: "var(--gold)" }}
            >
              <span>الموسوعة الحية: {totalPages.toLocaleString("ar-EG")} صفحة</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Harmonious Flagship Masthead */}
      <header className="masthead">
        <div className="container masthead-inner">
          {/* Brand Identity Lockup */}
          <Link href="/" className="brand-mark" id="falak-brand-link" aria-label="أبراج — abrag.net الرئيسية">
            <img
              src={assetPath(ARTICLE_IMAGE_LIBRARY.brandEmblemGlass)}
              alt="أيقونة أبراج الزجاجية 3D"
              className="brand-emblem-3d-img"
            />
            <img
              src={assetPath(ARTICLE_IMAGE_LIBRARY.brandWordmarkGlass)}
              alt="شعار أبراج 3D الزجاجي — abrag.net"
              className="brand-wordmark-3d-img"
            />
          </Link>

          {/* Clean, Airy Center Navigation (6 balanced links across all desktop sizes) */}
          <nav aria-label="التنقل الرئيسي" className="masthead-nav-center">
            <ul className="nav-links">
              {PRIMARY_NAV.map((item) => {
                const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link href={item.href} className={`nav-link${isActive ? " active" : ""}`}>
                      {item.label}
                      {item.highlight && <span className="nav-live-dot" aria-hidden="true" />}
                    </Link>
                  </li>
                );
              })}

              {/* Studios Dropdown keeps desktop header ultra-clean & symmetric */}
              <li ref={studiosWrapRef} style={{ position: "relative" }}>
                <button
                  type="button"
                  className={`nav-link nav-dropdown-trigger${isStudioRoute ? " active" : ""}`}
                  onClick={() => setStudiosMenuOpen((v) => !v)}
                  aria-expanded={studiosMenuOpen}
                >
                  <span>الاستوديوهات</span>
                  <ChevronDown size={14} style={{ transition: "transform 0.2s", transform: studiosMenuOpen ? "rotate(180deg)" : "none" }} />
                </button>

                {studiosMenuOpen && (
                  <div className="header-popover studios-popover" role="menu">
                    {STUDIOS_MENU.map((st) => {
                      const IconComp = st.icon;
                      return (
                        <Link
                          key={st.href}
                          href={st.href}
                          className="popover-menu-item"
                          role="menuitem"
                          onClick={() => setStudiosMenuOpen(false)}
                        >
                          <span className="popover-item-icon">
                            <IconComp size={15} />
                          </span>
                          <span>
                            <strong style={{ display: "block", fontSize: "0.84rem" }}>{st.label}</strong>
                            <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>{st.sub}</span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </li>
            </ul>
          </nav>

          {/* Harmonious Left-Side Actions (RTL) */}
          <div className="masthead-actions">
            {/* Compact Search */}
            <button
              type="button"
              id="global-search-btn"
              className="search-trigger"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث في الموسوعة"
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                <Search size={15} strokeWidth={1.7} />
                <span className="search-trigger-label">بحث...</span>
              </span>
              <span className="kbd-hint">Ctrl K</span>
            </button>

            {/* SINGLE Professional Theme Palette Icon Button + 3-Theme Popover */}
            <div ref={themeWrapRef} style={{ position: "relative" }}>
              <button
                type="button"
                id="theme-menu-btn"
                className={`icon-btn theme-palette-trigger${themeMenuOpen ? " active" : ""}`}
                onClick={() => {
                  setThemeMenuOpen((v) => !v);
                  setAccountMenuOpen(false);
                }}
                title={`نسق الموقع الحالي: ${activeThemeObj.nameAr} — اضغط لتغيير النسخة`}
                aria-label="اختيار نسق وألوان الموقع"
                aria-expanded={themeMenuOpen}
                aria-haspopup="menu"
              >
                <Palette size={16} strokeWidth={1.75} />
                <span
                  className="theme-active-dot"
                  style={{ background: activeThemeObj.swatchStyle, borderColor: activeThemeObj.ringColor }}
                  aria-hidden="true"
                />
              </button>

              {themeMenuOpen && (
                <div id="theme-popover-menu" className="header-popover theme-popover" role="menu">
                  <div className="popover-header-label">اختر نسخة وهوية الموقع</div>
                  {THEME_OPTIONS.map((opt) => {
                    const selected = theme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        id={`theme-opt-${opt.id}`}
                        role="menuitemradio"
                        aria-checked={selected}
                        className={`theme-popover-option${selected ? " active" : ""}`}
                        onClick={() => {
                          setTheme(opt.id);
                          setThemeMenuOpen(false);
                        }}
                      >
                        <span
                          className="theme-popover-swatch"
                          style={{ background: opt.swatchStyle, borderColor: opt.ringColor }}
                          aria-hidden="true"
                        />
                        <span style={{ flex: 1, textAlign: "start" }}>
                          <strong style={{ display: "block", fontSize: "0.84rem", color: "var(--ink-primary)" }}>
                            {opt.nameAr}
                          </strong>
                          <span style={{ fontSize: "0.71rem", color: "var(--ink-muted)" }}>{opt.descAr}</span>
                        </span>
                        {selected && <Check size={15} style={{ color: "var(--gold)", flexShrink: 0 }} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Official Store Download Buttons (web tablet/desktop visitors only — avoids mobile overflow) */}
            {!isNativeShell && (
              <>
                <a
                  href={APPLE_APP_STORE_MADAR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="header-app-store-madar-link"
                  className="btn-outline btn-sm hide-on-phone"
                  onClick={() => trackGaEvent("click_app_store_madar_download", { source: "header" })}
                  style={{
                    borderColor: "var(--gold)",
                    color: "var(--ink-primary)",
                    background: "var(--gold-soft)",
                    whiteSpace: "nowrap",
                    gap: "0.35rem",
                  }}
                  aria-label="تحميل تطبيق مدار للآيفون من App Store"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.16-.54 2.83-1.34z" />
                  </svg>
                  <span>مدار (آيفون)</span>
                </a>
                <a
                  href={GOOGLE_PLAY_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="header-google-play-link"
                  className="btn-outline btn-sm hide-on-phone"
                  onClick={() => trackGaEvent("click_google_play_download", { source: "header" })}
                  style={{
                    borderColor: "var(--gold)",
                    color: "var(--gold)",
                    whiteSpace: "nowrap",
                    gap: "0.35rem",
                  }}
                  aria-label="تحميل تطبيق أبراج من Google Play"
                >
                  <Smartphone size={14} strokeWidth={2} />
                  <span>أندرويد</span>
                </a>
              </>
            )}

            {/* EXCLUSIVE ADMIN DASHBOARD BUTTON — ONLY VISIBLE TO ahmed.elgarhy10@gmail.com */}
            {isAdmin && (
              <Link
                href="/admin"
                id="admin-console-link"
                className="btn-primary btn-sm admin-header-badge"
                title="لوحة التحكم الإدارية (حساب المالك)"
              >
                <ShieldCheck size={14} strokeWidth={2} />
                <span>لوحة الإدارة</span>
              </Link>
            )}

            {/* Google Sign-In / Authenticated Account Menu */}
            <div ref={accountWrapRef} style={{ position: "relative" }}>
              {user ? (
                <button
                  type="button"
                  id="auth-account-btn"
                  className={`account-chip-btn${isAdmin ? " is-admin" : ""}`}
                  onClick={() => {
                    setAccountMenuOpen((v) => !v);
                    setThemeMenuOpen(false);
                  }}
                  aria-expanded={accountMenuOpen}
                  aria-label="قائمة حسابي"
                >
                  <ResolvedImage
                    src={user.avatarUrl}
                    alt={user.displayName}
                    className="account-chip-avatar"
                  />
                  <span className="account-chip-name">{user.displayName.split(" ")[0]}</span>
                  {isAdmin && <VerifiedBadge size={15} />}
                </button>
              ) : (
                <Link
                  href="/login"
                  id="auth-account-btn"
                  className="auth-signin-pill"
                  aria-label="تسجيل الدخول"
                >
                  <LogIn size={15} strokeWidth={1.75} />
                  <span className="auth-signin-label">دخول</span>
                </Link>
              )}

              {accountMenuOpen && user && (
                <div className="header-popover account-popover" role="menu">
                  <div style={{ padding: "0.65rem 0.75rem", borderBottom: "1px solid var(--hairline)", marginBottom: "0.35rem" }}>
                    <strong style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.86rem", color: "var(--ink-primary)" }}>
                      <span>{user.displayName}</span>
                      {isAdmin && <VerifiedBadge size={15} />}
                    </strong>
                    <span style={{ display: "block", fontSize: "0.72rem", color: "var(--ink-muted)" }} dir="ltr">
                      {user.email}
                    </span>
                  </div>

                  <Link href="/profile" className="popover-menu-item" onClick={() => setAccountMenuOpen(false)}>
                    <span className="popover-item-icon"><User size={15} /></span>
                    <span>ملفي الشخصي (إنستغرام)</span>
                  </Link>

                  <Link href="/community" className="popover-menu-item" onClick={() => setAccountMenuOpen(false)}>
                    <span className="popover-item-icon"><Users size={15} /></span>
                    <span>مجتمع أبراج والأصدقاء</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="popover-menu-item"
                      style={{ color: "var(--gold)" }}
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      <span className="popover-item-icon" style={{ color: "var(--gold)", borderColor: "var(--gold)" }}>
                        <ShieldCheck size={15} />
                      </span>
                      <strong>لوحة التحكم الإدارية والريلز</strong>
                    </Link>
                  )}

                  <button
                    type="button"
                    className="popover-menu-item"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      void handleEnablePush();
                    }}
                  >
                    <span className="popover-item-icon"><Bell size={15} /></span>
                    <span>تنبيه 10 مساءً ({pinnedSignObj?.nameAr || "برجك"})</span>
                  </button>

                  <button
                    type="button"
                    className="popover-menu-item"
                    style={{ color: "var(--terracotta)" }}
                    onClick={() => {
                      setAccountMenuOpen(false);
                      void signOut();
                    }}
                  >
                    <span className="popover-item-icon"><LogOut size={15} /></span>
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile / Tablet Navigation Menu Drawer Button */}
            <button
              type="button"
              id="mobile-menu-btn"
              className="icon-btn mobile-menu-trigger"
              onClick={() => setMobileDrawerOpen((v) => !v)}
              aria-label="فتح قائمة الأقسام"
              aria-expanded={mobileDrawerOpen}
            >
              {mobileDrawerOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {/* Clean Responsive Mobile / Tablet Slide-Down Drawer */}
        {mobileDrawerOpen && (
          <div className="mobile-nav-drawer">
            <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0.5rem", paddingBlock: "0.9rem" }}>
              {PRIMARY_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="mobile-drawer-link"
                  onClick={() => setMobileDrawerOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              {STUDIOS_MENU.map((st) => (
                <Link
                  key={st.href}
                  href={st.href}
                  className="mobile-drawer-link"
                  onClick={() => setMobileDrawerOpen(false)}
                >
                  {st.label}
                </Link>
              ))}
              {!isNativeShell && (
                <>
                  <a
                    href={APPLE_APP_STORE_MADAR_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mobile-drawer-link"
                    style={{ borderColor: "var(--gold)", background: "var(--gold-soft)", color: "var(--ink-primary)", gridColumn: "1 / -1", justifyContent: "center", fontWeight: 700 }}
                    onClick={() => {
                      trackGaEvent("click_app_store_madar_download", { source: "mobile_drawer" });
                      setMobileDrawerOpen(false);
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.16-.54 2.83-1.34z" />
                    </svg>
                    <span>تحميل تطبيق مدار للآيفون (App Store)</span>
                  </a>
                  <a
                    href={GOOGLE_PLAY_APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mobile-drawer-link"
                    style={{ borderColor: "var(--gold)", color: "var(--gold)", gridColumn: "1 / -1", justifyContent: "center" }}
                    onClick={() => {
                      trackGaEvent("click_google_play_download", { source: "mobile_drawer" });
                      setMobileDrawerOpen(false);
                    }}
                  >
                    <Smartphone size={15} />
                    <span>تحميل تطبيق أبراج للأندرويد (Google Play)</span>
                  </a>
                </>
              )}
              {!user && (
                <Link
                  href="/login"
                  className="mobile-drawer-link"
                  style={{ borderColor: "var(--gold)", color: "var(--gold)", gridColumn: "1 / -1", justifyContent: "center" }}
                  onClick={() => setMobileDrawerOpen(false)}
                >
                  <LogIn size={15} />
                  <span>تسجيل الدخول أو إنشاء حساب</span>
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="mobile-drawer-link"
                  style={{ borderColor: "var(--gold)", color: "var(--gold)", gridColumn: "1 / -1", justifyContent: "center" }}
                  onClick={() => setMobileDrawerOpen(false)}
                >
                  <ShieldCheck size={15} />
                  <span>لوحة التحكم الإدارية والريلز</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Push Notification Confirmation Toast */}
      {pushToast && (
        <div
          style={{
            position: "fixed",
            bottom: "5.2rem",
            insetInlineEnd: "1.5rem",
            zIndex: 130,
            background: "var(--bg-elevated)",
            border: "1px solid var(--gold)",
            borderRadius: "14px",
            padding: "0.85rem 1.25rem",
            fontSize: "0.85rem",
            color: "var(--ink-primary)",
            boxShadow: "var(--shadow-elevated)",
            maxWidth: "360px",
          }}
        >
          <strong style={{ color: "var(--gold)", display: "block", marginBottom: "0.15rem" }}>
            تنبيهات {BRAND_NAME_AR} اليومية
          </strong>
          {pushToast}
        </div>
      )}

      {/* Global Smart Search Modal */}
      {searchOpen && (
        <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "1rem 1.25rem",
                borderBottom: "1px solid var(--hairline)",
              }}
            >
              <Search size={18} style={{ color: "var(--gold)" }} />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن برج (الأسد، العقرب...)، ماغي فرح، توافق، أو رمز..."
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  fontSize: "1rem",
                  color: "var(--ink-primary)",
                }}
              />
              <button type="button" className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="إغلاق">
                <X size={16} />
              </button>
            </div>

            <div style={{ maxHeight: "420px", overflowY: "auto", padding: "1rem 1.25rem" }}>
              {!query.trim() && (
                <div>
                  <p style={{ fontSize: "0.8rem", color: "var(--ink-muted)", marginBottom: "0.85rem" }}>
                    عمليات البحث الأكثر تداولاً على {BRAND_DOMAIN}:
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {["برج الأسد", "برج العقرب", "ماغي فرح", "كارمن شماس", "عبير فؤاد", "الميزان", "المفتاح", "البحر"].map(
                      (term) => (
                        <button key={term} type="button" className="filter-chip" onClick={() => setQuery(term)}>
                          {term}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {loading && (
                <p style={{ fontSize: "0.88rem", color: "var(--gold)", paddingBlock: "1rem" }}>
                  جارٍ البحث في موسوعة {BRAND_NAME_AR}...
                </p>
              )}

              {!loading && query.trim() && hits.length === 0 && (
                <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", paddingBlock: "1rem" }}>
                  لم نجد تطابقاً مباشراً لـ «{query}».
                </p>
              )}

              {!loading && hits.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {hits.map((hit, idx) => (
                    <Link
                      key={`${hit.href}-${idx}`}
                      href={hit.href}
                      onClick={() => setSearchOpen(false)}
                      style={{
                        padding: "0.8rem 1rem",
                        borderRadius: "12px",
                        border: "1px solid var(--hairline)",
                        background: "var(--bg-surface)",
                        display: "block",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                        <strong style={{ fontSize: "0.95rem", color: "var(--ink-primary)" }}>{hit.titleAr}</strong>
                        <span className="tag-pill tag-pill-gold">{hit.typeLabelAr}</span>
                      </div>
                      <p style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", marginTop: "0.25rem" }}>
                        {hit.excerptAr}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Native iOS Liquid Glass Mobile & Tablet Bottom Dock */}
      <nav className="mobile-tabbar" aria-label="شريط التطبيق السفلي">
        <div className="mobile-tabbar-inner">
          <Link
            href="/"
            onClick={() => void triggerHaptic("light")}
            className={`mobile-tab-item${pathname === "/" ? " active" : ""}`}
          >
            <Home size={19} strokeWidth={1.85} />
            <span>الرئيسية</span>
          </Link>
          <Link
            href="/daily-horoscopes"
            onClick={() => void triggerHaptic("light")}
            className={`mobile-tab-item${
              pathname.startsWith("/daily-horoscopes") || pathname.startsWith("/horoscope") ? " active" : ""
            }`}
          >
            <Sun size={19} strokeWidth={1.85} />
            <span>حظك اليوم</span>
          </Link>
          <Link
            href="/compatibility"
            onClick={() => void triggerHaptic("light")}
            className={`mobile-tab-item${pathname.startsWith("/compatibility") ? " active" : ""}`}
          >
            <HeartHandshake size={19} strokeWidth={1.85} />
            <span>التوافق</span>
          </Link>
          <Link
            href="/sleep"
            onClick={() => void triggerHaptic("light")}
            className={`mobile-tab-item${pathname.startsWith("/sleep") ? " active" : ""}`}
          >
            <Moon size={19} strokeWidth={1.85} />
            <span>النوم</span>
          </Link>
          <Link
            href="/more"
            onClick={() => void triggerHaptic("light")}
            className={`mobile-tab-item${
              pathname.startsWith("/more") ||
              pathname.startsWith("/birth-chart") ||
              pathname.startsWith("/wellness") ||
              pathname.startsWith("/dreams") ||
              pathname.startsWith("/coffee-reading") ||
              pathname.startsWith("/face-reading") ||
              pathname.startsWith("/palm-reading") ||
              pathname.startsWith("/astrologers") ||
              pathname.startsWith("/articles") ||
              pathname.startsWith("/tools") ||
              pathname.startsWith("/community") ||
              pathname.startsWith("/birthdays")
                ? " active"
                : ""
            }`}
          >
            <LayoutGrid size={19} strokeWidth={1.85} />
            <span>المزيد</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
