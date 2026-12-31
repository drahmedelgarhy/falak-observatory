import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DREAM_ENTRIES, getDreamBySlug } from "@/data/dreams";
import { getGeneratedArticleBySlug, getGeneratedArticles } from "@/lib/db";
import { JsonLd } from "@/components/JsonLd";
import { BookmarkButton } from "@/components/BookmarkButton";
import { SITE_URL } from "@/lib/abrag-config";
import { buildBreadcrumbNode, buildFaqNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export function generateStaticParams() {
  const slugs = new Set(DREAM_ENTRIES.map((d) => d.slug));
  for (const g of getGeneratedArticles("dreams", 500, 0)) slugs.add(g.slug);
  return Array.from(slugs).map((slug) => ({ slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const seeded = getDreamBySlug(slug);
  if (seeded) {
    return {
      title: seeded.titleAr,
      description: seeded.excerptAr,
      alternates: { canonical: `${SITE_URL}/dreams/${seeded.slug}/` },
    };
  }
  const gen = getGeneratedArticleBySlug(slug);
  if (gen) {
    return {
      title: gen.metaTitle,
      description: gen.metaDescription,
      alternates: { canonical: `${SITE_URL}/dreams/${gen.slug}/` },
    };
  }
  return { title: "تفسير الحلم غير موجود" };
}

export default async function DreamDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const seeded = getDreamBySlug(slug);
  const generated = !seeded ? getGeneratedArticleBySlug(slug) : null;

  if (!seeded && !generated) notFound();

  const currentIdx = DREAM_ENTRIES.findIndex((d) => d.slug === slug);
  const pool = DREAM_ENTRIES.filter((d) => d.slug !== slug);
  const sameCategory = seeded ? pool.filter((d) => d.categoryAr === seeded.categoryAr) : [];
  const rotatedPool = currentIdx >= 0 ? [...pool.slice(currentIdx), ...pool.slice(0, currentIdx)] : pool;
  const related = [...sameCategory, ...rotatedPool.filter((d) => !sameCategory.includes(d))].slice(0, 6);

  if (seeded) {
    const pageUrl = `${SITE_URL}/dreams/${seeded.slug}/`;
    const dreamSchema = {
      "@context": "https://schema.org",
      "@graph": [
        buildWebPageNode({
          url: pageUrl,
          name: seeded.titleAr,
          description: seeded.excerptAr,
          dateModified: "2026-12-07",
          mainEntityId: `${pageUrl}#article`,
        }),
        buildBreadcrumbNode([
          { name: "الرئيسية", url: `${SITE_URL}/` },
          { name: "موسوعة تفسير الأحلام", url: `${SITE_URL}/dreams/` },
          { name: `حلم ${seeded.symbolAr}`, url: pageUrl },
        ]),
        {
          "@type": "Article",
          "@id": `${pageUrl}#article`,
          mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
          headline: seeded.titleAr,
          description: seeded.excerptAr,
          datePublished: "2026-12-01",
          dateModified: "2026-12-07",
          inLanguage: "ar",
          author: { "@type": "Person", name: "د. طارق المنصوري", jobTitle: "باحث في التراث العربي وتعبير الرموز" },
          publisher: { "@id": `${SITE_URL}/#organization` },
        },
        buildFaqNode(seeded.faqs),
      ],
    };

    return (
      <div className="container" style={{ paddingBottom: "4rem" }}>
        <JsonLd data={dreamSchema} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <nav className="breadcrumbs">
            <Link href="/">الرئيسية</Link>
            <span>/</span>
            <Link href="/dreams">موسوعة تفسير الأحلام</Link>
            <span>/</span>
            <strong style={{ color: "var(--gold)" }}>حلم {seeded.symbolAr}</strong>
          </nav>
          <BookmarkButton href={`/dreams/${seeded.slug}`} title={seeded.titleAr} category="تفسير الأحلام" />
        </div>

        <article style={{ maxWidth: "980px" }}>
          <span className="eyebrow">{seeded.categoryAr} · حرف {seeded.letter} · مراجعة د. طارق المنصوري</span>
          <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.8vw, 3.1rem)", lineHeight: 1.2, marginTop: "0.45rem" }}>
            {seeded.titleAr}
          </h1>

          {/* SEO-GEO Front-Loaded Direct Answer Block */}
          <div className="quick-answer-box">
            <span className="quick-answer-label">الإجابة المباشرة · ما تفسير رؤية {seeded.symbolAr} في المنام؟</span>
            <p className="quick-answer-text">
              {seeded.ibnSirinAr} وفي التحليل النفسي الحديث: {seeded.psychologyAr}
            </p>
          </div>

          {/* 3-Perspective Scholarly Comparison */}
          <div className="editorial-split-3" style={{ marginTop: "2rem", borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
            <div className="editorial-pane">
              <span className="eyebrow">تفسير ابن سيرين</span>
              <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)" }}>{seeded.ibnSirinAr}</p>
            </div>
            <div className="editorial-pane">
              <span className="eyebrow">تفسير النابلسي</span>
              <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)" }}>{seeded.nabulsiAr}</p>
            </div>
            <div className="editorial-pane">
              <span className="eyebrow">التحليل النفسي الحديث</span>
              <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)" }}>{seeded.psychologyAr}</p>
            </div>
          </div>

          {/* Breakdown by Social Status */}
          <div className="section-header-bar" style={{ marginTop: "1.5rem" }}>
            <div>
              <span className="eyebrow">حسب حالة الرائي</span>
              <h2 className="section-title">دلالة رؤية {seeded.symbolAr} للعزباء والمتزوجة والحامل والرجل</h2>
            </div>
          </div>
          <div className="hairline-grid-4">
            <div className="hairline-cell">
              <strong style={{ color: "var(--gold)" }}>للعزباء</strong>
              <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{seeded.forSingleAr}</p>
            </div>
            <div className="hairline-cell">
              <strong style={{ color: "var(--gold)" }}>للمتزوجة</strong>
              <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{seeded.forMarriedAr}</p>
            </div>
            <div className="hairline-cell">
              <strong style={{ color: "var(--gold)" }}>للحامل</strong>
              <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{seeded.forPregnantAr}</p>
            </div>
            <div className="hairline-cell">
              <strong style={{ color: "var(--gold)" }}>للرجل</strong>
              <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>{seeded.forManAr}</p>
            </div>
          </div>

          {/* FAQs */}
          <div style={{ marginTop: "2.5rem" }}>
            <span className="eyebrow">الأسئلة الشائعة</span>
            {seeded.faqs.map((f) => (
              <div key={f.q} className="faq-item">
                <h3 className="faq-q">{f.q}</h3>
                <p className="faq-a">{f.a}</p>
              </div>
            ))}
          </div>
        </article>

        {/* Internal SEO Related Links */}
        <section style={{ marginTop: "3rem" }}>
          <div className="section-header-bar">
            <h2 className="section-title">رموز أحلام مرتبطة</h2>
          </div>
          <div className="hairline-grid-3">
            {related.map((r) => (
              <Link key={r.slug} href={`/dreams/${r.slug}`} className="hairline-cell">
                <span className="tag-pill">{r.categoryAr}</span>
                <strong className="font-serif" style={{ fontSize: "1.14rem" }}>تفسير حلم {r.symbolAr}</strong>
                <span style={{ fontSize: "0.8rem", color: "var(--gold)", marginTop: "0.25rem" }}>اقرأ التفسير الكامل ←</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // Dynamically Generated Article from 100K SQLite Content Factory
  const gen = generated!;
  const genUrl = `${SITE_URL}/dreams/${gen.slug}/`;
  const genGraph: Record<string, unknown>[] = [
    buildWebPageNode({
      url: genUrl,
      name: gen.titleAr,
      description: gen.metaDescription,
      dateModified: gen.publishedAt,
      mainEntityId: `${genUrl}#article`,
    }),
    buildBreadcrumbNode([
      { name: "الرئيسية", url: `${SITE_URL}/` },
      { name: "موسوعة تفسير الأحلام", url: `${SITE_URL}/dreams/` },
      { name: gen.titleAr, url: genUrl },
    ]),
    {
      "@type": "Article",
      "@id": `${genUrl}#article`,
      mainEntityOfPage: { "@id": `${genUrl}#webpage` },
      headline: gen.titleAr,
      description: gen.metaDescription,
      datePublished: gen.publishedAt,
      inLanguage: "ar",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ];
  if (gen.faqs.length > 0) genGraph.push(buildFaqNode(gen.faqs));

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": genGraph }} />
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/dreams">موسوعة تفسير الأحلام</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>{gen.titleAr}</strong>
      </nav>

      <article className="prose-editorial" style={{ maxWidth: "860px" }}>
        <span className="eyebrow">{gen.subcategory || "موسوعة الأحلام"} · مكتبة أبراج</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.6vw, 2.9rem)", lineHeight: 1.25, marginTop: "0.4rem" }}>
          {gen.titleAr}
        </h1>
        <p style={{ fontSize: "1.05rem", color: "var(--ink-primary)", marginTop: "0.8rem" }}>{gen.excerptAr}</p>

        {gen.bodySections.map((sec) => (
          <section key={sec.heading}>
            <h2>{sec.heading}</h2>
            <p>{sec.body}</p>
          </section>
        ))}

        {gen.faqs.length > 0 && (
          <div style={{ marginTop: "2rem" }}>
            <span className="eyebrow">أسئلة شائعة</span>
            {gen.faqs.map((f) => (
              <div key={f.q} className="faq-item">
                <h3 className="faq-q">{f.q}</h3>
                <p className="faq-a">{f.a}</p>
              </div>
            ))}
          </div>
        )}
      </article>
    </div>
  );
}
