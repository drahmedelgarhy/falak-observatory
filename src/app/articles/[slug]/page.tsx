import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ShieldCheck, ArrowLeft } from "lucide-react";
import { EDITORIAL_ARTICLES, getArticleBySlug } from "@/data/articles";
import { getSignBySlug } from "@/data/zodiac";
import { assetPath } from "@/lib/asset-path";
import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL, addDaysIso, getPublishingWindow } from "@/lib/abrag-config";
import { getGeneratedArticleBySlug, getGeneratedArticles } from "@/lib/db";
import {
  getAutoPublishedArticleBySlug,
  getAutoPublishedDailySignArticlesArchive,
  getAutoPublishedGeneralArticles,
} from "@/lib/free-article-engine";
import { JsonLd } from "@/components/JsonLd";
import { ProArticleReaderBar } from "@/components/ProArticleReaderBar";
import { NativeAdSlot } from "@/components/NativeAdSlot";
import { buildBreadcrumbNode, buildFaqNode, buildWebPageNode, getSignWikidataUri } from "@/lib/seo-geo-aeo";

export function generateStaticParams() {
  const slugs = new Set(EDITORIAL_ARTICLES.map((a) => a.slug));
  for (const d of getAutoPublishedDailySignArticlesArchive(45, 4)) slugs.add(d.slug);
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
  if (art) {
    return {
      title: art.titleAr,
      description: art.subtitleAr,
      alternates: { canonical: `${SITE_URL}/articles/${art.slug}/` },
    };
  }
  const autoArt = getAutoPublishedArticleBySlug(slug);
  if (autoArt) {
    return {
      title: { absolute: autoArt.metaTitle },
      description: autoArt.metaDescription,
      alternates: { canonical: `${SITE_URL}/articles/${autoArt.slug}/` },
      openGraph: {
        title: autoArt.titleAr,
        description: autoArt.metaDescription,
        images: [{ url: autoArt.coverImage, width: 1200, height: 675 }],
      },
    };
  }
  const gen = getGeneratedArticleBySlug(slug);
  if (gen) {
    return {
      title: gen.metaTitle.includes("|") ? { absolute: gen.metaTitle } : gen.metaTitle,
      description: gen.metaDescription,
      alternates: { canonical: `${SITE_URL}/articles/${gen.slug}/` },
    };
  }
  return { title: "المقال غير موجود" };
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const art = getArticleBySlug(slug);
  const autoArt = !art ? getAutoPublishedArticleBySlug(slug) : null;
  const gen = !art && !autoArt ? getGeneratedArticleBySlug(slug) : null;
  if (!art && !autoArt && !gen) notFound();

  if (art) {
    const pageUrl = `${SITE_URL}/articles/${art.slug}/`;
    const graphSchema = {
      "@context": "https://schema.org",
      "@graph": [
        buildWebPageNode({
          url: pageUrl,
          name: art.titleAr,
          description: art.subtitleAr,
          dateModified: art.publishedAt,
          mainEntityId: `${pageUrl}#article`,
        }),
        buildBreadcrumbNode([
          { name: "الرئيسية", url: `${SITE_URL}/` },
          { name: "المجلة", url: `${SITE_URL}/articles/` },
          { name: art.categoryLabelAr, url: pageUrl },
        ]),
        {
          "@type": "Article",
          "@id": `${pageUrl}#article`,
          mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
          headline: art.titleAr,
          description: art.subtitleAr,
          datePublished: art.publishedAt,
          dateModified: art.publishedAt,
          author: { "@type": "Person", name: art.authorAr },
          publisher: { "@id": `${SITE_URL}/#organization` },
          inLanguage: "ar",
        },
        buildFaqNode(art.faqs),
      ],
    };

    const related = EDITORIAL_ARTICLES.filter((a) => a.slug !== art.slug).slice(0, 3);

    return (
      <div className="container pro-reader-page" style={{ paddingBottom: "4rem" }}>
        <JsonLd data={graphSchema} />
        <ProArticleReaderBar
          title={art.titleAr}
          categoryLabel={art.categoryLabelAr}
          href={`/articles/${art.slug}`}
          shareUrl={pageUrl}
        />

        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <Link href="/articles">المجلة</Link>
          <span>/</span>
          <strong style={{ color: "var(--gold)" }}>{art.categoryLabelAr}</strong>
        </nav>

        <article className="prose-editorial pro-reader-article" style={{ maxWidth: "860px" }}>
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

          {art.sections.map((sec, sIdx) => (
            <React.Fragment key={sec.heading}>
              <section>
                <h2>{sec.heading}</h2>
                <p>{sec.body}</p>
              </section>
              {sIdx === Math.floor(art.sections.length / 2) - 1 && (
                <div className="native-ad-page-band">
                  <NativeAdSlot slotKey="page-mid" size="small" />
                </div>
              )}
            </React.Fragment>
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
    const pageUrl = `${SITE_URL}/articles/${autoArt.slug}/`;
    const relatedSign = autoArt.signSlug ? getSignBySlug(autoArt.signSlug) : null;
    const graphSchema = {
      "@context": "https://schema.org",
      "@graph": [
        buildWebPageNode({
          url: pageUrl,
          name: autoArt.titleAr,
          description: autoArt.metaDescription,
          dateModified: autoArt.dateIso,
          mainEntityId: `${pageUrl}#article`,
        }),
        buildBreadcrumbNode(
          relatedSign
            ? [
                { name: "الرئيسية", url: `${SITE_URL}/` },
                { name: relatedSign.fullNameAr, url: `${SITE_URL}/horoscope/${relatedSign.slug}/` },
                { name: `حظك اليوم ${autoArt.dateArabic}`, url: pageUrl },
              ]
            : [
                { name: "الرئيسية", url: `${SITE_URL}/` },
                { name: "المجلة", url: `${SITE_URL}/articles/` },
                { name: autoArt.categoryLabelAr, url: pageUrl },
              ]
        ),
        {
          "@type": "Article",
          "@id": `${pageUrl}#article`,
          mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
          headline: autoArt.titleAr,
          description: autoArt.metaDescription,
          image: `${SITE_URL}${autoArt.coverImage}`,
          datePublished: autoArt.dateIso,
          dateModified: autoArt.dateIso,
          wordCount: autoArt.wordCount,
          inLanguage: "ar",
          ...(relatedSign
            ? {
                about: {
                  "@type": "DefinedTerm",
                  "@id": `${SITE_URL}/horoscope/${relatedSign.slug}/#entity`,
                  name: relatedSign.fullNameAr,
                  alternateName: relatedSign.nameEn,
                  sameAs: getSignWikidataUri(relatedSign.slug),
                },
              }
            : {}),
          publisher: { "@id": `${SITE_URL}/#organization` },
        },
        buildFaqNode(autoArt.faqs),
      ],
    };

    const moreGeneral = getAutoPublishedGeneralArticles()
      .filter((item) => item.slug !== autoArt.slug)
      .slice(0, 3);

    return (
      <div className="container pro-reader-page" style={{ paddingBottom: "4rem" }}>
        <JsonLd data={graphSchema} />
        <ProArticleReaderBar
          title={autoArt.titleAr}
          categoryLabel={autoArt.categoryLabelAr}
          href={`/articles/${autoArt.slug}`}
          fallbackBackHref={relatedSign ? `/horoscope/${relatedSign.slug}` : "/articles"}
          shareUrl={pageUrl}
        />

        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          {relatedSign ? (
            <Link href={`/horoscope/${relatedSign.slug}`}>{relatedSign.fullNameAr}</Link>
          ) : (
            <Link href="/articles">مجلة {BRAND_NAME_AR}</Link>
          )}
          <span>/</span>
          <strong style={{ color: "var(--gold)" }}>{autoArt.categoryLabelAr}</strong>
        </nav>

        {relatedSign && (
          <div
            style={{
              maxWidth: "880px",
              marginBottom: "1.2rem",
              padding: "0.8rem 1rem",
              borderRadius: "14px",
              border: "1px solid var(--hairline-strong)",
              background: "var(--bg-surface)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
              تقرأ الآن مقالة يومية مؤرّخة لـ <strong style={{ color: "var(--gold)" }}>{relatedSign.fullNameAr}</strong> — تصفّح أحدث تحديث اليوم أو ملف البرج الكامل.
            </span>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <Link href={`/daily-horoscopes/${relatedSign.slug}`} className="btn-primary btn-sm" style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span>حظك اليوم المحدّث لـ {relatedSign.fullNameAr}</span>
                <ArrowLeft size={13} />
              </Link>
              <Link href={`/horoscope/${relatedSign.slug}`} className="btn-outline btn-sm" style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span>ملف {relatedSign.fullNameAr} الشامل</span>
                <ArrowLeft size={13} />
              </Link>
            </div>
          </div>
        )}

        <article className="prose-editorial pro-reader-article" style={{ maxWidth: "880px" }}>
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
            <p className="quick-answer-text" style={{ margin: 0 }}>{autoArt.quickAnswerAr}</p>
          </div>

          {autoArt.sections.map((sec, sIdx) => (
            <React.Fragment key={sec.heading}>
              <section>
                <h2>{sec.heading}</h2>
                <p>{sec.body}</p>
              </section>
              {sIdx === Math.floor(autoArt.sections.length / 2) - 1 && (
                <div className="native-ad-page-band">
                  <NativeAdSlot slotKey="page-mid" size="small" />
                </div>
              )}
            </React.Fragment>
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
  const genUrl = `${SITE_URL}/articles/${g.slug}/`;
  const genSchema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: genUrl,
        name: g.titleAr,
        description: g.metaDescription,
        dateModified: g.publishedAt,
        mainEntityId: `${genUrl}#article`,
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "المجلة", url: `${SITE_URL}/articles/` },
        { name: g.titleAr, url: genUrl },
      ]),
      {
        "@type": "Article",
        "@id": `${genUrl}#article`,
        mainEntityOfPage: { "@id": `${genUrl}#webpage` },
        headline: g.titleAr,
        description: g.metaDescription,
        datePublished: g.publishedAt,
        inLanguage: "ar",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };
  return (
    <div className="container pro-reader-page" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={genSchema} />
      <ProArticleReaderBar
        title={g.titleAr}
        categoryLabel={g.subcategory || `مجلة ${BRAND_NAME_AR}`}
        href={`/articles/${g.slug}`}
        shareUrl={genUrl}
      />
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/articles">المجلة</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>{g.titleAr}</strong>
      </nav>
      <article className="prose-editorial pro-reader-article" style={{ maxWidth: "860px" }}>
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
