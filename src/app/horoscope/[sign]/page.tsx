import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ZODIAC_SIGNS, getPeriodicForecasts, getSignBySlug } from "@/data/zodiac";
import { getArabicDates } from "@/lib/astronomy";
import { ensureDailyHoroscopesForDate } from "@/lib/db";
import { JsonLd } from "@/components/JsonLd";
import { BookmarkButton } from "@/components/BookmarkButton";

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ sign: s.slug }));
}

type PageProps = { params: Promise<{ sign: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { sign: slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) return { title: "البرج غير موجود" };
  const dates = getArabicDates();

  return {
    title: `${sign.fullNameAr} حظك اليوم ${dates.gregorian} — التوقعات والصفات والتوافق`,
    description: `توقعات ${sign.fullNameAr} اليوم مهنياً وعاطفياً ومالياً وصحياً، بالإضافة للتوقعات الأسبوعية والشهرية والسنوية، صفات رجل وامرأة ${sign.nameAr}، وتوافق ${sign.fullNameAr} مع باقي الأبراج.`,
  };
}

export default async function SignPortalPage({ params }: PageProps) {
  const { sign: slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) notFound();

  const dates = getArabicDates();
  const allDaily = ensureDailyHoroscopesForDate(dates.iso);
  const daily = allDaily.find((h) => h.signSlug === sign.slug) || allDaily[0];
  const periodic = getPeriodicForecasts(sign.slug);

  const faqs = [
    {
      q: `ما هي تواريخ مواليد ${sign.fullNameAr} وما عنصره الفلكي؟`,
      a: `يمتد ${sign.fullNameAr} خلال الفترة (${sign.dateRangeAr})، وهو برج ${sign.element} يحكمه كوكب ${sign.rulingPlanetAr} وحجره الكريم ${sign.gemstoneAr}.`,
    },
    {
      q: `ما هي أكثر الأبراج توافقاً مع ${sign.fullNameAr} في الحب والزواج؟`,
      a: `يحقق ${sign.fullNameAr} أعلى درجات التناغم العاطفي مع: ${sign.bestMatches
        .map((m) => getSignBySlug(m)?.fullNameAr)
        .filter(Boolean)
        .join("، ")}.`,
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${sign.fullNameAr} حظك اليوم ${dates.gregorian}`,
    description: daily.generalText,
    datePublished: dates.iso,
    dateModified: dates.iso,
    inLanguage: "ar",
    author: { "@type": "Person", name: "سلمى الشهابي", jobTitle: "محررة الشؤون الفلكية" },
    publisher: { "@type": "Organization", name: "أبراج — Abrag" },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={schema} />
      <JsonLd data={faqSchema} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
        <nav className="breadcrumbs" aria-label="مسار التنقل">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span>الأبراج اليومية</span>
          <span>/</span>
          <strong style={{ color: "var(--gold)" }}>{sign.fullNameAr}</strong>
        </nav>
        <BookmarkButton href={`/horoscope/${sign.slug}`} title={`${sign.fullNameAr} — حظك اليوم وصفاته`} category="بوابة برج" />
      </div>

      {/* SEO-GEO Front-Loaded Self-Contained Quick Answer Block */}
      <div className="quick-answer-box">
        <span className="quick-answer-label">الخلاصة السريعة · {sign.fullNameAr} ({dates.gregorian})</span>
        <p className="quick-answer-text">
          يمتد <strong>{sign.fullNameAr}</strong> من {sign.dateRangeAr} وهو برج {sign.element} يحكمه كوكب {sign.rulingPlanetAr}. في توقعات اليوم: «{daily.headline}» — بنسب طاقة تبلغ {daily.scoreCareer}% في المهنة، {daily.scoreLove}% في العاطفة، و{daily.scoreMoney}% في المال، مع رقم حظ {daily.luckyNumber} ولون {daily.luckyColor}.
        </p>
      </div>

      {/* Hero Dossier Header */}
      <div className="editorial-split-2" style={{ borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
        <div className="editorial-pane">
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            بوابة البرج الشاملة · {dates.gregorian}
          </span>
          <h1 className="font-serif" style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)", lineHeight: 1.15 }}>
            {sign.symbol} {sign.fullNameAr} — حظك اليوم
          </h1>
          <p className="forecast-headline">«{daily.headline}»</p>
          <p className="forecast-copy">{daily.generalText}</p>
          <blockquote className="advice-quote">
            <strong style={{ color: "var(--gold)", display: "block", fontSize: "0.82rem" }}>شعار البرج</strong>
            {sign.mottoAr}
          </blockquote>
        </div>

        <div className="editorial-pane" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.85rem" }}>
            <div style={{ padding: "0.9rem", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>التاريخ الفلكي</div>
              <strong style={{ color: "var(--gold)" }}>{sign.dateRangeAr}</strong>
            </div>
            <div style={{ padding: "0.9rem", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>العنصر والكوكب الحاكم</div>
              <strong>{sign.element} · {sign.rulingPlanetAr}</strong>
            </div>
            <div style={{ padding: "0.9rem", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>الحجر الكريم ويوم الحظ</div>
              <strong>{sign.gemstoneAr} · {sign.luckyDayAr}</strong>
            </div>
            <div style={{ padding: "0.9rem", border: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>رقم ولون اليوم</div>
              <strong style={{ color: "var(--gold)" }}>{daily.luckyNumber} · {daily.luckyColor}</strong>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            {[
              { label: "المهنة والأعمال", v: daily.scoreCareer },
              { label: "الحب والعاطفة", v: daily.scoreLove },
              { label: "المال والاستثمار", v: daily.scoreMoney },
              { label: "الصحة والطاقة", v: daily.scoreHealth },
            ].map((m) => (
              <div key={m.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginBottom: "0.25rem" }}>
                  <span>{m.label}</span>
                  <strong style={{ color: "var(--gold)" }}>{m.v}%</strong>
                </div>
                <div className="metric-bar-track">
                  <div className="metric-bar-fill" style={{ width: `${m.v}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Daily Aspects Grid */}
      <div className="hairline-grid-4" style={{ marginTop: "2rem" }}>
        <div className="hairline-cell">
          <span className="eyebrow">على الصعيد المهني</span>
          <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)" }}>{daily.careerText}</p>
        </div>
        <div className="hairline-cell">
          <span className="eyebrow">على الصعيد العاطفي</span>
          <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)" }}>{daily.loveText}</p>
        </div>
        <div className="hairline-cell">
          <span className="eyebrow">على الصعيد المالي</span>
          <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)" }}>{daily.moneyText}</p>
        </div>
        <div className="hairline-cell">
          <span className="eyebrow">على الصعيد الصحي</span>
          <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)" }}>{daily.healthText}</p>
        </div>
      </div>

      {/* Periodic Forecasts: Weekly / Monthly / Yearly */}
      <div className="section-header-bar" style={{ marginTop: "1rem" }}>
        <div>
          <span className="eyebrow">التوقعات الدورية</span>
          <h2 className="section-title">التوقعات الأسبوعية والشهرية والسنوية لـ {sign.fullNameAr}</h2>
        </div>
      </div>
      <div className="editorial-split-3" style={{ borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
        {(["weekly", "monthly", "yearly"] as const).map((period) => (
          <div key={period} className="editorial-pane">
            <span className="eyebrow">{periodic[period].timeframeAr}</span>
            <h3 className="font-serif" style={{ fontSize: "1.45rem" }}>{periodic[period].titleAr}</h3>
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

      {/* Complete Personality Encyclopedia (Man / Woman / Love / Career) */}
      <div className="section-header-bar" style={{ marginTop: "1rem" }}>
        <div>
          <span className="eyebrow">الموسوعة الشخصية</span>
          <h2 className="section-title">صفات {sign.fullNameAr}: الرجل، المرأة، الحب، والعمل</h2>
        </div>
      </div>
      <div className="editorial-split-2" style={{ borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
        <div className="editorial-pane">
          <h3 className="font-serif" style={{ fontSize: "1.4rem", color: "var(--gold)" }}>رجل {sign.fullNameAr}</h3>
          <p style={{ color: "var(--ink-secondary)" }}>{sign.manProfileAr}</p>
          <h3 className="font-serif" style={{ fontSize: "1.4rem", color: "var(--gold)", marginTop: "0.5rem" }}>
            امرأة {sign.fullNameAr}
          </h3>
          <p style={{ color: "var(--ink-secondary)" }}>{sign.womanProfileAr}</p>
        </div>

        <div className="editorial-pane">
          <h3 className="font-serif" style={{ fontSize: "1.4rem", color: "var(--gold)" }}>في الحب والزواج</h3>
          <p style={{ color: "var(--ink-secondary)" }}>{sign.loveProfileAr}</p>
          <h3 className="font-serif" style={{ fontSize: "1.4rem", color: "var(--gold)", marginTop: "0.5rem" }}>
            في المهنة والقيادة والمال
          </h3>
          <p style={{ color: "var(--ink-secondary)" }}>{sign.careerProfileAr}</p>
          <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginTop: "0.35rem" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>أبرز المشاهير:</span>
            {sign.celebritiesAr.map((c) => (
              <span key={c} className="tag-pill">{c}</span>
            ))}
          </div>
        </div>
      </div>

      {/* All 12 Compatibility Links for Internal SEO Graph */}
      <div className="section-header-bar" style={{ marginTop: "1rem" }}>
        <div>
          <span className="eyebrow">روابط التوافق</span>
          <h2 className="section-title">توافق {sign.fullNameAr} مع جميع الأبراج الاثني عشر</h2>
        </div>
      </div>
      <div className="hairline-grid-4">
        {ZODIAC_SIGNS.map((other) => (
          <Link key={other.slug} href={`/compatibility/${sign.slug}-${other.slug}`} className="hairline-cell">
            <span style={{ color: "var(--gold)", fontSize: "1.2rem" }}>
              {sign.symbol} × {other.symbol}
            </span>
            <strong className="font-serif" style={{ fontSize: "1.12rem" }}>
              {sign.nameAr} و{other.nameAr}
            </strong>
            <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              قراءة التقرير الكامل <ArrowLeft size={12} />
            </span>
          </Link>
        ))}
      </div>

      {/* FAQs */}
      <div style={{ marginTop: "2.5rem", maxWidth: "820px" }}>
        <span className="eyebrow">أسئلة شائعة</span>
        {faqs.map((f) => (
          <div key={f.q} className="faq-item">
            <h3 className="faq-q">{f.q}</h3>
            <p className="faq-a">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
