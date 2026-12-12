import Link from "next/link";
import { ArrowLeft, Award, Coffee, Hand, Smile, Smartphone, Sparkles } from "lucide-react";
import { getArabicDates, getLunarTelemetry, getPlanetaryPositions } from "@/lib/astronomy";
import { assetPath } from "@/lib/asset-path";
import { ensureDailyHoroscopesForDate, getPlatformStats } from "@/lib/db";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import {
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  SITE_URL,
  getPublishingWindow,
} from "@/lib/abrag-config";
import { buildDailyRoundupArticle, buildFullDailyZodiacArticle } from "@/lib/free-article-engine";
import { HeroObservatory } from "@/components/HeroObservatory";
import { MobileAppHome } from "@/components/MobileAppHome";
import { ZodiacCardsGrid } from "@/components/ZodiacCardsGrid";
import { DailyOracleCard } from "@/components/DailyOracleCard";
import { AdBannerSlot } from "@/components/AdBannerSlot";
import { DreamInterpreterWidget } from "@/components/DreamInterpreterWidget";
import { SynastryLabWidget } from "@/components/SynastryLabWidget";
import { JsonLd } from "@/components/JsonLd";

export default function HomePage() {
  const dates = getArabicDates();
  const pub = getPublishingWindow();
  const lunar = getLunarTelemetry(pub.todayIso);
  const planets = getPlanetaryPositions(pub.todayIso);
  const todayHoroscopes = ensureDailyHoroscopesForDate(pub.todayIso);
  const tomorrowHoroscopes = ensureDailyHoroscopesForDate(pub.tomorrowIso);
  const stats = getPlatformStats();

  const wordCountMap: Record<string, number> = {};
  for (const s of ZODIAC_SIGNS) {
    wordCountMap[s.slug] = buildFullDailyZodiacArticle(s.slug, pub.activeHeadlineDateIso).wordCount;
  }

  const tomorrowRoundup = buildDailyRoundupArticle(pub.tomorrowIso);
  const leadArticle = EDITORIAL_ARTICLES[0];
  const secondaryArticles = EDITORIAL_ARTICLES.slice(1, 3);
  const trendingArticles = EDITORIAL_ARTICLES.slice(0, 5);

  const zodiacSitelinksList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `الأبراج اليومية الاثنا عشر — ${BRAND_NAME_AR}`,
    url: `${SITE_URL}/`,
    itemListElement: ZODIAC_SIGNS.map((sign, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${sign.fullNameAr} — حظك اليوم وصفاته`,
      url: `${SITE_URL}/horoscope/${sign.slug}/`,
    })),
  };

  return (
    <>
      <JsonLd data={zodiacSitelinksList} />

      {/* MOBILE & TABLET NATIVE APP HOME (<= 1024px ONLY — ZERO DESKTOP IMPACT) */}
      <div className="mobile-tablet-home-only">
        <MobileAppHome
          dailyHoroscopes={todayHoroscopes}
          lunar={lunar}
          gregorianDate={dates.gregorian}
          featuredArticles={EDITORIAL_ARTICLES.slice(0, 4)}
        />
      </div>

      {/* DESKTOP FLAGSHIP OBSERVATORY & MAGAZINE HOME (>= 1025px UNTOUCHED) */}
      <div className="desktop-home-only">
      {/* 1. FLAGSHIP 3-COLUMN SWISS OBSERVATORY HERO (EXACT AUTHENTIC v1 PRESTIGE AT TOP!) */}
      <HeroObservatory
        dailyHoroscopes={todayHoroscopes}
        planets={planets}
        lunar={lunar}
        gregorianDate={dates.gregorian}
        dateIso={pub.todayIso}
      />

      {/* 2. 12 SCULPTED 3D MEDALLION ZODIAC CARDS (CLICK FOR FULL >=945-WORD DAILY ARTICLE) */}
      <ZodiacCardsGrid
        todayDateArabic={pub.todayArabic}
        tomorrowDateArabic={pub.tomorrowArabic}
        todayHoroscopes={todayHoroscopes}
        tomorrowHoroscopes={tomorrowHoroscopes}
        isTomorrowPublished={pub.isTomorrowPublished}
        nextPublishLabelAr={pub.nextPublishLabelAr}
        wordCountMap={wordCountMap}
      />

      {/* 3. VOGUE ARABIA / BLOOMBERG ASYMMETRIC MAGAZINE FRONT PAGE */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                مجلة {BRAND_NAME_AR} التحريرية · {BRAND_DOMAIN}
              </span>
              <h2 className="section-title">ملفات اليوم والأكثر قراءة في العالم العربي</h2>
              <p className="section-subtitle">
                تحليلات معمّقة في صفات وعيوب وأسرار الأبراج والنصائح اليومية العملية، تُحدّث تلقائياً الساعة 10 مساءً لليوم التالي بدون تنبؤات مستقبلية.
              </p>
            </div>
            <Link href="/articles" className="btn-outline">
              <span>تصفح كل ملفات المجلة</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="magazine-grid">
            <Link href="/daily-horoscopes" className="editorial-pane" style={{ padding: 0, display: "block", overflow: "hidden" }}>
              <div className="photo-frame" style={{ height: "100%", minHeight: "420px", border: "none" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)} alt={tomorrowRoundup.titleAr} />
                <div className="photo-overlay-caption">
                  <span className="tag-pill tag-pill-gold" style={{ width: "fit-content", marginBottom: "0.75rem" }}>
                    إصدار الساعة 10 مساءً · {tomorrowRoundup.wordCount} كلمة
                  </span>
                  <h3 className="font-serif" style={{ fontSize: "clamp(1.5rem, 2.4vw, 2.15rem)", lineHeight: 1.32, color: "#fff" }}>
                    {tomorrowRoundup.titleAr}
                  </h3>
                  <p style={{ fontSize: "0.88rem", opacity: 0.9, marginTop: "0.55rem", maxWidth: "56ch", color: "#e5ecf7" }}>
                    {tomorrowRoundup.quickAnswerAr}
                  </p>
                </div>
              </div>
            </Link>

            <div className="editorial-pane" style={{ justifyContent: "space-between", gap: "1.25rem" }}>
              {secondaryArticles.map((art) => (
                <Link
                  key={art.slug}
                  href={`/articles/${art.slug}`}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.65rem",
                    paddingBottom: "1rem",
                    borderBottom: "1px solid var(--hairline)",
                  }}
                >
                  <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                    <img src={assetPath(art.image)} alt={art.titleAr} />
                  </div>
                  <span className="eyebrow">{art.categoryLabelAr}</span>
                  <h3 className="font-serif" style={{ fontSize: "1.28rem", lineHeight: 1.38 }}>{art.titleAr}</h3>
                  <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{art.subtitleAr}</p>
                </Link>
              ))}
            </div>

            <div className="editorial-pane">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="eyebrow">الأكثر قراءة الآن</span>
                <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)", fontFamily: "ui-monospace, monospace" }}>
                  LIVE RANKING
                </span>
              </div>
              <div>
                {[leadArticle, ...trendingArticles.slice(1)].map((art, idx) => (
                  <Link key={art.slug} href={`/articles/${art.slug}`} className="trending-rank-item">
                    <span className="trending-num">{String(idx + 1).padStart(2, "0")}</span>
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--gold)", display: "block" }}>{art.categoryLabelAr}</span>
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

      {/* 4. THREE CULTURAL ENTERTAINMENT STUDIOS (COFFEE + FACE + PALM) */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                استوديوهات الترفيه الثقافي وتحليل الشخصية
              </span>
              <h2 className="section-title">قراءة الفنجان · ملامح الوجه (الفراسة) · كف اليد الترفيهي</h2>
              <p className="section-subtitle">
                تجارب ترفيهية وثقافية ممتعة تقدّم قراءات شخصية ونصائح عملية لتعزيز الكاريزما والتواصل بدون أي تنبؤات مستقبلية.
              </p>
            </div>
          </div>

          <div className="editorial-split-3">
            <Link href="/coffee-reading" className="editorial-pane">
              <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.coffeeCover)} alt="استوديو قراءة الفنجان الترفيهي" />
              </div>
              <span className="eyebrow">
                <Coffee size={14} /> تراث ثقافي وترفيه
              </span>
              <h3 className="font-serif" style={{ fontSize: "1.4rem" }}>استوديو قراءة الفنجان الترفيهي</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                اكتشف الرموز التراثية لفنجان قهوتك عبر الكاميرا أو خريطة المناطق الثلاث مع نصائح إيجابية ليومك.
              </p>
              <span style={{ color: "var(--gold)", fontWeight: 600, fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "0.3rem", marginTop: "auto" }}>
                دخول الاستوديو <ArrowLeft size={14} />
              </span>
            </Link>

            <Link href="/face-reading" className="editorial-pane">
              <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.studiosCover)} alt="استوديو تحليل ملامح الوجه الترفيهي" />
              </div>
              <span className="eyebrow">
                <Smile size={14} /> الفراسة والكاريزما
              </span>
              <h3 className="font-serif" style={{ fontSize: "1.4rem" }}>تحليل ملامح الوجه الترفيهي</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                قراءة ترفيهية للانطباع الأول ونقاط الكاريزما ونصائح التواصل بخصوصية محلية كاملة على جهازك.
              </p>
              <span style={{ color: "var(--gold)", fontWeight: 600, fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "0.3rem", marginTop: "auto" }}>
                دخول الاستوديو <ArrowLeft size={14} />
              </span>
            </Link>

            <Link href="/palm-reading" className="editorial-pane">
              <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)} alt="استوديو قراءة كف اليد الترفيهي" />
              </div>
              <span className="eyebrow">
                <Hand size={14} /> سمات الشخصية العملية
              </span>
              <h3 className="font-serif" style={{ fontSize: "1.4rem" }}>استوديو قراءة كف اليد الترفيهي</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                استكشف الدلالات الثقافية لخطوط المشاعر والتفكير والحيوية والطموح مع نصائح تطوير ذات عملية.
              </p>
              <span style={{ color: "var(--gold)", fontWeight: 600, fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "0.3rem", marginTop: "auto" }}>
                دخول الاستوديو <ArrowLeft size={14} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. FAMOUS ASTROLOGERS CULTURAL ENCYCLOPEDIA */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                موسوعة الشخصيات والمدارس التحريرية
              </span>
              <h2 className="section-title">أشهر علماء وخبراء الأبراج العرب والعالميين</h2>
              <p className="section-subtitle">
                تغطية ثقافية وإعلامية لمنهج وأسلوب ماغي فرح، كارمن شماس، جاكلين عقيقي، نجلاء قباني، عبير فؤاد، وسوزان ميلر.
              </p>
            </div>
            <Link href="/astrologers" className="btn-outline">
              <span>تصفح كل الخبراء ({FAMOUS_ASTROLOGERS.length})</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="hairline-grid-4">
            {FAMOUS_ASTROLOGERS.slice(0, 4).map((ex) => (
              <Link key={ex.slug} href={`/astrologers/${ex.slug}`} className="hairline-cell">
                <span className="eyebrow">
                  <Award size={13} /> {ex.countryAr}
                </span>
                <h3 className="font-serif" style={{ fontSize: "1.3rem", marginTop: "0.25rem" }}>{ex.nameAr}</h3>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", lineHeight: 1.72 }}>
                  {ex.signatureStyleAr}
                </p>
                <span style={{ fontSize: "0.8rem", color: "var(--gold)", fontWeight: 600, marginTop: "auto", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  قراءة الملف الكامل <ArrowLeft size={13} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE 3D DAILY ADVICE CARD */}
      <DailyOracleCard dateIso={pub.todayIso} />

      <div className="container" style={{ paddingBlock: "1rem" }}>
        <AdBannerSlot variant="banner" slotId="abrag-home-mid" />
      </div>

      {/* 7. DUAL-ORBIT COMPATIBILITY LAB */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                مختبر التوافق · 144 صفحة SEO متخصصة
              </span>
              <h2 className="section-title">توافق الأبراج في الحب والزواج والصداقة والعمل</h2>
            </div>
            <Link href="/compatibility" className="btn-outline">
              <span>مصفوفة الـ 144 ثنائياً</span>
              <ArrowLeft size={15} />
            </Link>
          </div>
          <SynastryLabWidget initialA="leo" initialB="libra" />
        </div>
      </section>

      {/* 8. DREAM SYMBOLS ENCYCLOPEDIA */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                موسوعة الرموز والأحلام الثقافية والنفسية
              </span>
              <h2 className="section-title">ابحث في رموز الأحلام التراثية والنفسية</h2>
            </div>
            <Link href="/dreams" className="btn-outline">
              <span>دخول الموسوعة الكاملة</span>
              <ArrowLeft size={15} />
            </Link>
          </div>
          <DreamInterpreterWidget compact />
        </div>
      </section>

      {/* 9. INTERACTIVE COMMUNITY, INSTAGRAM PROFILES & OFFICIAL REELS SHOWCASE */}
      <section className="arch-section" style={{ borderBottom: "none" }}>
        <div className="container">
          <div className="editorial-split-2">
            <div className="editorial-pane">
              <span className="eyebrow">
                <Smartphone size={14} /> مجتمع {BRAND_NAME_AR} التفاعلي ({BRAND_DOMAIN})
              </span>
              <h2 className="font-serif" style={{ fontSize: "clamp(1.75rem, 2.8vw, 2.35rem)", lineHeight: 1.25 }}>
                مجتمع أبراج التفاعلي · بروفايلات إنستغرام، صداقات، وريلز حصرية
              </h2>
              <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
                أنشئ بروفايلك الشخصي الشبيه بإنستغرام، غيّر صورتك، أضف أصدقاء من نفس برجك أو الأبراج المتوافقة، انشر صورك ومنشوراتك لتتأرشف تلقائياً في محرك بحث جوجل، وتابع أحدث مقاطع الريلز الحصرية من إدارة «{BRAND_NAME_AR}».
              </p>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                <Link href="/community" className="btn-primary">
                  <Sparkles size={15} />
                  <span>دخول مجتمع أبراج والريلز</span>
                </Link>
                <Link href="/profile" className="btn-outline">
                  <span>إنشاء بروفايلي الآن</span>
                </Link>
              </div>
            </div>

            <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
              <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)} alt="مجتمع منصة أبراج التفاعلي" />
                <div className="photo-overlay-caption">
                  <span className="eyebrow" style={{ color: "#e8cb92" }}>
                    منشورات مؤرشفة في جوجل + تحديث يومي الساعة 10 مساءً
                  </span>
                  <div className="font-serif" style={{ fontSize: "1.4rem", marginTop: "0.25rem", color: "#fff" }}>
                    {stats.totalIndexablePages.toLocaleString("ar-EG")} صفحة حية + مجتمع تفاعلي متكامل
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
