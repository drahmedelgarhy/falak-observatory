import Link from "next/link";
import { ArrowLeft, Bell, Smartphone, Sparkles } from "lucide-react";
import { getArabicDates, getLunarTelemetry, getPlanetaryPositions } from "@/lib/astronomy";
import { assetPath } from "@/lib/asset-path";
import { ensureDailyHoroscopesForDate, getPlatformStats } from "@/lib/db";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { COFFEE_SYMBOLS } from "@/data/coffee-symbols";
import { HeroObservatory } from "@/components/HeroObservatory";
import { DailyOracleCard } from "@/components/DailyOracleCard";
import { AdBannerSlot } from "@/components/AdBannerSlot";
import { DreamInterpreterWidget } from "@/components/DreamInterpreterWidget";
import { CoffeeStudioWidget } from "@/components/CoffeeStudioWidget";
import { SynastryLabWidget } from "@/components/SynastryLabWidget";

export default function HomePage() {
  const dates = getArabicDates();
  const lunar = getLunarTelemetry(dates.iso);
  const planets = getPlanetaryPositions(dates.iso);
  const dailyHoroscopes = ensureDailyHoroscopesForDate(dates.iso);
  const stats = getPlatformStats();

  const leadArticle = EDITORIAL_ARTICLES[0];
  const secondaryArticles = EDITORIAL_ARTICLES.slice(1, 3);
  const trendingArticles = EDITORIAL_ARTICLES.slice(0, 5);

  return (
    <>
      {/* 1. FLAGSHIP 3-COLUMN SWISS OBSERVATORY HERO */}
      <HeroObservatory
        dailyHoroscopes={dailyHoroscopes}
        planets={planets}
        lunar={lunar}
        gregorianDate={dates.gregorian}
        dateIso={dates.iso}
      />

      {/* 1.5 INTERACTIVE 3D DAILY ORACLE REVEAL CARD */}
      <DailyOracleCard dateIso={dates.iso} />

      <div className="container" style={{ paddingBlock: "1rem" }}>
        <AdBannerSlot variant="banner" slotId="abrag-home-mid" />
      </div>

      {/* 2. VOGUE ARABIA / BLOOMBERG ASYMMETRIC MAGAZINE FRONT PAGE */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                مجلة فَلَك التحريرية · GOOGLE DISCOVER EDITION
              </span>
              <h2 className="section-title">ملفات اليوم والأكثر قراءة في العالم العربي</h2>
              <p className="section-subtitle">
                تحليلات معمّقة في سيكولوجية الأبراج، حركة الكواكب، وفن قراءة الرموز بأسلوب صحفي فاخر خالٍ من الحشو.
              </p>
            </div>
            <Link href="/articles" className="btn-outline">
              <span>تصفح كل ملفات المجلة</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="magazine-grid">
            {/* Lead Cover Photographic Feature */}
            <Link
              href={`/articles/${leadArticle.slug}`}
              className="editorial-pane"
              style={{ padding: 0, display: "block" }}
            >
              <div className="photo-frame" style={{ height: "100%", minHeight: "420px", border: "none" }}>
                <img src={assetPath(leadArticle.image)} alt={leadArticle.titleAr} />
                <div className="photo-overlay-caption">
                  <span className="tag-pill tag-pill-gold" style={{ width: "fit-content", marginBottom: "0.75rem" }}>
                    {leadArticle.categoryLabelAr} · {leadArticle.readingMinutes} دقائق قراءة
                  </span>
                  <h3 className="font-serif" style={{ fontSize: "clamp(1.65rem, 2.6vw, 2.35rem)", lineHeight: 1.3 }}>
                    {leadArticle.titleAr}
                  </h3>
                  <p style={{ fontSize: "0.9rem", opacity: 0.85, marginTop: "0.6rem", maxWidth: "56ch" }}>
                    {leadArticle.subtitleAr}
                  </p>
                  <div style={{ fontSize: "0.78rem", color: "#E7CB8F", marginTop: "0.9rem" }}>
                    بقلم {leadArticle.authorAr} — {leadArticle.authorRoleAr}
                  </div>
                </div>
              </div>
            </Link>

            {/* Secondary Editorial Stack */}
            <div className="editorial-pane" style={{ justifyContent: "space-between", gap: "1.5rem" }}>
              {secondaryArticles.map((art) => (
                <Link
                  key={art.slug}
                  href={`/articles/${art.slug}`}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                    paddingBottom: "1.35rem",
                    borderBottom: "1px solid var(--hairline)",
                  }}
                >
                  <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                    <img src={assetPath(art.image)} alt={art.titleAr} />
                  </div>
                  <span className="eyebrow">{art.categoryLabelAr}</span>
                  <h3 className="font-serif" style={{ fontSize: "1.32rem", lineHeight: 1.38 }}>
                    {art.titleAr}
                  </h3>
                  <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{art.subtitleAr}</p>
                </Link>
              ))}
            </div>

            {/* Numbered Editorial Ranking Column (01–05) */}
            <div className="editorial-pane" style={{ background: "var(--bg-surface)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="eyebrow">الأكثر قراءة الآن</span>
                <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)", fontFamily: "ui-monospace, monospace" }}>
                  LIVE RANKING
                </span>
              </div>

              <div>
                {trendingArticles.map((art, idx) => (
                  <Link key={art.slug} href={`/articles/${art.slug}`} className="trending-rank-item">
                    <span className="trending-num">{String(idx + 1).padStart(2, "0")}</span>
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--gold)", display: "block" }}>
                        {art.categoryLabelAr}
                      </span>
                      <div className="trending-title">{art.titleAr}</div>
                      <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                        {art.readingMinutes} دقائق قراءة · {art.authorAr}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. GRAND ARABIC DREAM INTERPRETATION ENCYCLOPEDIA */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                موسوعة تفسير الأحلام الكبرى · ابن سيرين × النابلسي × علم النفس
              </span>
              <h2 className="section-title">ابحث في رموز الأحلام أو فسّر حلمك فوراً</h2>
              <p className="section-subtitle">
                بنية موسوعية قابلة للتوسع إلى 55,000+ مقالة تفسير أحلام مصنّفة أبجدياً وحسب حالة الرائي مع مفسر ذكي فوري.
              </p>
            </div>
            <Link href="/dreams" className="btn-outline">
              <span>دخول الموسوعة الكاملة</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div style={{ paddingBlock: "2rem" }}>
            <DreamInterpreterWidget compact />
          </div>
        </div>
      </section>

      {/* 4. AI VISION COFFEE CUP READING STUDIO */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                استوديو قراءة الفنجان الذكي · تراث × ذكاء اصطناعي
              </span>
              <h2 className="section-title">اقرأ رموز فنجان قهوتك عبر الكاميرا أو خريطة المناطق الثلاث</h2>
            </div>
            <Link href="/coffee-reading" className="btn-outline">
              <span>موسوعة رموز الفنجان ({COFFEE_SYMBOLS.length} رمزاً)</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <CoffeeStudioWidget />
        </div>
      </section>

      {/* 5. DUAL-ORBIT SYNASTRY COMPATIBILITY LAB */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                مختبر التوافق الفلكي · 144 صفحة SEO متخصصة
              </span>
              <h2 className="section-title">توافق الأبراج في الحب، الزواج، الشراكة والعمل</h2>
            </div>
            <Link href="/compatibility" className="btn-outline">
              <span>تصفح مصفوفة الـ 144 ثنائياً</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <SynastryLabWidget initialA="leo" initialB="libra" />
        </div>
      </section>

      {/* 6. NATIVE MOBILE ECOSYSTEM & 100K PLATFORM INFRASTRUCTURE SHOWCASE */}
      <section className="arch-section">
        <div className="container">
          <div className="editorial-split-2">
            <div className="editorial-pane">
              <span className="eyebrow">
                <Smartphone size={14} />
                منصة موحّدة للويب وتطبيقات الجوال الأصلية
              </span>
              <h2 className="font-serif" style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", lineHeight: 1.25 }}>
                تجربة تطبيق أصلية لـ App Store و Google Play و Huawei AppGallery
              </h2>
              <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
                بُنيت «فَلَك» على نواة مشتركة مع Capacitor و HMS Core لتقديم إشعارات صباحية مخصصة لبرجك، كاميرا ذكية لقراءة الفنجان، قراءة بدون إنترنت (Offline Mode)، وبطاقات ستوري عالية الدقة — مطابقة لمعايير القبول الصارمة في متاجر Apple و Google و Huawei.
              </p>

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.4rem" }}>
                <Link href="/tools" className="store-badge">
                  <Sparkles size={16} style={{ color: "var(--gold)" }} />
                  <div>
                    <div style={{ fontSize: "0.68rem", color: "var(--ink-muted)" }}>Apple App Store</div>
                    <strong>نسخة iOS الأصلية</strong>
                  </div>
                </Link>
                <Link href="/tools" className="store-badge">
                  <Bell size={16} style={{ color: "var(--gold)" }} />
                  <div>
                    <div style={{ fontSize: "0.68rem", color: "var(--ink-muted)" }}>Google Play</div>
                    <strong>نسخة Android (FCM)</strong>
                  </div>
                </Link>
                <Link href="/tools" className="store-badge">
                  <Smartphone size={16} style={{ color: "var(--gold)" }} />
                  <div>
                    <div style={{ fontSize: "0.68rem", color: "var(--ink-muted)" }}>Huawei AppGallery</div>
                    <strong>دعم HMS Core و Push Kit</strong>
                  </div>
                </Link>
              </div>
            </div>

            <div className="editorial-pane" style={{ background: "var(--bg-surface)", justifyContent: "space-between" }}>
              <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                <img src={assetPath("/images/hero-astrolabe.jpg")} alt="الأسطرلاب الفلكي التراثي لمنصة فَلَك" />
                <div className="photo-overlay-caption">
                  <span className="eyebrow" style={{ color: "#E7CB8F" }}>
                    بنية قابلة للتوسع إلى 100,000+ مقالة SEO
                  </span>
                  <div className="font-serif" style={{ fontSize: "1.45rem", marginTop: "0.25rem" }}>
                    {stats.totalIndexablePages.toLocaleString("ar-EG")} صفحة مفهرسة حية الآن + مصنع محتوى مؤتمت
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <Link href="/tools" className="btn-primary">
                  <span>الخريطة الفلكية ومولّد البطاقات</span>
                  <ArrowLeft size={15} />
                </Link>
                <Link href="/admin" className="btn-outline">
                  <span>فتح مصنع الـ 100,000 مقالة</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
