import Link from "next/link";
import { ArrowLeft, Award, Clock, Coffee, Hand, ShieldCheck, Smile, Smartphone, Sparkles } from "lucide-react";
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
  getPublishingWindow,
} from "@/lib/abrag-config";
import { buildDailyRoundupArticle, buildFullDailyZodiacArticle } from "@/lib/free-article-engine";
import { ZodiacCardsGrid } from "@/components/ZodiacCardsGrid";
import { HeroObservatory } from "@/components/HeroObservatory";
import { DailyOracleCard } from "@/components/DailyOracleCard";
import { AdBannerSlot } from "@/components/AdBannerSlot";
import { DreamInterpreterWidget } from "@/components/DreamInterpreterWidget";
import { SynastryLabWidget } from "@/components/SynastryLabWidget";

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

  return (
    <>
      {/* 1. HERO BRAND BANNER + 12 CLICKABLE 3D ANIME ROUNDED ZODIAC CARDS */}
      <section style={{ paddingTop: "1.75rem", paddingBottom: "0.75rem" }}>
        <div className="container">
          <div
            className="editorial-pane"
            style={{
              background: "linear-gradient(135deg, rgba(29, 78, 216, 0.36) 0%, rgba(9, 22, 51, 0.94) 65%)",
              border: "1.5px solid var(--hairline-strong)",
              padding: "clamp(1.35rem, 3vw, 2.25rem)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1.5rem", flexWrap: "wrap" }}>
              <div style={{ maxWidth: "740px" }}>
                <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", marginBottom: "0.85rem" }}>
                  <span className="zero-prediction-pill">
                    <ShieldCheck size={14} />
                    <span>{BRAND_DOMAIN} · ترفيه ونصائح عملية قوية · 0% تنبؤ مستقبلي</span>
                  </span>
                  <span className="tag-pill tag-pill-gold">
                    <Clock size={13} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                    تحديث ونشر تلقائي يومياً 10:00 مساءً لأبراج الغد
                  </span>
                </div>

                <h1 className="font-serif" style={{ fontSize: "clamp(1.85rem, 3.6vw, 3.05rem)", fontWeight: 900, lineHeight: 1.2 }}>
                  منصة {BRAND_NAME_AR} — دليلك اليومي الترفيهي لحَظك اليوم والأبراج والكاريزما
                </h1>
                <p style={{ fontSize: "0.98rem", color: "var(--ink-secondary)", marginTop: "0.65rem", lineHeight: 1.8 }}>
                  اضغط على كارت برجك بأسلوب <strong style={{ color: "var(--gold)" }}>3D Anime</strong> لقراءة مقالتك اليومية الكاملة (+750 كلمة) في العاطفة والمال والعمل والصحة، واستكشف صفات وعيوب وأسرار الأبراج، وأشهر علماء الأبراج، واستوديوهات الفنجان وملامح الوجه وكف اليد الترفيهية.
                </p>

                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1.15rem" }}>
                  <Link href="/daily-horoscopes" className="btn-primary">
                    <span>اقرأ مقالة أبراج الغد الشاملة ({tomorrowRoundup.wordCount} كلمة)</span>
                    <ArrowLeft size={15} />
                  </Link>
                  <Link href="/admin" className="btn-outline">
                    <Sparkles size={15} />
                    <span>منشئ المقالات المجاني (5,000+ مقالة)</span>
                  </Link>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.65rem" }}>
                <img
                  src={assetPath(ARTICLE_IMAGE_LIBRARY.brandLogo)}
                  alt="شعار منصة أبراج نت"
                  style={{
                    width: "124px",
                    height: "124px",
                    borderRadius: "32px",
                    objectFit: "cover",
                    border: "2.5px solid var(--gold)",
                    boxShadow: "0 18px 42px rgba(37, 99, 235, 0.5)",
                  }}
                />
                <span style={{ fontSize: "0.78rem", color: "var(--gold)", fontWeight: 800 }}>
                  {BRAND_DOMAIN} · تطبيق أندرويد جاهز
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 12 CLICKABLE 3D ANIME ZODIAC CARDS GRID */}
      <ZodiacCardsGrid
        todayDateArabic={pub.todayArabic}
        tomorrowDateArabic={pub.tomorrowArabic}
        todayHoroscopes={todayHoroscopes}
        tomorrowHoroscopes={tomorrowHoroscopes}
        isTomorrowPublished={pub.isTomorrowPublished}
        nextPublishLabelAr={pub.nextPublishLabelAr}
        wordCountMap={wordCountMap}
      />

      {/* 3. THREE INTERACTIVE ENTERTAINMENT STUDIOS (COFFEE + FACE + PALM — ZERO PREDICTIONS) */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                استوديوهات الترفيه وتحليل الشخصية · بدون أي تنبؤ مستقبلي
              </span>
              <h2 className="section-title">قراءة الفنجان · ملامح الوجه (الفراسة) · كف اليد الترفيهي</h2>
              <p className="section-subtitle">
                ثلاث تجارب تفاعلية ممتعة وآمنة تحترم خصوصيتك وتقدّم انطباعات شخصية ونصائح عملية قوية للتواصل والثقة والعمل.
              </p>
            </div>
          </div>

          <div className="editorial-split-3">
            <Link href="/coffee-reading" className="editorial-pane">
              <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.coffeeCover)} alt="استوديو قراءة الفنجان الترفيهي" />
              </div>
              <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
                <Coffee size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
                تراث وترفيه ثقافي
              </span>
              <h3 className="font-serif" style={{ fontSize: "1.35rem" }}>استوديو قراءة الفنجان الترفيهي</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                اختر رموز الفنجان أو التقط صورة لمعرفة الدلالات الثقافية اللطيفة مع نصائح إيجابية محفّزة ليومك.
              </p>
              <span style={{ color: "var(--gold)", fontWeight: 700, fontSize: "0.86rem", display: "inline-flex", alignItems: "center", gap: "0.3rem", marginTop: "auto" }}>
                ابدأ قراءة الفنجان <ArrowLeft size={14} />
              </span>
            </Link>

            <Link href="/face-reading" className="editorial-pane">
              <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.studiosCover)} alt="استوديو تحليل ملامح الوجه الترفيهي" />
              </div>
              <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
                <Smile size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
                جديد · الفراسة والكاريزما
              </span>
              <h3 className="font-serif" style={{ fontSize: "1.35rem" }}>تحليل ملامح الوجه الترفيهي</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                اكتشف انطباعك الأول ومؤشر الكاريزما ونصائح تعزيز الحضور والثقة — معالجة محلية بخصوصية 100%.
              </p>
              <span style={{ color: "var(--gold)", fontWeight: 700, fontSize: "0.86rem", display: "inline-flex", alignItems: "center", gap: "0.3rem", marginTop: "auto" }}>
                افتح استوديو الوجه <ArrowLeft size={14} />
              </span>
            </Link>

            <Link href="/palm-reading" className="editorial-pane">
              <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)} alt="استوديو قراءة كف اليد الترفيهي" />
              </div>
              <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
                <Hand size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
                جديد · سمات الشخصية
              </span>
              <h3 className="font-serif" style={{ fontSize: "1.35rem" }}>استوديو قراءة كف اليد الترفيهي</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                قراءة ثقافية وترفيهية لخطوط المشاعر والتفكير والحيوية والطموح مع نصائح عملية للعمل والعلاقات.
              </p>
              <span style={{ color: "var(--gold)", fontWeight: 700, fontSize: "0.86rem", display: "inline-flex", alignItems: "center", gap: "0.3rem", marginTop: "auto" }}>
                افتح استوديو كف اليد <ArrowLeft size={14} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE LIVE OBSERVATORY & AUDIO DAILY BRIEFING */}
      <HeroObservatory
        dailyHoroscopes={todayHoroscopes}
        planets={planets}
        lunar={lunar}
        gregorianDate={dates.gregorian}
        dateIso={pub.todayIso}
      />

      {/* 5. INTERACTIVE 3D DAILY ADVICE CARD */}
      <DailyOracleCard dateIso={pub.todayIso} />

      <div className="container" style={{ paddingBlock: "1rem" }}>
        <AdBannerSlot variant="banner" slotId="abrag-home-mid" />
      </div>

      {/* 6. FAMOUS ARAB & GLOBAL ASTROLOGERS CULTURAL ENCYCLOPEDIA */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                موسوعة الشخصيات · تغطية ثقافية وإعلامية
              </span>
              <h2 className="section-title">أشهر علماء وخبراء الأبراج العرب والعالميين</h2>
              <p className="section-subtitle">
                تعرّف على السيرة المهنية والأسلوب التحريري لماغي فرح، كارمن شماس، جاكلين عقيقي، نجلاء قباني، عبير فؤاد، وسوزان ميلر.
              </p>
            </div>
            <Link href="/astrologers" className="btn-outline">
              <span>عرض الموسوعة الكاملة ({FAMOUS_ASTROLOGERS.length} خبراء)</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="hairline-grid-4">
            {FAMOUS_ASTROLOGERS.slice(0, 4).map((ex) => (
              <Link key={ex.slug} href={`/astrologers/${ex.slug}`} className="hairline-cell">
                <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
                  <Award size={12} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                  {ex.countryAr}
                </span>
                <h3 className="font-serif" style={{ fontSize: "1.22rem", marginTop: "0.35rem" }}>{ex.nameAr}</h3>
                <p style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", lineHeight: 1.7 }}>
                  {ex.signatureStyleAr}
                </p>
                <span style={{ fontSize: "0.78rem", color: "var(--gold)", fontWeight: 700, marginTop: "auto", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  اقرأ المنهج والملف <ArrowLeft size={12} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. COMPATIBILITY LAB */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                مختبر التوافق الترفيهي · 144 صفحة SEO متخصصة
              </span>
              <h2 className="section-title">توافق الأبراج في الحب والزواج والصداقة والعمل</h2>
            </div>
            <Link href="/compatibility" className="btn-outline">
              <span>تصفح مصفوفة الـ 144 ثنائياً</span>
              <ArrowLeft size={15} />
            </Link>
          </div>
          <SynastryLabWidget initialA="leo" initialB="libra" />
        </div>
      </section>

      {/* 8. EDITORIAL MAGAZINE & FREE 5,000+ ARTICLE LIBRARY */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                مكتبة مقالات {BRAND_DOMAIN} الحصرية · صور موحدة احترافية
              </span>
              <h2 className="section-title">مقالات الصفات والعيوب والأسرار والأكثر قراءة</h2>
            </div>
            <Link href="/articles" className="btn-outline">
              <span>تصفح كل المقالات</span>
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="magazine-grid">
            <Link href="/daily-horoscopes" className="editorial-pane" style={{ padding: 0, display: "block", overflow: "hidden" }}>
              <div className="photo-frame" style={{ height: "100%", minHeight: "420px", border: "none" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)} alt={tomorrowRoundup.titleAr} />
                <div className="photo-overlay-caption">
                  <span className="tag-pill tag-pill-gold" style={{ width: "fit-content", marginBottom: "0.75rem" }}>
                    نشر 10 مساءً التلقائي · {tomorrowRoundup.wordCount} كلمة
                  </span>
                  <h3 className="font-serif" style={{ fontSize: "clamp(1.45rem, 2.3vw, 2.05rem)", lineHeight: 1.3, color: "#fff" }}>
                    {tomorrowRoundup.titleAr}
                  </h3>
                  <p style={{ fontSize: "0.88rem", opacity: 0.9, marginTop: "0.55rem", maxWidth: "56ch", color: "#e0f2fe" }}>
                    {tomorrowRoundup.quickAnswerAr}
                  </p>
                </div>
              </div>
            </Link>

            <div className="editorial-pane" style={{ justifyContent: "space-between", gap: "1.25rem" }}>
              {secondaryArticles.map((art) => (
                <Link key={art.slug} href={`/articles/${art.slug}`} style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                    <img src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)} alt={art.titleAr} />
                  </div>
                  <span className="eyebrow">{art.categoryLabelAr}</span>
                  <h3 className="font-serif" style={{ fontSize: "1.22rem", lineHeight: 1.35 }}>{art.titleAr}</h3>
                  <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{art.subtitleAr}</p>
                </Link>
              ))}
            </div>

            <div className="editorial-pane">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="eyebrow">الأكثر قراءة على {BRAND_DOMAIN}</span>
                <span className="tag-pill">SEO + GEO</span>
              </div>
              <div>
                {[leadArticle, ...trendingArticles.slice(1)].map((art, idx) => (
                  <Link key={art.slug} href={`/articles/${art.slug}`} className="trending-rank-item">
                    <span className="trending-num">{String(idx + 1).padStart(2, "0")}</span>
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "var(--gold)", display: "block" }}>{art.categoryLabelAr}</span>
                      <div className="trending-title">{art.titleAr}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. DREAM SYMBOLS ENCYCLOPEDIA (CULTURAL & PSYCHOLOGICAL REFLECTION) */}
      <section className="arch-section">
        <div className="container">
          <div className="section-header-bar">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-rule" />
                موسوعة الرموز والأحلام الثقافية والنفسية
              </span>
              <h2 className="section-title">ابحث في الرموز الثقافية للأحلام</h2>
            </div>
            <Link href="/dreams" className="btn-outline">
              <span>دخول الموسوعة الكاملة</span>
              <ArrowLeft size={15} />
            </Link>
          </div>
          <DreamInterpreterWidget compact />
        </div>
      </section>

      {/* 10. FREE AUTO-ARTICLE GENERATOR & ANDROID APP SHOWCASE */}
      <section className="arch-section" style={{ borderBottom: "none" }}>
        <div className="container">
          <div className="editorial-split-2">
            <div className="editorial-pane">
              <span className="eyebrow">
                <Smartphone size={14} /> تطبيق {BRAND_NAME_AR} الأصلي للأندرويد ({BRAND_DOMAIN})
              </span>
              <h2 className="font-serif" style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.3rem)", lineHeight: 1.25 }}>
                منشئ مقالات مجاني 100% + نشر يومي الساعة 10 مساءً + تطبيق أندرويد جاهز
              </h2>
              <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
                يعمل محرك النشر المجاني داخل {BRAND_NAME_AR} على توليد مقالات حصرية (+750 كلمة لكل برج) يومياً الساعة 10:00 مساءً لأبراج اليوم التالي، مع مكتبة صور موحدة احترافية وخريطة جاهزة لـ 5,000+ مقالة تغطي أكثر من 100,000 كلمة بحثية عربية.
              </p>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                <Link href="/admin" className="btn-primary">
                  <Sparkles size={15} />
                  <span>افتح منشئ المقالات المجاني</span>
                </Link>
                <Link href="/tools" className="btn-outline">
                  <span>حاسبة البرج وبطاقات الستوري</span>
                </Link>
              </div>
            </div>

            <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
              <div className="photo-frame" style={{ aspectRatio: "16 / 9" }}>
                <img src={assetPath(ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover)} alt="مكتبة صور أبراج نت الاحترافية" />
                <div className="photo-overlay-caption">
                  <span className="tag-pill tag-pill-gold" style={{ width: "fit-content" }}>
                    بنية 100,000+ كلمة بحثية · {BRAND_DOMAIN}
                  </span>
                  <div className="font-serif" style={{ fontSize: "1.35rem", marginTop: "0.3rem", color: "#fff" }}>
                    {stats.totalIndexablePages.toLocaleString("ar-EG")} صفحة حية + خريطة 5,000 مقالة حصرية
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
