"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  Coffee,
  Crown,
  HeartHandshake,
  Home,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { LunarTelemetry, normalizeArabic } from "@/lib/astronomy";
import { assetPath } from "@/lib/asset-path";
import { useFalakTheme } from "./ThemeProvider";
import { subscribeDailyHoroscopePush } from "@/lib/native-bridge";
import { ZODIAC_SIGNS, getSignBySlug } from "@/data/zodiac";
import { DREAM_ENTRIES } from "@/data/dreams";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { EDITORIAL_ARTICLES } from "@/data/articles";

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
  { href: "/dreams", label: "تفسير الأحلام" },
  { href: "/coffee-reading", label: "قراءة الفنجان" },
  { href: "/compatibility", label: "توافق الأبراج" },
  { href: "/tools", label: "الخريطة الفلكية" },
  { href: "/articles", label: "المجلة" },
];

function runLocalSearch(q: string): SearchHit[] {
  const normQ = normalizeArabic(q);
  if (!normQ) return [];
  const results: SearchHit[] = [];

  for (const s of ZODIAC_SIGNS) {
    if (normalizeArabic(`${s.fullNameAr} ${s.nameAr} ${s.element} ${s.rulingPlanetAr}`).includes(normQ)) {
      results.push({
        type: "zodiac",
        typeLabelAr: "بوابة برج",
        titleAr: `${s.fullNameAr} — حظك اليوم وصفاته الكاملة`,
        excerptAr: s.overviewAr,
        href: `/horoscope/${s.slug}`,
      });
    }
  }
  for (const d of DREAM_ENTRIES) {
    if (normalizeArabic(`${d.titleAr} ${d.symbolAr} ${d.keywords.join(" ")}`).includes(normQ)) {
      results.push({
        type: "dream",
        typeLabelAr: "تفسير الأحلام",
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
        titleAr: `تفسير رمز ${c.nameAr} في قراءة الفنجان`,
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
  const { theme, toggleTheme, pinnedSign } = useFalakTheme();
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
    const res = await subscribeDailyHoroscopePush(pinnedSign, 8);
    setPushToast(res.messageAr);
    setTimeout(() => setPushToast(null), 4000);
  };

  return (
    <>
      {/* Live Astronomical Ephemeris Bar */}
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

      {/* Main Architectural Masthead */}
      <header className="masthead">
        <div className="container masthead-inner">
          <Link href="/" className="brand-mark" id="falak-brand-link">
            <svg viewBox="0 0 44 44" fill="none" className="brand-emblem" aria-hidden="true">
              <circle cx="22" cy="22" r="19" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="22" cy="22" r="14" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 2.5" />
              <circle cx="22" cy="22" r="4" stroke="currentColor" strokeWidth="1.2" />
              <path d="M22 3V11M22 33V41M3 22H11M33 22H41" stroke="currentColor" strokeWidth="1" />
              <path d="M22 10L25 22L22 34L19 22L22 10Z" stroke="currentColor" strokeWidth="1" />
            </svg>
            <div>
              <span className="brand-wordmark">أبراج</span>
              <span className="brand-tagline">Abrag · المرصد العربي للأبراج والأحلام</span>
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
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <Search size={15} strokeWidth={1.6} />
                <span className="search-trigger-label">ابحث في الأبراج والأحلام...</span>
              </span>
              <span className="kbd-hint">Ctrl K</span>
            </button>

            <Link
              href="/profile"
              id="profile-nav-btn"
              className="icon-btn"
              title="ملفي الشخصي ودفتر الأحلام"
              aria-label="ملفي الشخصي"
            >
              <User size={16} strokeWidth={1.5} />
            </Link>

            <Link
              href="/vip"
              id="vip-nav-btn"
              className="icon-btn"
              title="أبراج VIP بلس (بدون إعلانات)"
              aria-label="أبراج VIP"
              style={{ color: "var(--gold)" }}
            >
              <Crown size={16} strokeWidth={1.5} />
            </Link>

            <button
              type="button"
              id="push-notify-btn"
              className="icon-btn"
              onClick={handleEnablePush}
              title={`تفعيل إشعار حظك اليوم لـ ${pinnedSignObj?.fullNameAr || "برجك"}`}
              aria-label="تفعيل تنبيهات حظك اليوم"
            >
              <Bell size={16} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              id="theme-toggle-btn"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === "dark" ? "التبديل إلى الوضع النهاري الفاخر" : "التبديل إلى وضع المرصد الليلي"}
              aria-label="تبديل المظهر"
            >
              {theme === "dark" ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
            </button>

            <Link
              href="/admin"
              className="btn-outline btn-sm"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
              id="admin-console-link"
            >
              <Sparkles size={14} strokeWidth={1.5} />
              <span>مصنع المحتوى</span>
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
            padding: "0.85rem 1.25rem",
            fontSize: "0.85rem",
            color: "var(--ink-primary)",
            boxShadow: "var(--shadow-elevated)",
            maxWidth: "360px",
          }}
        >
          <strong style={{ color: "var(--gold)", display: "block", marginBottom: "0.15rem" }}>
            تنبيهات أبراج الذكية (Local + FCM + HMS)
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
                placeholder="ابحث عن حلم (مثل: الثعبان، الذهب، البحر)، برج، أو رمز فنجان..."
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
                    عمليات البحث الأكثر تداولاً اليوم:
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {["الثعبان", "الذهب", "البحر", "برج الأسد", "الزواج", "المفتاح", "المطر", "القهوة"].map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="filter-chip"
                        onClick={() => setQuery(term)}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <p style={{ fontSize: "0.88rem", color: "var(--gold)", paddingBlock: "1rem" }}>
                  جارٍ البحث في الموسوعة...
                </p>
              )}

              {!loading && query.trim() && hits.length === 0 && (
                <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", paddingBlock: "1rem" }}>
                  لم نجد تطابقاً مباشراً لـ «{query}». جرّب استخدام{" "}
                  <Link href="/dreams" onClick={() => setSearchOpen(false)} style={{ color: "var(--gold)", textDecoration: "underline" }}>
                    مفسر الأحلام الذكي
                  </Link>{" "}
                  لتحليل نص حلمك بالكامل.
                </p>
              )}

              {!loading && hits.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {hits.map((hit, idx) => (
                    <Link
                      key={`${hit.href}-${idx}`}
                      href={hit.href}
                      onClick={() => setSearchOpen(false)}
                      style={{
                        paddingBlock: "0.85rem",
                        borderBottom: "1px solid var(--hairline)",
                        display: "block",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                        <strong style={{ fontSize: "0.95rem", color: "var(--ink-primary)" }}>{hit.titleAr}</strong>
                        <span className="tag-pill tag-pill-gold">{hit.typeLabelAr}</span>
                      </div>
                      <p
                        style={{
                          fontSize: "0.82rem",
                          color: "var(--ink-secondary)",
                          marginTop: "0.25rem",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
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

      {/* Native Mobile Bottom Navigation Bar (iOS / Android / AppGallery Experience) */}
      <nav className="mobile-tabbar" aria-label="شريط التطبيق السفلي">
        <div className="mobile-tabbar-inner">
          <Link href="/" className={`mobile-tab-item${pathname === "/" ? " active" : ""}`}>
            <Home size={19} strokeWidth={1.5} />
            <span>الرئيسية</span>
          </Link>
          <Link href="/dreams" className={`mobile-tab-item${pathname.startsWith("/dreams") ? " active" : ""}`}>
            <BookOpen size={19} strokeWidth={1.5} />
            <span>الأحلام</span>
          </Link>
          <Link href="/coffee-reading" className={`mobile-tab-item${pathname.startsWith("/coffee-reading") ? " active" : ""}`}>
            <Coffee size={19} strokeWidth={1.5} />
            <span>الفنجان</span>
          </Link>
          <Link href="/compatibility" className={`mobile-tab-item${pathname.startsWith("/compatibility") ? " active" : ""}`}>
            <HeartHandshake size={19} strokeWidth={1.5} />
            <span>التوافق</span>
          </Link>
          <Link href="/profile" className={`mobile-tab-item${pathname.startsWith("/profile") ? " active" : ""}`}>
            <User size={19} strokeWidth={1.5} />
            <span>ملفي</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
