import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Award, Coffee, Hand, Smile, Smartphone } from "lucide-react";
import { getArabicDates, getLunarTelemetry, getPlanetaryPositions } from "@/lib/astronomy";
import { assetPath } from "@/lib/asset-path";
import { ensureDailyHoroscopesForDate, getPlatformStats } from "@/lib/db";
import { ZODIAC_SIGNS } from "@/data/zodiac";
import { MONTHS_TO_ZODIAC_TABLE } from "@/data/zodiac-deep-guides";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { FAMOUS_ASTROLOGERS } from "@/data/astrologers";
import {
  APPLE_APP_STORE_MADAR_URL,
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  GOOGLE_PLAY_APP_URL,
  MADAR_IOS_APP_ICON,
  SITE_URL,
  getPublishingWindow,
} from "@/lib/abrag-config";
import { buildFullDailyZodiacArticle } from "@/lib/free-article-engine";
import { HeroObservatory } from "@/components/HeroObservatory";
import { MobileAppHome } from "@/components/MobileAppHome";
import { ZodiacCardsGrid } from "@/components/ZodiacCardsGrid";
import { HomeDailyRoundupCard } from "@/components/HomeDailyRoundupCard";
import { DailyOracleCard } from "@/components/DailyOracleCard";
import { AdBannerSlot } from "@/components/AdBannerSlot";
import { DreamInterpreterWidget } from "@/components/DreamInterpreterWidget";
import { SynastryLabWidget } from "@/components/SynastryLabWidget";
import { JsonLd } from "@/components/JsonLd";
import {
  SITE_DESCRIPTION_AR,
  SITE_TITLE_AR,
  buildFaqNode,
  buildWebPageNode,
  buildZodiacDefinedTermSetNode,
  getSignWikidataUri,
} from "@/lib/seo-geo-aeo";

const HOME_TITLE = SITE_TITLE_AR;
const HOME_DESCRIPTION = SITE_DESCRIPTION_AR;

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    type: "website",
    locale: "ar_AR",
    url: `${SITE_URL}/`,
    siteName: BRAND_NAME_AR,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675, alt: "أبراج - الأبراج اليومية وحظك اليوم وتوافق الأبراج" }],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover],
  },
};

const HOME_FAQS = [
  {
    q: "ما هي الأبراج الاثنا عشر بالترتيب وتواريخها؟",
    a: "تبدأ الأبراج الاثنا عشر ببرج الحمل (21 مارس – 19 أبريل)، الثور (20 أبريل – 20 مايو)، الجوزاء (21 مايو – 20 يونيو)، السرطان (21 يونيو – 22 يوليو)، الأسد (23 يوليو – 22 أغسطس)، العذراء (23 أغسطس – 22 سبتمبر)، الميزان (23 سبتمبر – 22 أكتوبر)، العقرب (23 أكتوبر – 21 نوفمبر)، القوس (22 نوفمبر – 21 ديسمبر)، الجدي (22 ديسمبر – 19 يناير)، الدلو (20 يناير – 18 فبراير)، وتُختتم ببرج الحوت (19 فبراير – 20 مارس).",
  },
  {
    q: "كيف أعرف برجي الصحيح من تاريخ ميلادي؟",
    a: "يمكنك معرفة برجك مباشرة عبر مقارنة يوم وشهر ميلادك بالتواريخ الموضحة أعلاه في دليل الأبراج الاثني عشر، ثم الضغط على اسم برجك لقراءة ملفه الكامل من صفات ومميزات وعيوب وتوافق وحظك اليوم.",
  },
  {
    q: "متى يتم تحديث حظك اليوم والأبراج اليومية على موقع أبراج؟",
    a: "تُحدَّث صفحات حظك اليوم والأبراج اليومية لجميع الأبراج الـ 12 يومياً الساعة 10:00 مساءً بتوقيت القاهرة بنصائح عملية في العمل والعاطفة والمال والتوازن الشخصي، وبأسلوب ثقافي خالٍ تماماً من التنبؤات المستقبلية.",
  },
  {
    q: "كيف أختبر توافق الأبراج في الحب والزواج على أبراج؟",
    a: "من خلال قسم توافق الأبراج على موقع أبراج يمكنك اختيار برجك وبرج الشريك أو الصديق لاستعراض تحليل مفصّل للتفاهم العاطفي والعملي ونصائح تحسين التواصل بين كل ثنائي من الأبراج الاثني عشر.",
  },
];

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

  const leadArticle = EDITORIAL_ARTICLES[0];
  const secondaryArticles = EDITORIAL_ARTICLES.slice(1, 3);
  const trendingArticles = EDITORIAL_ARTICLES.slice(0, 5);

  const homeGraphSchema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: `${SITE_URL}/`,
        name: HOME_TITLE,
        description: HOME_DESCRIPTION,
        dateModified: pub.todayIso,
        speakableSelectors: ["h1", ".quick-answer-text", ".faq-q", ".faq-a"],
      }),
      buildZodiacDefinedTermSetNode(),
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#zodiac-signs`,
        name: `الأبراج الاثنا عشر — ${BRAND_NAME_AR}`,
        url: `${SITE_URL}/`,
        itemListElement: ZODIAC_SIGNS.map((sign, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: sign.fullNameAr,
          description: `${sign.fullNameAr} (${sign.dateRangeAr}) — العنصر: ${sign.element} · حظك اليوم وصفاته الكاملة`,
          url: `${SITE_URL}/horoscope/${sign.slug}/`,
          sameAs: getSignWikidataUri(sign.slug),
        })),
      },
      buildFaqNode(HOME_FAQS),
    ],
  };

  return (
    <>
      <JsonLd data={homeGraphSchema} />

      {/* FLAGSHIP SEO MASTHEAD & CRAWLABLE 12-SIGN BAR (VISIBLE ON WEB, HIDDEN INSIDE NATIVE ANDROID APP) */}
      <section
        className="web-seo-masthead"
        aria-label="الأبراج اليومية وحظك اليوم"
        style={{
          borderBottom: "1px solid var(--hairline)",
          padding: "0.95rem 0",
          background: "linear-gradient(180deg, rgba(212,175,106,0.06) 0%, transparent 100%)",
        }}
      >
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
            <h1
              className="font-serif"
              style={{
                margin: 0,
                fontSize: "clamp(1.22rem, 2.15vw, 1.78rem)",
                lineHeight: 1.32,
                color: "var(--ink-primary)",
                fontWeight: 700,
              }}
            >
              أبراج نت — الأبراج اليومية وحظك اليوم وتوافق الأبراج لحظة بلحظة
            </h1>
            <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--ink-secondary)", lineHeight: 1.55 }}>
              دليلك العربي الشامل لصفات وأسرار الأبراج الـ 12، حظك اليوم، وتوافق الحب والزواج.
            </p>
          </div>
          <nav
            aria-label="الأبراج الاثنا عشر"
            className="web-seo-pills-rail"
          >
            {ZODIAC_SIGNS.map((sign) => (
              <Link
                key={sign.slug}
                href={`/horoscope/${sign.slug}`}
                className="web-seo-sign-pill"
              >
                <span>{sign.fullNameAr}</span>
              </Link>
            ))}
          </nav>
        </div>
      </section>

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
        todayDateIso={pub.todayIso}
        tomorrowDateIso={pub.tomorrowIso}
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
            <HomeDailyRoundupCard initialDateIso={pub.activeHeadlineDateIso} />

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

          <div className="quick-answer-box" style={{ marginBottom: "1.6rem" }}>
            <span className="quick-answer-label">
              ما هي منصة أبراج نت (Abrag Net) وما الذي تقدمه؟
            </span>
            <p className="quick-answer-text">
              <strong>أبراج نت (abrag.net)</strong> منصة عربية شاملة تقدّم حظك اليوم والأبراج اليومية المحدّثة كل ليلة الساعة 10 مساءً بتوقيت القاهرة، موسوعة مفصّلة لصفات وعيوب وتوافق الأبراج الـ 12 في الحب والزواج، موسوعة تفسير الأحلام، وملفات أشهر علماء الأبراج، بأسلوب ثقافي ترفيهي خالٍ تماماً من التنبؤات المستقبلية.
            </p>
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

      <AdBannerSlot variant="banner" slotId="abrag-home-mid" />

      {/* 7. DUAL-ORBIT COMPATIBILITY LAB */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                مختبر التوافق · 144 علاقة مفصّلة بين الأبراج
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
                أنشئ بروفايلك الشخصي الشبيه بإنستغرام، غيّر صورتك، أضف أصدقاء من نفس برجك أو الأبراج المتوافقة، شارك صورك ومنشوراتك وتفاعل مع أعضاء يشاركونك نفس الاهتمامات الثقافية، وتابع أحدث مقاطع الريلز الحصرية من إدارة «{BRAND_NAME_AR}».
              </p>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                <Link href="/community" className="btn-primary">
                  <ArrowLeft size={15} />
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
                    مجتمع هادئ للنشر والمشاركة · تحديثات يومية
                  </span>
                  <div className="font-serif" style={{ fontSize: "1.4rem", marginTop: "0.25rem", color: "#fff" }}>
                    مكتبة عربية متجددة يومياً ومجتمع تفاعلي هادئ
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      </div>

      {/* OFFICIAL MOBILE APPS SHOWCASE (iPhone Madar App Store + Android Abrag Google Play — Web Visitors Only) */}
      <section className="arch-section web-only-apps-showcase" id="official-apps" aria-label="تطبيقاتنا الرسمية للآيفون والأندرويد">
        <div className="container">
          <div className="section-header-bar" style={{ marginBottom: "1.25rem" }}>
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                تطبيقاتنا الرسمية على iPhone و Android
              </span>
              <h2 className="section-title">حمّل تطبيق مدار للآيفون وتطبيق أبراج للأندرويد مجاناً</h2>
              <p className="section-subtitle">
                تجربة أصلية سريعة على هاتفك: خريطة السماء 360° وأصوات النوم العميق وويدجت شاشة القفل للآيفون عبر «مدار»، وحظك اليوم وتوافق الأبراج للأندرويد عبر «أبراج».
              </p>
            </div>
          </div>

          <div className="editorial-split-2">
            {/* iPhone / iPad — Madar on Apple App Store */}
            <div
              className="editorial-pane"
              style={{
                background: "linear-gradient(145deg, #072731 0%, #104D5C 100%)",
                border: "1px solid rgba(158, 229, 238, 0.35)",
                color: "#ffffff",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.95rem" }}>
                <img
                  src={assetPath(MADAR_IOS_APP_ICON)}
                  alt="أيقونة تطبيق مدار للآيفون"
                  width={62}
                  height={62}
                  style={{
                    borderRadius: "16px",
                    border: "1.5px solid rgba(158, 229, 238, 0.45)",
                    boxShadow: "0 10px 26px rgba(0, 0, 0, 0.32)",
                    flexShrink: 0,
                  }}
                />
                <div>
                  <span
                    className="eyebrow"
                    style={{
                      color: "#9EE5EE",
                      background: "rgba(158, 229, 238, 0.14)",
                      padding: "0.2rem 0.65rem",
                      borderRadius: "999px",
                      display: "inline-block",
                      marginBottom: "0.3rem",
                    }}
                  >
                    جديد على Apple App Store · iPhone &amp; iPad
                  </span>
                  <h3 className="font-serif" style={{ fontSize: "1.42rem", color: "#ffffff", margin: 0 }}>
                    تطبيق مدار للآيفون (Madar iOS)
                  </h3>
                </div>
              </div>

              <p style={{ fontSize: "0.9rem", color: "#d6eff3", lineHeight: 1.8, margin: "0.35rem 0" }}>
                نسخة الآيفون الرسمية الأصلية: برجك اليومي وطاقة اليوم للـ 12 برجاً بتحديث يومي تلقائي (مهنياً، عاطفياً، الصداقة، صحياً، ومالياً)، 5 ويدجت أصلية للشاشة الرئيسية وشاشة القفل وDynamic Island، 58 صوتاً استوديو حقيقياً للنوم العميق وتهدئة الأطفال بدون إنترنت، خريطة سماء يوم ميلادك 360°، بطاقات مشاركة فاخرة، ومفكرة آمنة بـ Face ID.
              </p>

              <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", marginTop: "auto", paddingTop: "0.4rem" }}>
                <a
                  href={APPLE_APP_STORE_MADAR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.55rem",
                    padding: "0.72rem 1.25rem",
                    borderRadius: "999px",
                    background: "#ffffff",
                    color: "#082F3B",
                    fontWeight: 800,
                    fontSize: "0.9rem",
                    textDecoration: "none",
                    boxShadow: "0 10px 24px rgba(0, 0, 0, 0.25)",
                  }}
                  aria-label="تحميل تطبيق مدار للآيفون من App Store"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.16-.54 2.83-1.34z" />
                  </svg>
                  <span>تحميل مدار من App Store</span>
                </a>
                <Link
                  href="/madar"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: "0.72rem 1.15rem",
                    borderRadius: "999px",
                    background: "rgba(255, 255, 255, 0.14)",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: "0.86rem",
                    textDecoration: "none",
                    border: "1px solid rgba(255, 255, 255, 0.28)",
                  }}
                >
                  استعراض مميزات الآيفون ←
                </Link>
              </div>
            </div>

            {/* Android — Abrag on Google Play */}
            <div className="editorial-pane">
              <div style={{ display: "flex", alignItems: "center", gap: "0.95rem" }}>
                <img
                  src={assetPath(ARTICLE_IMAGE_LIBRARY.appIcon)}
                  alt="أيقونة تطبيق أبراج للأندرويد"
                  width={62}
                  height={62}
                  style={{
                    borderRadius: "16px",
                    border: "1.5px solid var(--gold)",
                    boxShadow: "0 10px 24px rgba(0, 0, 0, 0.22)",
                    flexShrink: 0,
                  }}
                />
                <div>
                  <span className="eyebrow" style={{ display: "inline-block", marginBottom: "0.3rem" }}>
                    متاح الآن على Google Play · Android
                  </span>
                  <h3 className="font-serif" style={{ fontSize: "1.42rem", margin: 0 }}>
                    تطبيق أبراج للأندرويد (Abrag)
                  </h3>
                </div>
              </div>

              <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.8, margin: "0.35rem 0" }}>
                نسخة الأندرويد الرسمية الكاملة: حظك اليوم والأبراج اليومية المحدّثة يومياً، الخريطة الفلكية 360°، توافق الأبراج (144 ثنائياً)، استوديوهات الفنجان والوجه والكف، موسوعة الأحلام، وأصوات النوم العميق.
              </p>

              <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", marginTop: "auto", paddingTop: "0.4rem" }}>
                <a
                  href={GOOGLE_PLAY_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{ borderRadius: "999px" }}
                  aria-label="تحميل تطبيق أبراج للأندرويد من Google Play"
                >
                  <Smartphone size={16} />
                  <span>تحميل أبراج من Google Play</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. CRAWLABLE 12-SIGN DIRECTORY & HOMEPAGE FAQS (MOBILE & DESKTOP) */}
      <section className="arch-section" id="zodiac-directory" style={{ borderBottom: "none" }}>
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                دليل الأبراج الاثني عشر · {BRAND_NAME_AR}
              </span>
              <h2 className="section-title">صفحات الأبراج الكاملة: الصفات، العيوب، الحب، وحظك اليوم</h2>
              <p className="section-subtitle">
                اختر برجك للدخول مباشرة إلى موسوعته الكاملة وتحديثه اليومي، وتفاصيل الرجل والمرأة، والتوافق في الحب والزواج.
              </p>
            </div>
          </div>

          <div className="quick-answer-box" style={{ marginBottom: "1.6rem" }}>
            <span className="quick-answer-label">
              ما هي منصة أبراج نت (Abrag Net) وما الذي تقدمه؟
            </span>
            <p className="quick-answer-text">
              <strong>أبراج نت (abrag.net)</strong> منصة عربية شاملة تقدّم حظك اليوم والأبراج اليومية المحدّثة كل ليلة الساعة 10 مساءً بتوقيت القاهرة، موسوعة مفصّلة لصفات وعيوب وتوافق الأبراج الـ 12 في الحب والزواج، موسوعة تفسير الأحلام، وملفات أشهر علماء الأبراج، بأسلوب ثقافي ترفيهي خالٍ تماماً من التنبؤات المستقبلية.
            </p>
          </div>

          <div className="aeo-table-wrap">
            <table className="aeo-table">
              <caption>جدول تواريخ الأبراج الاثني عشر بالترتيب وعناصرها</caption>
              <thead>
                <tr>
                  <th scope="col">البرج</th>
                  <th scope="col">الاسم الإنجليزي</th>
                  <th scope="col">تاريخ الميلاد</th>
                  <th scope="col">العنصر</th>
                  <th scope="col">الحاكم الرمزي</th>
                  <th scope="col">حظك اليوم</th>
                </tr>
              </thead>
              <tbody>
                {ZODIAC_SIGNS.map((sign) => (
                  <tr key={`tbl-${sign.slug}`}>
                    <td>
                      <Link href={`/horoscope/${sign.slug}`} className="aeo-table-link">
                        <span aria-hidden="true">{sign.symbol}</span> {sign.fullNameAr}
                      </Link>
                    </td>
                    <td>{sign.nameEn}</td>
                    <td>{sign.dateRangeAr}</td>
                    <td>{sign.element}</td>
                    <td>{sign.rulingPlanetAr}</td>
                    <td>
                      <Link href={`/daily-horoscopes/${sign.slug}`} className="aeo-table-link">
                        حظك اليوم ←
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="hairline-grid-4">
            {ZODIAC_SIGNS.map((sign) => (
              <Link key={sign.slug} href={`/horoscope/${sign.slug}`} className="hairline-cell">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <strong className="font-serif" style={{ fontSize: "1.18rem", color: "var(--gold)" }}>
                    {sign.symbol} {sign.fullNameAr}
                  </strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>{sign.element}</span>
                </div>
                <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>{sign.dateRangeAr}</span>
                <p style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", lineHeight: 1.65, margin: 0 }}>
                  {sign.overviewAr.slice(0, 96)}...
                </p>
                <span style={{ fontSize: "0.78rem", color: "var(--gold)", fontWeight: 600, marginTop: "auto", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  افتح دليل {sign.fullNameAr} <ArrowLeft size={13} />
                </span>
              </Link>
            ))}
          </div>

          <div style={{ marginTop: "2rem" }}>
            <div className="section-header-bar" style={{ marginBottom: "0.9rem" }}>
              <div>
                <span className="eyebrow">كيف أعرف برجي من شهر ميلادي؟</span>
                <h2 className="section-title" style={{ fontSize: "1.45rem" }}>
                  جدول مواليد الشهور الاثني عشر — مواليد كل شهر أي برج؟
                </h2>
              </div>
              <Link href="/birth-chart" className="btn-outline btn-sm">
                <span>احسب طالعك وخريطتك الفلكية 360°</span>
                <ArrowLeft size={14} />
              </Link>
            </div>

            <div className="aeo-table-wrap">
              <table className="aeo-table">
                <caption>دليل مواليد الشهور من يناير حتى ديسمبر والأبراج المقابلة لها</caption>
                <thead>
                  <tr>
                    <th scope="col">شهر الميلاد</th>
                    <th scope="col">البرج الأول في الشهر</th>
                    <th scope="col">البرج الثاني في الشهر</th>
                    <th scope="col">خلاصة صفات مواليد الشهر</th>
                  </tr>
                </thead>
                <tbody>
                  {MONTHS_TO_ZODIAC_TABLE.map((row) => (
                    <tr key={`month-${row.monthNum}`}>
                      <td><strong>{row.monthNameAr}</strong></td>
                      <td>
                        <Link href={`/horoscope/${row.firstSignSlug}`} className="aeo-table-link">
                          {row.firstSignNameAr}
                        </Link>{" "}
                        <span style={{ fontSize: "0.76rem", opacity: 0.78 }}>({row.firstRangeAr})</span>
                      </td>
                      <td>
                        <Link href={`/horoscope/${row.secondSignSlug}`} className="aeo-table-link">
                          {row.secondSignNameAr}
                        </Link>{" "}
                        <span style={{ fontSize: "0.76rem", opacity: 0.78 }}>({row.secondRangeAr})</span>
                      </td>
                      <td>{row.summaryAr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ maxWidth: "920px", marginTop: "2.5rem" }}>
            <span className="eyebrow">الأسئلة الشائعة عن الأبراج</span>
            <h2 className="section-title" style={{ marginBottom: "1.2rem" }}>
              أسئلة يبحث عنها الجميع حول الأبراج وحظك اليوم
            </h2>
            {HOME_FAQS.map((f) => (
              <div key={f.q} className="faq-item">
                <h3 className="faq-q">{f.q}</h3>
                <p className="faq-a">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
