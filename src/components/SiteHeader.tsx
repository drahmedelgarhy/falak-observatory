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
  Moon,
  Search,
  Smile,
  Sparkles,
  Sun,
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
  { href: "/compatibility", label: "التوافق" },
  { href: "/astrologers", label: "علماء الأبراج" },
  { href: "/coffee-reading", label: "الفنجان" },
  { href: "/face-reading", label: "ملامح الوجه" },
  { href: "/palm-reading", label: "كف اليد" },
  { href: "/articles", label: "مكتبة المقالات" },
];

function runLocalSearch(q: string): SearchHit[] {
  const normQ = normalizeArabic(q);
  if (!normQ) return [];
  const results: SearchHit[] = [];

  for (const s of ZODIAC_SIGNS) {
    if (normalizeArabic(`${s.fullNameAr} ${s.nameAr} ${s.element} صفات عيوب مميزات اسرار`).includes(normQ)) {
      results.push({
        type: "zodiac",
        typeLabelAr: "حظك اليوم ومقالة كاملة",
        titleAr: `${s.fullNameAr} — حظك اليوم وصفاته وعيوبه وأسراره`,
        excerptAr: s.overviewAr,
        href: `/horoscope/${s.slug}`,
      });
    }
  }
  for (const ex of FAMOUS_ASTROLOGERS) {
    if (normalizeArabic(`${ex.nameAr} ${ex.nameEn} ${ex.specialtyAr} علماء الابراج`).includes(normQ)) {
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
        typeLabelAr: "موسوعة الرموز والأحلام",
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
        typeLabelAr: "قراءة الفنجان الترفيهية",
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
    const res = await subscribeDailyHoroscopePush(pinnedSign, 22);
    setPushToast(res.messageAr);
    setTimeout(() => setPushToast(null), 4000);
  };

  return (
    <>
      {/* Top Royal Blue Status & Daily 10 PM Publishing Ribbon */}
      <div className="telemetry-bar">
        <div className="container telemetry-inner">
          <div className="telemetry-group">
            <span className="telemetry-item">
              <Sparkles size={13} style={{ color: "var(--gold)" }} />
              <span>
                <strong className="telemetry-gold">{BRAND_DOMAIN}</strong> · نصائح ترفيهية وعملية بدون أي تنبؤ مستقبلي
              </span>
            </span>
            <span className="telemetry-divider" />
            <span className="telemetry-item">
              نشر تلقائي يومي الساعة <strong className="telemetry-gold">10:00 مساءً</strong> لأبراج اليوم التالي
            </span>
            <span className="telemetry-divider" />
            <span className="telemetry-item">
              القمر: <strong className="telemetry-gold">{lunar.phaseNameAr}</strong>
            </span>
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
            <Link href="/admin" className="telemetry-item" style={{ color: "var(--gold)", fontWeight: 700 }}>
              <span>منشئ المقالات المجاني ({totalPages.toLocaleString("ar-EG")} صفحة)</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sapphire Masthead with Custom Iconic Abrag.net Logo */}
      <header className="masthead">
        <div className="container masthead-inner">
          <Link href="/" className="brand-mark" id="falak-brand-link">
            <img
              src={assetPath(ARTICLE_IMAGE_LIBRARY.brandLogo)}
              alt="شعار أبراج نت — abrag.net"
              className="brand-logo-img"
            />
            <div>
              <span className="brand-wordmark">{BRAND_NAME_AR}</span>
              <span className="brand-tagline">{BRAND_DOMAIN} · حظك اليوم والترفيه الذكي</span>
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
              aria-label="بحث في أبراج نت"
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <Search size={15} strokeWidth={1.8} />
                <span className="search-trigger-label">ابحث عن برجك أو خبير أبراج...</span>
              </span>
              <span className="kbd-hint">Ctrl K</span>
            </button>

            <Link
              href="/profile"
              id="profile-nav-btn"
              className="icon-btn"
              title="ملفي الشخصي"
              aria-label="ملفي الشخصي"
            >
              <User size={16} strokeWidth={1.8} />
            </Link>

            <Link
              href="/vip"
              id="vip-nav-btn"
              className="icon-btn"
              title="أبراج VIP بلس"
              aria-label="أبراج VIP"
              style={{ color: "var(--gold)" }}
            >
              <Crown size={16} strokeWidth={1.8} />
            </Link>

            <button
              type="button"
              id="push-notify-btn"
              className="icon-btn"
              onClick={handleEnablePush}
              title={`تفعيل تنبيه مقالة الغد الساعة 10 مساءً لـ ${pinnedSignObj?.fullNameAr || "برجك"}`}
              aria-label="تفعيل تنبيهات حظك اليوم"
            >
              <Bell size={16} strokeWidth={1.8} />
            </button>

            <button
              type="button"
              id="theme-toggle-btn"
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === "dark" ? "الوضع النهاري الأزرق الفاتح" : "الوضع الليلي الأزرق الملكي"}
              aria-label="تبديل المظهر"
            >
              {theme === "dark" ? <Sun size={16} strokeWidth={1.8} /> : <Moon size={16} strokeWidth={1.8} />}
            </button>

            <Link
              href="/admin"
              className="btn-primary btn-sm"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
              id="admin-console-link"
            >
              <Sparkles size={14} strokeWidth={1.8} />
              <span>منشئ المقالات</span>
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
            borderRadius: "20px",
            padding: "0.95rem 1.25rem",
            fontSize: "0.86rem",
            color: "var(--ink-primary)",
            boxShadow: "var(--shadow-blue)",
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
                padding: "1.1rem 1.35rem",
                borderBottom: "1px solid var(--hairline)",
              }}
            >
              <Search size={18} style={{ color: "var(--gold)" }} />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن برج (الأسد، العقرب...)، ماغي فرح، توافق، أو رمز فنجان..."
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

            <div style={{ maxHeight: "420px", overflowY: "auto", padding: "1.1rem 1.35rem" }}>
              {!query.trim() && (
                <div>
                  <p style={{ fontSize: "0.82rem", color: "var(--ink-muted)", marginBottom: "0.85rem" }}>
                    الأكثر بحثاً اليوم على {BRAND_DOMAIN}:
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {["برج الأسد", "برج العقرب", "ماغي فرح", "كارمن شماس", "عبير فؤاد", "برج الميزان", "المفتاح", "البحر"].map(
                      (term) => (
                        <button
                          key={term}
                          type="button"
                          className="filter-chip"
                          onClick={() => setQuery(term)}
                        >
                          {term}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {loading && (
                <p style={{ fontSize: "0.88rem", color: "var(--gold)", paddingBlock: "1rem" }}>
                  جارٍ البحث في مكتبة {BRAND_NAME_AR}...
                </p>
              )}

              {!loading && query.trim() && hits.length === 0 && (
                <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", paddingBlock: "1rem" }}>
                  لم نجد تطابقاً مباشراً لـ «{query}». جرّب تصفح{" "}
                  <Link href="/articles" onClick={() => setSearchOpen(false)} style={{ color: "var(--gold)", textDecoration: "underline" }}>
                    مكتبة المقالات
                  </Link>{" "}
                  أو استوديوهات الترفيه.
                </p>
              )}

              {!loading && hits.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                  {hits.map((hit, idx) => (
                    <Link
                      key={`${hit.href}-${idx}`}
                      href={hit.href}
                      onClick={() => setSearchOpen(false)}
                      style={{
                        padding: "0.85rem 1rem",
                        borderRadius: "16px",
                        border: "1px solid var(--hairline)",
                        background: "var(--bg-surface)",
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

      {/* Native Mobile Bottom Navigation Bar */}
      <nav className="mobile-tabbar" aria-label="شريط التطبيق السفلي">
        <div className="mobile-tabbar-inner">
          <Link href="/" className={`mobile-tab-item${pathname === "/" ? " active" : ""}`}>
            <Home size={19} strokeWidth={1.7} />
            <span>الأبراج</span>
          </Link>
          <Link href="/face-reading" className={`mobile-tab-item${pathname.startsWith("/face-reading") ? " active" : ""}`}>
            <Smile size={19} strokeWidth={1.7} />
            <span>الوجه</span>
          </Link>
          <Link href="/palm-reading" className={`mobile-tab-item${pathname.startsWith("/palm-reading") ? " active" : ""}`}>
            <Hand size={19} strokeWidth={1.7} />
            <span>الكف</span>
          </Link>
          <Link href="/compatibility" className={`mobile-tab-item${pathname.startsWith("/compatibility") ? " active" : ""}`}>
            <HeartHandshake size={19} strokeWidth={1.7} />
            <span>التوافق</span>
          </Link>
          <Link href="/profile" className={`mobile-tab-item${pathname.startsWith("/profile") ? " active" : ""}`}>
            <User size={19} strokeWidth={1.7} />
            <span>ملفي</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
