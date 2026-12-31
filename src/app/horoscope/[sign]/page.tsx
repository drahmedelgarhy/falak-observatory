import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  Gift,
  Heart,
  Layers,
  ShieldCheck,
  Star,
  Sun,
  User,
  Users,
  Wallet,
} from "lucide-react";
import {
  ZODIAC_SIGNS,
  getPeriodicForecasts,
  getSignBySlug,
  getZodiacGlassImage,
} from "@/data/zodiac";
import { getSignBirthdayLinks, getZodiacEncyclopedia } from "@/data/zodiac-encyclopedia";
import { getDeepSignGuide } from "@/data/zodiac-deep-guides";
import { getCompatibilityReport } from "@/data/compatibility";
import { ensureDailyHoroscopesForDate } from "@/lib/db";
import {
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  SITE_URL,
  countArabicWords,
  getPublishingWindow,
} from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { JsonLd } from "@/components/JsonLd";
import { SignDailySummaryCard } from "@/components/SignDailySummaryCard";
import { SignHeroDailyActions } from "@/components/SignHeroDailyActions";
import { SignSegmentedNav } from "@/components/SignSegmentedNav";
import { NativeAdSlot } from "@/components/NativeAdSlot";
import { ZodiacIcon } from "@/components/ZodiacIcon";
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildWebPageNode,
  buildZodiacEntityNode,
  getSignKeywordCluster,
  getSignPaaQuestions,
} from "@/lib/seo-geo-aeo";

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ sign: s.slug }));
}

type PageProps = { params: Promise<{ sign: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { sign: slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) return { title: "البرج غير موجود" };
  const enc = getZodiacEncyclopedia(sign.slug);
  const bestMatchNames = sign.bestMatches
    .slice(0, 3)
    .map((s) => getSignBySlug(s)?.fullNameAr)
    .filter(Boolean)
    .join(" و");

  const title = `${sign.fullNameAr}: الصفات، العيوب، التوافق ودليل الشخصية الكامل — ${BRAND_NAME_AR}`;
  const description = `${sign.fullNameAr} (${sign.dateRangeAr}): الموسوعة الشاملة لصفات وعيوب وطالع ${sign.nameAr}، القمر والزهرة، الغيرة والتوافق مع ${bestMatchNames}، مع ملخص طاقة اليوم.`;

  return {
    title: { absolute: title },
    description,
    keywords: getSignKeywordCluster(sign),
    alternates: {
      canonical: `${SITE_URL}/horoscope/${sign.slug}/`,
    },
    openGraph: {
      type: "article",
      locale: "ar_AR",
      url: `${SITE_URL}/horoscope/${sign.slug}/`,
      siteName: BRAND_NAME_AR,
      title,
      description,
      images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675, alt: `${sign.fullNameAr} — ${BRAND_NAME_AR}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover],
    },
  };
}

export default async function SignPortalPage({ params }: PageProps) {
  const { sign: slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) notFound();

  const pub = getPublishingWindow();
  const todayAll = ensureDailyHoroscopesForDate(pub.todayIso);
  const tomorrowAll = ensureDailyHoroscopesForDate(pub.tomorrowIso);
  const todayDaily = todayAll.find((h) => h.signSlug === sign.slug) || todayAll[0];
  const tomorrowDaily = tomorrowAll.find((h) => h.signSlug === sign.slug) || tomorrowAll[0];

  const periodic = getPeriodicForecasts(sign.slug);
  const enc = getZodiacEncyclopedia(sign.slug);
  const deep = getDeepSignGuide(sign.slug);
  const birthdayLinks = getSignBirthdayLinks(sign.slug);

  const paaFaqs = getSignPaaQuestions(sign, enc);
  const combinedFaqs = [
    ...paaFaqs,
    ...deep.extraFaqs,
    ...enc.comprehensiveFaqs,
  ];

  // Calculate actual Arabic word count from real rendered evergreen page content (no fabricated constants)
  const actualWordCount = countArabicWords(
    [
      sign.overviewAr,
      sign.loveProfileAr,
      sign.careerProfileAr,
      sign.manProfileAr,
      sign.womanProfileAr,
      ...sign.strengths,
      ...sign.challenges,
      enc.geoDefinitionAr,
      ...enc.deepPsychologyAr,
      ...enc.detailedStrengths.map((s) => `${s.title} ${s.detail}`),
      ...enc.detailedChallenges.map((c) => `${c.title} ${c.growthTip}`),
      ...enc.hiddenSecrets,
      ...enc.decans.map((d) => `${d.archetypeAr} ${d.descriptionAr}`),
      enc.manDossier.overviewAr,
      enc.manDossier.inLoveAr,
      enc.manDossier.howToAttractAr,
      enc.manDossier.whenAngryAr,
      enc.manDossier.idealPartnerAr,
      enc.womanDossier.overviewAr,
      enc.womanDossier.inLoveAr,
      enc.womanDossier.styleAndPresenceAr,
      enc.womanDossier.howToWinHerHeartAr,
      enc.womanDossier.dealBreakersAr,
      enc.childDossier.personalityAr,
      enc.childDossier.parentingGuideAr,
      enc.friendshipStyleAr,
      enc.moneyMindsetAr,
      deep.risingSignAr.firstImpression,
      deep.risingSignAr.innerVsOuter,
      deep.risingSignAr.careerAndSocial,
      deep.planetsInSignAr.moon,
      deep.planetsInSignAr.venus,
      deep.planetsInSignAr.mars,
      deep.planetsInSignAr.mercury,
      deep.relationshipPsychologyAr.jealousy,
      deep.relationshipPsychologyAr.silenceAndIgnoring,
      deep.relationshipPsychologyAr.reconciliation,
      deep.relationshipPsychologyAr.breakupAndReturn,
      deep.relationshipPsychologyAr.trustKeys,
      deep.deepTraitsAr.weaknessesHonest,
      deep.deepTraitsAr.whatTheyLove,
      deep.deepTraitsAr.whatTheyHate,
      deep.deepTraitsAr.monthsBreakdown,
      deep.deepTraitsAr.growthBlueprint,
      todayDaily.generalText,
      todayDaily.advice,
      ...combinedFaqs.map((f) => `${f.q} ${f.a}`),
    ].join(" ")
  );

  const EVERGREEN_UPDATED_ISO = "2026-12-31";
  const todayArticleUrl = `${SITE_URL}/daily-horoscopes/${sign.slug}/`;
  const signKeywords = getSignKeywordCluster(sign);
  const profileGraphSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...buildWebPageNode({
          url: `${SITE_URL}/horoscope/${sign.slug}/`,
          name: `${sign.fullNameAr}: الصفات، العيوب، التوافق ودليل الشخصية الكامل — ${BRAND_NAME_AR}`,
          description: enc.geoDefinitionAr,
          dateModified: EVERGREEN_UPDATED_ISO,
          mainEntityId: `${SITE_URL}/horoscope/${sign.slug}/#article`,
          speakableSelectors: ["h1", ".quick-answer-text", ".faq-q", ".faq-a"],
        }),
        significantLink: todayArticleUrl,
      },
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "موسوعة الأبراج", url: `${SITE_URL}/daily-horoscopes/` },
        { name: sign.fullNameAr, url: `${SITE_URL}/horoscope/${sign.slug}/` },
      ]),
      buildZodiacEntityNode(sign, enc),
      {
        "@type": "Article",
        "@id": `${SITE_URL}/horoscope/${sign.slug}/#article`,
        mainEntityOfPage: { "@id": `${SITE_URL}/horoscope/${sign.slug}/#webpage` },
        headline: `${sign.fullNameAr} — الدليل الشامل للصفات والعيوب والتوافق والشخصية`,
        description: enc.geoDefinitionAr,
        about: { "@id": `${SITE_URL}/horoscope/${sign.slug}/#entity` },
        image: `${SITE_URL}${ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover}`,
        datePublished: "2026-12-12",
        dateModified: EVERGREEN_UPDATED_ISO,
        wordCount: actualWordCount,
        inLanguage: "ar",
        keywords: signKeywords.join(", "),
        author: {
          "@type": "Person",
          name: "فريق تحرير موسوعة أبراج نت",
          jobTitle: "قسم تحليل الشخصيات والأدلة الثقافية للأبراج",
        },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      buildFaqNode(combinedFaqs),
    ],
  };

  const TOC_LINKS = [
    { id: "identity-facts", label: "البطاقة التعريفية" },
    { id: "psychology-traits", label: "المميزات والعيوب والأسرار" },
    { id: "gender-profiles", label: "الرجل والمرأة والطفل" },
    { id: "decans", label: "العشريات الثلاث" },
    { id: "love-relationships", label: "الحب والزواج والهدايا" },
    { id: "rising-planets", label: "الطالع والكواكب" },
    { id: "relationship-psychology", label: "الغيرة والمصالحة" },
    { id: "deep-guide-months", label: "الشهور والتطوير" },
    { id: "career-money", label: "العمل والمال والمهن" },
    { id: "wellness-balance", label: "التوازن وأسلوب الحياة" },
    { id: "celebrities", label: "مشاهير البرج" },
    { id: "daily-horoscope", label: "حظك اليوم والغد" },
    { id: "compatibility", label: "التوافق الـ 12" },
    { id: "birthdays", label: "مواليد أيام البرج" },
    { id: "faqs", label: "الأسئلة الشائعة" },
  ];

  const TRAIT_BARS = [
    { label: "القيادة والمبادرة", value: enc.traitMeters.leadership },
    { label: "الذكاء العاطفي", value: enc.traitMeters.emotionalIQ },
    { label: "الوفاء والإخلاص", value: enc.traitMeters.loyalty },
    { label: "الإبداع والخيال", value: enc.traitMeters.creativity },
    { label: "الطموح العملي", value: enc.traitMeters.ambition },
    { label: "الصبر والاتزان", value: enc.traitMeters.patience },
  ];

  return (
    <div id="sign-dossier-shell" className="container sign-dossier-shell" style={{ paddingBottom: "4.5rem" }}>
      <JsonLd data={profileGraphSchema} />
      <SignSegmentedNav
        signSlug={sign.slug}
        signFullNameAr={sign.fullNameAr}
        shareUrl={`${SITE_URL}/horoscope/${sign.slug}/`}
      />

      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/daily-horoscopes">موسوعة الأبراج</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>{sign.fullNameAr}</strong>
      </nav>

      {/* 1. COMPREHENSIVE ENCYCLOPEDIA DOSSIER HERO */}
      <section className="encyclopedia-hero-card">
        <div className="encyclopedia-hero-main">
          <div className="encyclopedia-glass-badge">
            <img
              src={assetPath(getZodiacGlassImage(sign.slug))}
              alt={`أيقونة ${sign.fullNameAr} الزجاجية ثلاثية الأبعاد`}
              className="encyclopedia-glass-img"
            />
          </div>

          <div style={{ flex: 1, minWidth: "250px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
              <span className="eyebrow" style={{ margin: 0 }}>
                <span className="eyebrow-rule" />
                الملف الموسوعي الشامل · {BRAND_NAME_AR} ({BRAND_DOMAIN})
              </span>
              <span className="zero-prediction-pill">
                <ShieldCheck size={13} />
                <span>دليل ثقافي وتحليلي شامل · 0% تنبؤات</span>
              </span>
            </div>

            <h1 className="font-serif encyclopedia-h1">
              {sign.fullNameAr} — الدليل الشامل للصفات والعيوب والتوافق والشخصية
            </h1>

            <p className="encyclopedia-motto">«{sign.mottoAr}»</p>

            <div className="encyclopedia-pill-row">
              <span className="tag-pill tag-pill-gold">
                <Calendar size={12} style={{ display: "inline", marginInlineEnd: "0.25rem" }} />
                {sign.dateRangeAr}
              </span>
              <span className="tag-pill">العنصر: {sign.element}</span>
              <span className="tag-pill">الطبيعة: {sign.modalityAr}</span>
              <span className="tag-pill">الحاكم الرمزي: {sign.rulingPlanetAr}</span>
              <span className="tag-pill">الحجر الكريم: {sign.gemstoneAr}</span>
              <span className="tag-pill">ملخص اليوم: {pub.activeHeadlineDateArabic}</span>
            </div>
          </div>
        </div>

        {/* Live-Date Hero Call-To-Action Bar -> Routes straight to Today's Freshly Published Sign Article */}
        <SignHeroDailyActions
          signSlug={sign.slug}
          signFullNameAr={sign.fullNameAr}
          initialTodayIso={pub.todayIso}
          initialTomorrowIso={pub.tomorrowIso}
          initialTodayArabic={pub.todayArabic}
          initialTomorrowArabic={pub.tomorrowArabic}
          initialIsTomorrowPublished={pub.isTomorrowPublished}
        />

        {/* Front-Loaded GEO Direct Answer Box (50–65 words for Google AI Overviews & AI Mode) */}
        <div className="quick-answer-box" style={{ marginTop: "1.35rem", marginBottom: 0 }}>
          <span className="quick-answer-label">
            <BookOpen size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
            ما هو {sign.fullNameAr} وما أبرز تفاصيله؟ (التعريف الموسوعي السريع)
          </span>
          <p className="quick-answer-text">{enc.geoDefinitionAr}</p>
        </div>
      </section>

      {/* Sticky Quick-Jump Table of Contents */}
      <nav className="encyclopedia-toc" aria-label={`فهرس ملف ${sign.fullNameAr} الشامل`}>
        {TOC_LINKS.map((item) => (
          <a key={item.id} href={`#${item.id}`} className="encyclopedia-toc-link">
            {item.label}
          </a>
        ))}
      </nav>

      {/* 2. COMPLETE STRUCTURED IDENTITY TABLE + 6 PERSONALITY INDEX METERS */}
      <section id="identity-facts" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-rule" />
              البطاقة التعريفية والهوية الكاملة
            </span>
            <h2 className="section-title">البيانات الأساسية والرموز الثقافية لـ {sign.fullNameAr}</h2>
          </div>
        </div>

        <div className="editorial-split-2">
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)", marginBottom: "0.85rem" }}>
              جدول الهوية الشامل لـ {sign.fullNameAr}
            </h3>
            <div className="encyclopedia-table-wrap">
              <table className="encyclopedia-table">
                <tbody>
                  <tr>
                    <th>الاسم العربي والإنجليزي</th>
                    <td>{sign.fullNameAr} — {sign.nameEn}</td>
                  </tr>
                  <tr>
                    <th>الترتيب في دائرة الأبراج</th>
                    <td>{enc.orderNumberAr}</td>
                  </tr>
                  <tr>
                    <th>تاريخ الميلاد الدقيق</th>
                    <td>{sign.dateRangeAr}</td>
                  </tr>
                  <tr>
                    <th>العنصر والطبيعة</th>
                    <td>{sign.element} · {sign.modalityAr}</td>
                  </tr>
                  <tr>
                    <th>الكوكب الحاكم الرمزي</th>
                    <td>{sign.rulingPlanetAr}</td>
                  </tr>
                  <tr>
                    <th>البرج المقابل (المكمّل)</th>
                    <td>
                      <Link href={`/horoscope/${enc.oppositeSignSlug}`} style={{ color: "var(--gold)", fontWeight: 700 }}>
                        {enc.oppositeSignNameAr} ←
                      </Link>
                    </td>
                  </tr>
                  <tr>
                    <th>الاستقطاب الطاقي</th>
                    <td>{enc.polarityAr}</td>
                  </tr>
                  <tr>
                    <th>الحجر الكريم والمعدن</th>
                    <td>{sign.gemstoneAr} · {enc.metalAr}</td>
                  </tr>
                  <tr>
                    <th>الألوان المفضلة</th>
                    <td>{sign.colorAr}</td>
                  </tr>
                  <tr>
                    <th>الأرقام المميزة واليوم</th>
                    <td>{enc.luckyNumbers.join(" · ")} — يوم {sign.luckyDayAr}</td>
                  </tr>
                  <tr>
                    <th>الزهرة والارتباط الثقافي</th>
                    <td>{enc.flowerAr} · {enc.bodyAssociationAr}</td>
                  </tr>
                  <tr>
                    <th>الكلمة المفتاحية</th>
                    <td><strong>«{enc.keywordAr}»</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
            <div>
              <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)", marginBottom: "0.5rem" }}>
                مؤشرات شخصية {sign.fullNameAr} الستة
              </h3>
              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", marginBottom: "1.15rem" }}>
                قراءة تحليلية ثقافية تبرز نقاط التميز الفطرية لدى مواليد {sign.fullNameAr} في القيادة والعاطفة والإبداع والعمل.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
                {TRAIT_BARS.map((bar) => (
                  <div key={bar.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", marginBottom: "0.35rem" }}>
                      <strong>{bar.label}</strong>
                      <strong style={{ color: "var(--gold)" }}>{bar.value}%</strong>
                    </div>
                    <div className="metric-bar-track" style={{ height: "8px", borderRadius: "9999px", overflow: "hidden" }}>
                      <div className="metric-bar-fill" style={{ width: `${bar.value}%`, borderRadius: "9999px" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="encyclopedia-subcard" style={{ marginTop: "1.35rem" }}>
              <span className="eyebrow" style={{ marginBottom: "0.45rem" }}>
                <Compass size={14} /> التحليل النفسي العميق
              </span>
              {enc.deepPsychologyAr.map((para, idx) => (
                <p key={idx} style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85, marginBottom: idx === 0 ? "0.65rem" : 0 }}>
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. DETAILED STRENGTHS (8), CHALLENGES + GROWTH (6), & HIDDEN SECRETS (7) */}
      <section id="psychology-traits" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-rule" />
              موسوعة الطباع · الصفات والمميزات والعيوب والأسرار
            </span>
            <h2 className="section-title">مميزات وعيوب وأسرار شخصية {sign.fullNameAr} بالتفصيل</h2>
          </div>
        </div>

        <div className="editorial-split-3">
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)" }}>
              أبرز 8 مميزات ونقاط قوة
            </h3>
            <ul className="encyclopedia-detail-list">
              {enc.detailedStrengths.map((st) => (
                <li key={st.title}>
                  <strong>{st.title}:</strong> {st.detail}
                </li>
              ))}
            </ul>
          </div>

          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)" }}>
              العيوب والتحديات وكيفية تطويرها
            </h3>
            <ul className="encyclopedia-detail-list">
              {enc.detailedChallenges.map((ch) => (
                <li key={ch.title}>
                  <strong>{ch.title}:</strong> {ch.growthTip}
                </li>
              ))}
            </ul>
          </div>

          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)" }}>
              أسرار خفية لا يعرفها الكثيرون عن {sign.fullNameAr}
            </h3>
            <ul className="encyclopedia-detail-list">
              {enc.hiddenSecrets.map((sec) => (
                <li key={sec}>{sec}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. DEDICATED MAN / WOMAN / CHILD PROFILES (HIGH-VOLUME ARABIC SEO PILLARS) */}
      <section id="gender-profiles" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Users size={14} /> ملفات الشخصية التفصيلية
            </span>
            <h2 className="section-title">رجل {sign.fullNameAr} وامرأة {sign.fullNameAr} وطفل {sign.fullNameAr}</h2>
          </div>
        </div>

        <div className="editorial-split-3">
          {/* Man Dossier */}
          <div className="editorial-pane">
            <span className="eyebrow">
              <User size={14} /> ملف الرجل
            </span>
            <h3 className="font-serif" style={{ fontSize: "1.35rem", color: "var(--gold)" }}>
              صفات رجل {sign.fullNameAr} بالتفصيل
            </h3>
            <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>{enc.manDossier.overviewAr}</p>
            <div className="encyclopedia-kv">
              <strong>كيف تجذبين رجل {sign.nameAr}؟</strong>
              <p>{enc.manDossier.howToAttractAr}</p>
            </div>
            <div className="encyclopedia-kv">
              <strong>كيف تتعاملين معه وقت الغضب؟</strong>
              <p>{enc.manDossier.whenAngryAr}</p>
            </div>
            <div className="encyclopedia-kv">
              <strong>الشريكة المثالية له:</strong>
              <p>{enc.manDossier.idealPartnerAr}</p>
            </div>
          </div>

          {/* Woman Dossier */}
          <div className="editorial-pane">
            <span className="eyebrow">
              <Heart size={14} /> ملف المرأة
            </span>
            <h3 className="font-serif" style={{ fontSize: "1.35rem", color: "var(--gold)" }}>
              صفات امرأة وأنثى {sign.fullNameAr}
            </h3>
            <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>{enc.womanDossier.overviewAr}</p>
            <div className="encyclopedia-kv">
              <strong>أناقتها وحضورها:</strong>
              <p>{enc.womanDossier.styleAndPresenceAr}</p>
            </div>
            <div className="encyclopedia-kv">
              <strong>مفاتيح كسب قلبها:</strong>
              <p>{enc.womanDossier.howToWinHerHeartAr}</p>
            </div>
            <div className="encyclopedia-kv">
              <strong>ما لا تتسامح معه أبداً:</strong>
              <p>{enc.womanDossier.dealBreakersAr}</p>
            </div>
          </div>

          {/* Child Dossier */}
          <div className="editorial-pane">
            <span className="eyebrow">
              <Sun size={14} /> ملف الطفل والتربية
            </span>
            <h3 className="font-serif" style={{ fontSize: "1.35rem", color: "var(--gold)" }}>
              صفات طفل {sign.fullNameAr} وكيفية تربيته
            </h3>
            <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>{enc.childDossier.personalityAr}</p>
            <div className="encyclopedia-kv">
              <strong>دليل التربية الذكي للوالدين:</strong>
              <p>{enc.childDossier.parentingGuideAr}</p>
            </div>
            <div className="encyclopedia-kv">
              <strong>أفضل الأنشطة لتنمية مواهبه:</strong>
              <ul style={{ paddingInlineStart: "1.15rem", marginTop: "0.35rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                {enc.childDossier.idealActivitiesAr.map((act) => (
                  <li key={act}>{act}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. THE 3 DECANS OF THE SIGN */}
      <section id="decans" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Layers size={14} /> التقسيم الفلكي الدقيق · العشريات الثلاث
            </span>
            <h2 className="section-title">الفرق بين العشرية الأولى والثانية والثالثة في {sign.fullNameAr}</h2>
          </div>
        </div>

        <div className="editorial-split-3">
          {enc.decans.map((dec) => (
            <div key={dec.numberAr} className="editorial-pane">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span className="tag-pill tag-pill-gold">{dec.numberAr}</span>
                <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>{dec.dateRangeAr}</span>
              </div>
              <h3 className="font-serif" style={{ fontSize: "1.3rem", marginTop: "0.65rem" }}>
                {dec.archetypeAr}
              </h3>
              <div style={{ fontSize: "0.82rem", color: "var(--gold)", marginBottom: "0.5rem" }}>
                التأثير الرمزي الفرعي: {dec.subRulerAr}
              </div>
              <p style={{ fontSize: "0.91rem", color: "var(--ink-secondary)", lineHeight: 1.85, margin: 0 }}>
                {dec.descriptionAr}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. LOVE, SIGNS OF LOVE, MARRIAGE, FRIENDSHIP, FAMILY & BEST GIFTS */}
      <section id="love-relationships" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Heart size={14} /> العاطفة والزواج والعلاقات الاجتماعية
            </span>
            <h2 className="section-title">{sign.fullNameAr} في الحب والزواج والصداقة وأفضل الهدايا</h2>
          </div>
        </div>

        <div className="editorial-split-2">
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.32rem", color: "var(--gold)" }}>
              علامات وقوع {sign.fullNameAr} في الحب
            </h3>
            <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>{sign.loveProfileAr}</p>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem", marginTop: "0.65rem" }}>
              {enc.signsOfLove.map((item) => (
                <li key={item} style={{ display: "flex", alignItems: "flex-start", gap: "0.55rem", fontSize: "0.91rem", color: "var(--ink-secondary)" }}>
                  <CheckCircle2 size={17} style={{ color: "var(--gold)", flexShrink: 0, marginTop: "0.2rem" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="editorial-pane" style={{ gap: "1rem" }}>
            <div className="encyclopedia-kv">
              <strong style={{ color: "var(--gold)" }}>في الزواج وتكوين الأسرة:</strong>
              <p>{enc.marriageStyleAr}</p>
            </div>
            <div className="encyclopedia-kv">
              <strong style={{ color: "var(--gold)" }}>في الصداقة والوفاء:</strong>
              <p>{enc.friendshipStyleAr}</p>
            </div>
            <div className="encyclopedia-kv">
              <strong style={{ color: "var(--gold)" }}>داخل العائلة وصلة الرحم:</strong>
              <p>{enc.familyStyleAr}</p>
            </div>
            <div className="encyclopedia-subcard">
              <strong style={{ color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.35rem", marginBottom: "0.45rem" }}>
                <Gift size={15} /> أفضل 5 هدايا يعشقها مولود {sign.fullNameAr}:
              </strong>
              <ul style={{ paddingInlineStart: "1.15rem", display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                {enc.bestGifts.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CAREER, MONEY & TOP 6 BEST PROFESSIONS */}
      <section id="career-money" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Briefcase size={14} /> النجاح المهني والعقلية المالية
            </span>
            <h2 className="section-title">العمل والمال وأفضل 6 مهن لمواليد {sign.fullNameAr}</h2>
          </div>
        </div>

        <div className="editorial-split-2">
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)" }}>
              أسلوب {sign.fullNameAr} في العمل والقيادة
            </h3>
            <p style={{ fontSize: "0.93rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>{enc.workStyleAr}</p>
            <div className="encyclopedia-subcard" style={{ marginTop: "0.75rem" }}>
              <strong style={{ color: "var(--gold)", display: "inline-flex", alignItems: "center", gap: "0.35rem", marginBottom: "0.4rem" }}>
                <Wallet size={15} /> عقلية المال والادخار:
              </strong>
              <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.8, margin: 0 }}>{enc.moneyMindsetAr}</p>
            </div>
          </div>

          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.3rem", color: "var(--gold)", marginBottom: "0.75rem" }}>
              أفضل 6 وظائف ومجالات يتألق فيها
            </h3>
            <div className="encyclopedia-professions-grid">
              {enc.bestProfessions.map((prof) => (
                <div key={prof.fieldAr} className="encyclopedia-mini-card">
                  <strong style={{ color: "var(--ink-primary)", fontSize: "0.92rem", display: "block", marginBottom: "0.25rem" }}>
                    {prof.fieldAr}
                  </strong>
                  <span style={{ fontSize: "0.82rem", color: "var(--ink-secondary)", lineHeight: 1.6 }}>{prof.whyAr}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. LIFESTYLE, STRESS MANAGEMENT & RECHARGE RITUALS */}
      <section id="wellness-balance" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Sun size={14} /> التوازن النفسي وأسلوب الحياة
            </span>
            <h2 className="section-title">مصادر التوتر وكيف يستعيد {sign.fullNameAr} طاقته الإيجابية</h2>
          </div>
        </div>

        <div className="editorial-split-3">
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.25rem", color: "var(--gold)" }}>ما الذي يرهق {sign.nameAr}؟</h3>
            <ul className="encyclopedia-detail-list">
              {enc.stressTriggers.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.25rem", color: "var(--gold)" }}>عادات يومية لشحن الطاقة والصفاء</h3>
            <ul className="encyclopedia-detail-list">
              {enc.rechargeRituals.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>

          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.25rem", color: "var(--gold)" }}>الهوايات والرياضات المثالية</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", marginTop: "0.5rem" }}>
              {enc.idealHobbies.map((h) => (
                <span key={h} className="tag-pill tag-pill-gold" style={{ fontSize: "0.85rem", padding: "0.45rem 0.9rem" }}>
                  {h}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. FAMOUS ARAB & GLOBAL CELEBRITIES OF THIS SIGN */}
      <section id="celebrities" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Award size={14} /> شخصيات بارزة من نفس البرج
            </span>
            <h2 className="section-title">أشهر مشاهير {sign.fullNameAr} العرب والعالميين</h2>
          </div>
        </div>

        <div className="hairline-grid-4">
          {enc.famousPeople.map((person) => (
            <div key={person.nameAr} className="hairline-cell" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span className="celebrity-star-badge" aria-hidden="true">
                <Star size={15} />
              </span>
              <div>
                <strong className="font-serif" style={{ fontSize: "1.08rem", display: "block" }}>{person.nameAr}</strong>
                <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>{person.roleAr}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 10. CONCISE DAILY SUMMARY CARD + LINK TO DEDICATED DAILY HOROSCOPE PAGE + PERIODIC GUIDES */}
      <section id="daily-horoscope" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-rule" />
              ملخص طاقة اليوم · {BRAND_NAME_AR}
            </span>
            <h2 className="section-title">نظرة سريعة على يوم {sign.fullNameAr} والتوقعات الدورية</h2>
          </div>
          <Link href={`/daily-horoscopes/${sign.slug}`} className="btn-outline btn-sm">
            <span>صفحة حظك اليوم الكاملة</span>
            <ArrowLeft size={14} />
          </Link>
        </div>

        <SignDailySummaryCard
          sign={sign}
          initialTodayDaily={todayDaily}
          initialTomorrowDaily={tomorrowDaily}
          initialDateIso={pub.activeHeadlineDateIso}
          initialIsTomorrow={pub.isTomorrowPublished}
        />

        {/* Periodic Self-Development Guides: Weekly / Monthly / Yearly */}
        <div className="editorial-split-3" style={{ marginTop: "1.5rem" }}>
          {(["weekly", "monthly", "yearly"] as const).map((period) => (
            <div key={period} className="editorial-pane">
              <span className="eyebrow">{periodic[period].timeframeAr}</span>
              <h3 className="font-serif" style={{ fontSize: "1.28rem" }}>{periodic[period].titleAr}</h3>
              <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{periodic[period].summaryAr}</p>
              <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
                <strong style={{ color: "var(--gold)" }}>العمل والمال: </strong>
                {periodic[period].careerAr}
              </p>
              <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
                <strong style={{ color: "var(--gold)" }}>العاطفة: </strong>
                {periodic[period].loveAr}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Native Ad #2 (Middle of Sign Encyclopedia Page) */}
      <div className="native-ad-page-band">
        <NativeAdSlot slotKey="page-mid" size="small" />
      </div>

      {/* 11. ALL 12 COMPATIBILITY LINKS WITH 3D GLASS MEDALLIONS */}
      <section id="compatibility" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">روابط التوافق التفصيلية</span>
            <h2 className="section-title">توافق {sign.fullNameAr} مع جميع الأبراج الـ 12 في الحب والزواج</h2>
          </div>
        </div>

        <div className="aeo-table-wrap">
          <table className="aeo-table">
            <caption>
              جدول نسب توافق {sign.fullNameAr} مع جميع الأبراج الـ 12 في الحب والزواج والعمل
            </caption>
            <thead>
              <tr>
                <th scope="col">البرج الشريك</th>
                <th scope="col">التوافق العام</th>
                <th scope="col">الحب</th>
                <th scope="col">الزواج</th>
                <th scope="col">العمل</th>
                <th scope="col">درجة الانسجام</th>
                <th scope="col">التقرير التفصيلي</th>
              </tr>
            </thead>
            <tbody>
              {ZODIAC_SIGNS.map((other) => {
                const rep = getCompatibilityReport(sign.slug, other.slug);
                if (!rep) return null;
                return (
                  <tr key={`row-${other.slug}`}>
                    <td>
                      <Link href={`/compatibility/${sign.slug}-${other.slug}`} className="aeo-table-link">
                        <span aria-hidden="true">{other.symbol}</span> {other.fullNameAr}
                      </Link>
                    </td>
                    <td>
                      <span className="aeo-score-pill">{rep.overallScore}%</span>
                    </td>
                    <td>{rep.loveScore}%</td>
                    <td>{rep.marriageScore}%</td>
                    <td>{rep.workScore}%</td>
                    <td>{rep.harmonyTitleAr}</td>
                    <td>
                      <Link href={`/compatibility/${sign.slug}-${other.slug}`} className="aeo-table-link">
                        اقرأ التقرير ←
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="ios-compat-list">
          {ZODIAC_SIGNS.map((other) => {
            const rep = getCompatibilityReport(sign.slug, other.slug);
            if (!rep) return null;
            const score = rep.overallScore;
            const isHigh = score >= 85;
            const r = 20;
            const c = 2 * Math.PI * r;
            const offset = c - (score / 100) * c;
            return (
              <Link
                key={other.slug}
                href={`/compatibility/${sign.slug}-${other.slug}`}
                className="ios-compat-row"
              >
                <div className="ios-compat-info">
                  <div className="ios-compat-head">
                    <ZodiacIcon slug={other.slug} size={21} variant="badge" />
                    <div>
                      <strong className="font-serif ios-compat-name">{other.fullNameAr}</strong>
                      <span className="ios-compat-subtitle">{rep.harmonyTitleAr}</span>
                    </div>
                  </div>
                  <div className="ios-compat-bar-track" aria-hidden="true">
                    <div
                      className={`ios-compat-bar-fill${isHigh ? " is-emerald" : " is-gold"}`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
                <div className="ios-compat-ring" aria-label={`نسبة التوافق ${score}%`}>
                  <svg width="50" height="50" viewBox="0 0 50 50" aria-hidden="true">
                    <circle cx="25" cy="25" r={r} fill="none" stroke="var(--hairline-strong)" strokeOpacity="0.45" strokeWidth="4" />
                    <circle
                      cx="25"
                      cy="25"
                      r={r}
                      fill="none"
                      stroke={isHigh ? "var(--emerald, #4b9c75)" : "var(--gold, #d4af6a)"}
                      strokeWidth="4"
                      strokeDasharray={c}
                      strokeDashoffset={offset}
                      strokeLinecap="round"
                      transform="rotate(-90 25 25)"
                    />
                    <text
                      x="25"
                      y="25.5"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="var(--ink-primary)"
                      fontSize="11"
                      fontWeight="800"
                    >
                      {score}%
                    </text>
                  </svg>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 12. ALL 30–31 DAILY BIRTHDAY PROFILES BELONGING TO THIS SIGN (MASSIVE INTERNAL SEO LINKING) */}
      <section id="birthdays" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Calendar size={14} /> موسوعة أيام الميلاد الخاصة بـ {sign.fullNameAr}
            </span>
            <h2 className="section-title">تحليل شخصية مواليد كل يوم من أيام {sign.fullNameAr}</h2>
          </div>
        </div>

        <div className="birthday-chips-grid">
          {birthdayLinks.map((b) => (
            <Link key={b.mmdd} href={`/birthdays/${b.mmdd}`} className="birthday-day-chip">
              <span>مواليد {b.labelAr}</span>
              <ArrowLeft size={12} />
            </Link>
          ))}
        </div>
      </section>

      {/* 12B. RISING SIGN (ASCENDANT) & PLANETARY PLACEMENTS IN THIS SIGN */}
      <section id="rising-planets" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Compass size={14} /> البرج الطالع ومواقع الكواكب في {sign.fullNameAr}
            </span>
            <h2 className="section-title">{deep.risingSignAr.heading}</h2>
          </div>
          <Link href="/birth-chart" className="btn-outline btn-sm">
            <span>احسب طالعك وخريطتك 360°</span>
            <ArrowLeft size={14} />
          </Link>
        </div>

        <div className="editorial-split-3" style={{ marginBottom: "1.25rem" }}>
          <div className="editorial-pane">
            <span className="eyebrow">الانطباع الأول والملامح</span>
            <h3 className="font-serif" style={{ fontSize: "1.18rem" }}>كيف يراك الناس عند طالع {sign.nameAr}؟</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.risingSignAr.firstImpression}
            </p>
          </div>
          <div className="editorial-pane">
            <span className="eyebrow">الشخصية الداخلية والظاهرة</span>
            <h3 className="font-serif" style={{ fontSize: "1.18rem" }}>الفرق بين شمس وطالع {sign.fullNameAr}</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.risingSignAr.innerVsOuter}
            </p>
          </div>
          <div className="editorial-pane">
            <span className="eyebrow">المسار المهني والاجتماعي</span>
            <h3 className="font-serif" style={{ fontSize: "1.18rem" }}>طالع {sign.nameAr} في العمل والمجتمع</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.risingSignAr.careerAndSocial}
            </p>
          </div>
        </div>

        <div className="editorial-split-2">
          <div className="editorial-pane">
            <span className="eyebrow">التموضع العاطفي والوجداني</span>
            <h3 className="font-serif" style={{ fontSize: "1.18rem" }}>القمر في {sign.fullNameAr}</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.planetsInSignAr.moon}
            </p>
            <h3 className="font-serif" style={{ fontSize: "1.18rem", marginTop: "1rem" }}>الزهرة في {sign.fullNameAr}</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.planetsInSignAr.venus}
            </p>
          </div>
          <div className="editorial-pane">
            <span className="eyebrow">الطاقة والتفكير والتواصل</span>
            <h3 className="font-serif" style={{ fontSize: "1.18rem" }}>المريخ في {sign.fullNameAr}</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.planetsInSignAr.mars}
            </p>
            <h3 className="font-serif" style={{ fontSize: "1.18rem", marginTop: "1rem" }}>عطارد في {sign.fullNameAr}</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.planetsInSignAr.mercury}
            </p>
          </div>
        </div>
      </section>

      {/* 12C. RELATIONSHIP PSYCHOLOGY: JEALOUSY, SILENCE, RECONCILIATION & BREAKUP */}
      <section id="relationship-psychology" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Heart size={14} /> سيكولوجية العلاقات العميقة لـ {sign.fullNameAr}
            </span>
            <h2 className="section-title">
              {sign.fullNameAr} والغيرة، التجاهل، المصالحة والفراق — الدليل العملي الكامل
            </h2>
          </div>
        </div>

        <div className="editorial-split-2" style={{ marginBottom: "1.2rem" }}>
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.18rem", color: "var(--gold)" }}>
              كيف يغار {sign.fullNameAr} وكيف تطمئنه؟
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.relationshipPsychologyAr.jealousy}
            </p>
            <h3 className="font-serif" style={{ fontSize: "1.18rem", color: "var(--gold)", marginTop: "1rem" }}>
              لماذا يصمت أو يتجاهل {sign.fullNameAr} فجأة؟
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.relationshipPsychologyAr.silenceAndIgnoring}
            </p>
          </div>

          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.18rem", color: "var(--gold)" }}>
              كيف تصالح {sign.fullNameAr} بعد الخلاف؟
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.relationshipPsychologyAr.reconciliation}
            </p>
            <h3 className="font-serif" style={{ fontSize: "1.18rem", color: "var(--gold)", marginTop: "1rem" }}>
              {sign.fullNameAr} بعد الانفصال والفراق — هل يعود؟
            </h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.relationshipPsychologyAr.breakupAndReturn}
            </p>
          </div>
        </div>

        <div className="quick-answer-box" style={{ marginBottom: 0 }}>
          <span className="quick-answer-label">
            <CheckCircle2 size={13} style={{ display: "inline", marginInlineEnd: "0.3rem" }} />
            كيف تكسب ثقة {sign.fullNameAr} للأبد؟
          </span>
          <p className="quick-answer-text">{deep.relationshipPsychologyAr.trustKeys}</p>
        </div>
      </section>

      {/* 12D. WEAKNESSES, LIKES/DISLIKES, BIRTH MONTHS & GROWTH BLUEPRINT */}
      <section id="deep-guide-months" className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">
              <Star size={14} /> دليل الفهم الشامل ومواليد الشهور
            </span>
            <h2 className="section-title">
              نقاط ضعف {sign.fullNameAr}، ما يحبه ويكرهه، وفروق مواليد الشهور
            </h2>
          </div>
        </div>

        <div className="editorial-split-3" style={{ marginBottom: "1.2rem" }}>
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.14rem" }}>نقاط ضعف {sign.fullNameAr} بصراحة</h3>
            <p style={{ fontSize: "0.89rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.deepTraitsAr.weaknessesHonest}
            </p>
          </div>
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.14rem" }}>ما يحبه {sign.fullNameAr}</h3>
            <p style={{ fontSize: "0.89rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.deepTraitsAr.whatTheyLove}
            </p>
          </div>
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.14rem" }}>ما يكرهه {sign.fullNameAr} بشدة</h3>
            <p style={{ fontSize: "0.89rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.deepTraitsAr.whatTheyHate}
            </p>
          </div>
        </div>

        <div className="editorial-split-2">
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.16rem" }}>مواليد شهور {sign.fullNameAr} والفروق الدقيقة</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.deepTraitsAr.monthsBreakdown}
            </p>
          </div>
          <div className="editorial-pane">
            <h3 className="font-serif" style={{ fontSize: "1.16rem" }}>خارطة التطور الشخصي لـ {sign.fullNameAr}</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.85 }}>
              {deep.deepTraitsAr.growthBlueprint}
            </p>
          </div>
        </div>
      </section>

      {/* 13. COMPREHENSIVE 18-QUESTION GOOGLE FAQ SECTION */}
      <section id="faqs" className="encyclopedia-section" style={{ maxWidth: "920px" }}>
        <span className="eyebrow">الأسئلة الأكثر بحثاً في جوجل عن {sign.fullNameAr}</span>
        <h2 className="section-title" style={{ marginBottom: "1.25rem" }}>
          إجابات شاملة حول كل ما يخص {sign.fullNameAr}
        </h2>
        {combinedFaqs.map((f) => (
          <div key={f.q} className="faq-item">
            <h3 className="faq-q">{f.q}</h3>
            <p className="faq-a">{f.a}</p>
          </div>
        ))}
      </section>

      {/* 14. QUICK SWITCHER TO OTHER 11 COMPREHENSIVE SIGN ENCYCLOPEDIA FILES */}
      <section className="encyclopedia-section">
        <div className="section-header-bar">
          <div>
            <span className="eyebrow">تصفّح باقي ملفات الأبراج الشاملة</span>
            <h2 className="section-title">ملفات الأبراج الاثني عشر في موسوعة أبراج</h2>
          </div>
        </div>
        <div className="other-signs-ribbon">
          {ZODIAC_SIGNS.map((s) => (
            <Link
              key={s.slug}
              href={`/horoscope/${s.slug}`}
              className={`other-sign-pill${s.slug === sign.slug ? " active" : ""}`}
            >
              <img
                src={assetPath(getZodiacGlassImage(s.slug))}
                alt={s.fullNameAr}
                style={{ width: "30px", height: "30px", borderRadius: "50%", objectFit: "contain" }}
              />
              <span>{s.fullNameAr}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
