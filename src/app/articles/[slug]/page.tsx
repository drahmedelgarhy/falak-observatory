import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { EDITORIAL_ARTICLES, getArticleBySlug } from "@/data/articles";
import { assetPath } from "@/lib/asset-path";
import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL, addDaysIso, getPublishingWindow } from "@/lib/abrag-config";
import { getGeneratedArticleBySlug, getGeneratedArticles } from "@/lib/db";
import {
  getAutoPublishedArticleBySlug,
  getAutoPublishedDailySignArticlesWindow,
  getAutoPublishedGeneralArticles,
} from "@/lib/free-article-engine";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  const slugs = new Set(EDITORIAL_ARTICLES.map((a) => a.slug));
  for (const d of getAutoPublishedDailySignArticlesWindow(2, 4)) slugs.add(d.slug);
  const generalForwardIso = addDaysIso(getPublishingWindow().todayIso, 4);
  for (const g of getAutoPublishedGeneralArticles(generalForwardIso)) slugs.add(g.slug);
  for (const g of getGeneratedArticles("zodiac", 500, 0)) slugs.add(g.slug);
  for (const g of getGeneratedArticles("trends", 500, 0)) slugs.add(g.slug);
  return Array.from(slugs).map((slug) => ({ slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const art = getArticleBySlug(slug);
  if (art) return { title: art.titleAr, description: art.subtitleAr };
  const autoArt = getAutoPublishedArticleBySlug(slug);
  if (autoArt) {
    return {
      title: autoArt.metaTitle,
      description: autoArt.metaDescription,
      openGraph: {
        title: autoArt.titleAr,
        description: autoArt.metaDescription,
        images: [{ url: autoArt.coverImage, width: 1200, height: 675 }],
      },
    };
  }
  const gen = getGeneratedArticleBySlug(slug);
  if (gen) return { title: gen.metaTitle, description: gen.metaDescription };
  return { title: "المقال غير موجود" };
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const art = getArticleBySlug(slug);
  const autoArt = !art ? getAutoPublishedArticleBySlug(slug) : null;
  const gen = !art && !autoArt ? getGeneratedArticleBySlug(slug) : null;
  if (!art && !autoArt && !gen) notFound();

  if (art) {
    const schema = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: art.titleAr,
      description: art.subtitleAr,
      datePublished: art.publishedAt,
      author: { "@type": "Person", name: art.authorAr },
      publisher: { "@type": "Organization", name: `${BRAND_NAME_AR} (${BRAND_DOMAIN})`, url: SITE_URL },
      inLanguage: "ar",
    };

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: art.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };

    const related = EDITORIAL_ARTICLES.filter((a) => a.slug !== art.slug).slice(0, 3);

    return (
      <div className="container" style={{ paddingBottom: "4rem" }}>
        <JsonLd data={schema} />
        <JsonLd data={faqSchema} />

        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <Link href="/articles">المجلة</Link>
          <span>/</span>
          <strong style={{ color: "var(--gold)" }}>{art.categoryLabelAr}</strong>
        </nav>

        <article className="prose-editorial" style={{ maxWidth: "860px" }}>
          <span className="eyebrow">
            {art.categoryLabelAr} · {art.readingMinutes} دقائق قراءة
          </span>
          <h1 className="font-serif" style={{ fontSize: "clamp(1.9rem, 3.6vw, 2.85rem)", lineHeight: 1.28, marginTop: "0.45rem" }}>
            {art.titleAr}
          </h1>
          <p style={{ fontSize: "1.08rem", color: "var(--ink-primary)", marginTop: "0.75rem" }}>{art.subtitleAr}</p>
          <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)", marginBottom: "1.5rem" }}>
            بقلم <strong style={{ color: "var(--gold)" }}>{art.authorAr}</strong> — {art.authorRoleAr} · {art.publishedAt}
          </div>

          <div className="photo-frame" style={{ aspectRatio: "16 / 9", marginBottom: "2rem" }}>
            <img src={assetPath(art.image)} alt={art.titleAr} />
          </div>

          {art.sections.map((sec) => (
            <section key={sec.heading}>
              <h2>{sec.heading}</h2>
              <p>{sec.body}</p>
            </section>
          ))}

          {art.faqs.length > 0 && (
            <div style={{ marginTop: "2.25rem" }}>
              <span className="eyebrow">أسئلة شائعة</span>
              {art.faqs.map((f) => (
                <div key={f.q} className="faq-item">
                  <h3 className="faq-q">{f.q}</h3>
                  <p className="faq-a">{f.a}</p>
                </div>
              ))}
            </div>
          )}
        </article>

        <section style={{ marginTop: "3.5rem" }}>
          <div className="section-header-bar">
            <h2 className="section-title">اقرأ أيضاً في مجلة {BRAND_NAME_AR}</h2>
          </div>
          <div className="hairline-grid-3">
            {related.map((r) => (
              <Link key={r.slug} href={`/articles/${r.slug}`} className="hairline-cell">
                <span className="eyebrow">{r.categoryLabelAr}</span>
                <strong className="font-serif" style={{ fontSize: "1.18rem" }}>
                  {r.titleAr}
                </strong>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{r.subtitleAr}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (autoArt) {
    const schema = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: autoArt.titleAr,
      description: autoArt.metaDescription,
      image: `${SITE_URL}${autoArt.coverImage}`,
      datePublished: autoArt.dateIso,
      dateModified: autoArt.dateIso,
      wordCount: autoArt.wordCount,
      inLanguage: "ar",
      publisher: { "@type": "Organization", name: `${BRAND_NAME_AR} (${BRAND_DOMAIN})`, url: SITE_URL },
    };

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: autoArt.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };

    const moreGeneral = getAutoPublishedGeneralArticles()
      .filter((item) => item.slug !== autoArt.slug)
      .slice(0, 3);

    return (
      <div className="container" style={{ paddingBottom: "4rem" }}>
        <JsonLd data={schema} />
        <JsonLd data={faqSchema} />

        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <Link href="/articles">مجلة {BRAND_NAME_AR}</Link>
          <span>/</span>
          <strong style={{ color: "var(--gold)" }}>{autoArt.categoryLabelAr}</strong>
        </nav>

        <article className="prose-editorial" style={{ maxWidth: "880px" }}>
          <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", alignItems: "center" }}>
            <span className="eyebrow">{autoArt.categoryLabelAr}</span>
            <span className="zero-prediction-pill">
              <ShieldCheck size={13} />
              <span>{autoArt.wordCount} كلمة · 0% تنبؤ مستقبلي</span>
            </span>
          </div>
          <h1 className="font-serif" style={{ fontSize: "clamp(1.85rem, 3.5vw, 2.75rem)", lineHeight: 1.3, marginTop: "0.55rem" }}>
            {autoArt.titleAr}
          </h1>
          <p style={{ fontSize: "0.84rem", color: "var(--ink-muted)", marginTop: "0.45rem", marginBottom: "1.4rem" }}>
            {autoArt.publishedRuleAr}
          </p>

          <div className="photo-frame" style={{ aspectRatio: "16 / 9", marginBottom: "1.75rem" }}>
            <img src={assetPath(autoArt.coverImage)} alt={autoArt.titleAr} />
          </div>

          <div className="quick-answer-box" style={{ marginBottom: "1.75rem" }}>
            <span className="quick-answer-label">الخلاصة السريعة · {BRAND_DOMAIN}</span>
            <p style={{ margin: 0 }}>{autoArt.quickAnswerAr}</p>
          </div>

          {autoArt.sections.map((sec) => (
            <section key={sec.heading}>
              <h2>{sec.heading}</h2>
              <p>{sec.body}</p>
            </section>
          ))}

          {autoArt.actionChecklist.length > 0 && (
            <section style={{ marginTop: "2rem" }}>
              <h2>خطوات عملية لتطبيقها اليوم</h2>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.65rem", marginTop: "0.75rem" }}>
                {autoArt.actionChecklist.map((step) => (
                  <li key={step} style={{ display: "flex", alignItems: "flex-start", gap: "0.55rem" }}>
                    <CheckCircle2 size={17} style={{ color: "var(--gold)", flexShrink: 0, marginTop: "0.25rem" }} />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {autoArt.faqs.length > 0 && (
            <div style={{ marginTop: "2.25rem" }}>
              <span className="eyebrow">أسئلة شائعة</span>
              {autoArt.faqs.map((f) => (
                <div key={f.q} className="faq-item">
                  <h3 className="faq-q">{f.q}</h3>
                  <p className="faq-a">{f.a}</p>
                </div>
              ))}
            </div>
          )}

          {autoArt.signSlug && (
            <div style={{ marginTop: "2rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link href={`/horoscope/${autoArt.signSlug}`} className="btn-primary">
                موسوعة صفات البرج الكاملة ←
              </Link>
              <Link href="/daily-horoscopes" className="btn-outline">
                دليل الأبراج اليومي الشامل
              </Link>
              <Link href={`/tools?sign=${autoArt.signSlug}#story-card`} className="btn-outline">
                صمّم بطاقة ستوري 3D لهذا البرج
              </Link>
            </div>
          )}
        </article>

        {moreGeneral.length > 0 && (
          <section style={{ marginTop: "3.5rem" }}>
            <div className="section-header-bar">
              <h2 className="section-title">أحدث المقالات المنشورة تلقائياً في مجلة {BRAND_NAME_AR}</h2>
            </div>
            <div className="hairline-grid-3">
              {moreGeneral.map((m) => (
                <Link key={m.slug} href={`/articles/${m.slug}`} className="hairline-cell">
                  <span className="tag-pill tag-pill-gold">{m.categoryLabelAr}</span>
                  <strong className="font-serif" style={{ fontSize: "1.14rem" }}>
                    {m.titleAr}
                  </strong>
                  <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{m.quickAnswerAr.slice(0, 120)}...</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  const g = gen!;
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/articles">المجلة</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>{g.titleAr}</strong>
      </nav>
      <article className="prose-editorial" style={{ maxWidth: "860px" }}>
        <span className="eyebrow">{g.subcategory || `مجلة ${BRAND_NAME_AR}`}</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(1.9rem, 3.6vw, 2.85rem)", marginTop: "0.4rem" }}>
          {g.titleAr}
        </h1>
        <p>{g.excerptAr}</p>
        {g.bodySections.map((s) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            <p>{s.body}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
