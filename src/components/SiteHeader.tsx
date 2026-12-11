"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Crown,
  Hand,
  HeartHandshake,
  Home,
  Search,
  Smile,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { LunarTelemetry, normalizeArabic } from "@/lib/astronomy";
import { assetPath } from "@/lib/asset-path";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR } from "@/lib/abrag-config";
import { useFalakTheme } from "./ThemeProvider";
import { subscribeDailyHoroscopePush } from "@/lib/native-bridge";
import { ZODIAC_SIGNS, getSignBySlug } from "@/data/zodiac";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";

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

const NAV_ITEMS = [
  { href: "/", label: "حظك اليوم" },
  { href: "/compatibility", label: "توافق الأبراج" },
  { href: "/astrologers", label: "علماء الأبراج" },
  { href: "/coffee-reading", label: "قراءة الفنجان" },
  { href: "/face-reading", label: "ملامح الوجه" },
  { href: "/palm-reading", label: "كف اليد" },
  { href: "/articles", label: "المجلة" },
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
  const { theme, setTheme, pinnedSign } = useFalakTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [pushToast, setPushToast] = useState<string | null>(null);

  const pinnedSignObj = getSignBySlug(pinnedSign);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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

  return (
    <>
      {/* Live Astronomical Ephemeris Telemetry Bar (Restored Authentic v1 Style) */}
      <div className="telemetry-bar">
        <div className="container telemetry-inner">
          <div className="telemetry-group">
            <span className="telemetry-item">
              <img src={assetPath("/images/lunar-macro.jpg")} alt="طور القمر اليوم" className="telemetry-moon-thumb" />
              <span>
                القمر في <strong className="telemetry-gold">{lunar.moonSignNameAr}</strong> ({lunar.moonDegree}°)
              </span>
            </span>
            <span className="telemetry-divider" />
            <span className="telemetry-item">
              {lunar.phaseNameAr} · إضاءة <strong className="telemetry-gold">{lunar.illuminationPct}%</strong>
            </span>
            {mercuryTransit && (
              <>
                <span className="telemetry-divider" />
                <span className="telemetry-item">{mercuryTransit}</span>
              </>
            )}
            {venusTransit && (
              <>
                <span className="telemetry-divider" />
                <span className="telemetry-item">{venusTransit}</span>
              </>
            )}
          </div>

          <div className="telemetry-group">
            <span className="telemetry-item">{gregorianDate}</span>
            {hijriDate && (
              <>
                <span className="telemetry-divider" />
                <span className="telemetry-item">{hijriDate}</span>
              </>
            )}
            <span className="telemetry-divider" />
            <Link href="/admin" className="telemetry-item" style={{ color: "var(--gold)" }}>
              <span>الموسوعة الحية: {totalPages.toLocaleString("ar-EG")} صفحة</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Royal Sapphire Masthead */}
      <header className="masthead">
        <div className="container masthead-inner">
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
            <div className="brand-tagline-col">
              <span className="brand-tagline">{BRAND_DOMAIN}</span>
              <span className="brand-tagline-sub">المرصد العربي للأبراج</span>
            </div>
          </Link>

          <nav aria-label="التنقل الرئيسي">
            <ul className="nav-links">
              {NAV_ITEMS.map((item) => {
                const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link href={item.href} className={`nav-link${isActive ? " active" : ""}`}>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="masthead-actions">
            <button
              type="button"
              id="global-search-btn"
              className="search-trigger"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث في الموسوعة"
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                <Search size={15} strokeWidth={1.6} />
                <span className="search-trigger-label">ابحث في الأبراج...</span>
              </span>
              <span className="kbd-hint">Ctrl K</span>
            </button>

            <div
              id="theme-toggle-btn"
              className="theme-switcher-pill"
              role="radiogroup"
              aria-label="اختيار نسق الموقع"
            >
              <button
                type="button"
                id="theme-btn-dark"
                role="radio"
                aria-checked={theme === "dark"}
                className={`theme-swatch-btn${theme === "dark" ? " active" : ""}`}
                onClick={() => setTheme("dark")}
                title="النسخة الملكية (الأزرق الملكي والذهب)"
                aria-label="نسخة الأزرق الملكي"
              >
                <span className="theme-orb theme-orb-royal" aria-hidden="true" />
                <span className="theme-swatch-label">ملكي</span>
              </button>
              <button
                type="button"
                id="theme-btn-obsidian"
                role="radio"
                aria-checked={theme === "obsidian"}
                className={`theme-swatch-btn${theme === "obsidian" ? " active" : ""}`}
                onClick={() => setTheme("obsidian")}
                title="نسخة الأوبسيديان الكلاسيكي والذهب المنحوت 3D"
                aria-label="نسخة الأوبسيديان والذهب"
              >
                <span className="theme-orb theme-orb-obsidian" aria-hidden="true" />
                <span className="theme-swatch-label">أوبسيديان</span>
              </button>
              <button
                type="button"
                id="theme-btn-light"
                role="radio"
                aria-checked={theme === "light"}
                className={`theme-swatch-btn${theme === "light" ? " active" : ""}`}
                onClick={() => setTheme("light")}
                title="النسخة النهارية (اللؤلؤي والأزرق الملكي)"
                aria-label="النسخة النهارية"
              >
                <span className="theme-orb theme-orb-daylight" aria-hidden="true" />
                <span className="theme-swatch-label">نهاري</span>
              </button>
            </div>

            <Link href="/profile" id="profile-nav-btn" className="icon-btn" title="ملفي الشخصي" aria-label="ملفي الشخصي">
              <User size={16} strokeWidth={1.6} />
            </Link>

            <Link
              href="/vip"
              id="vip-nav-btn"
              className="icon-btn"
              title="أبراج VIP بلس"
              aria-label="أبراج VIP"
              style={{ color: "#e8cb92" }}
            >
              <Crown size={16} strokeWidth={1.6} />
            </Link>

            <button
              type="button"
              id="push-notify-btn"
              className="icon-btn"
              onClick={handleEnablePush}
              title={`تنبيه الساعة 10 مساءً لـ ${pinnedSignObj?.fullNameAr || "برجك"}`}
              aria-label="تفعيل تنبيهات حظك اليوم"
            >
              <Bell size={16} strokeWidth={1.6} />
            </button>

            <Link
              href="/admin"
              className="btn-outline btn-sm"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
              id="admin-console-link"
            >
              <Sparkles size={14} strokeWidth={1.6} />
              <span>مصنع المقالات</span>
            </Link>
          </div>
        </div>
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

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-tabbar" aria-label="شريط التطبيق السفلي">
        <div className="mobile-tabbar-inner">
          <Link href="/" className={`mobile-tab-item${pathname === "/" ? " active" : ""}`}>
            <Home size={19} strokeWidth={1.6} />
            <span>الرئيسية</span>
          </Link>
          <Link href="/face-reading" className={`mobile-tab-item${pathname.startsWith("/face-reading") ? " active" : ""}`}>
            <Smile size={19} strokeWidth={1.6} />
            <span>الوجه</span>
          </Link>
          <Link href="/palm-reading" className={`mobile-tab-item${pathname.startsWith("/palm-reading") ? " active" : ""}`}>
            <Hand size={19} strokeWidth={1.6} />
            <span>الكف</span>
          </Link>
          <Link href="/compatibility" className={`mobile-tab-item${pathname.startsWith("/compatibility") ? " active" : ""}`}>
            <HeartHandshake size={19} strokeWidth={1.6} />
            <span>التوافق</span>
          </Link>
          <Link href="/profile" className={`mobile-tab-item${pathname.startsWith("/profile") ? " active" : ""}`}>
            <User size={19} strokeWidth={1.6} />
            <span>ملفي</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
