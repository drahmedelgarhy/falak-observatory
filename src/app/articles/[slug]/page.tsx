import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EDITORIAL_ARTICLES, getArticleBySlug } from "@/data/articles";
import { assetPath } from "@/lib/asset-path";
import { getGeneratedArticleBySlug, getGeneratedArticles } from "@/lib/db";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  const slugs = new Set(EDITORIAL_ARTICLES.map((a) => a.slug));
  for (const g of getGeneratedArticles("zodiac", 500, 0)) slugs.add(g.slug);
  for (const g of getGeneratedArticles("trends", 500, 0)) slugs.add(g.slug);
  return Array.from(slugs).map((slug) => ({ slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const art = getArticleBySlug(slug);
  if (art) return { title: art.titleAr, description: art.subtitleAr };
  const gen = getGeneratedArticleBySlug(slug);
  if (gen) return { title: gen.metaTitle, description: gen.metaDescription };
  return { title: "المقال غير موجود" };
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const art = getArticleBySlug(slug);
  const gen = !art ? getGeneratedArticleBySlug(slug) : null;
  if (!art && !gen) notFound();

  if (art) {
    const schema = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: art.titleAr,
      description: art.subtitleAr,
      datePublished: art.publishedAt,
      author: { "@type": "Person", name: art.authorAr },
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
          <span className="eyebrow">{art.categoryLabelAr} · {art.readingMinutes} دقائق قراءة</span>
          <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.8vw, 3.1rem)", lineHeight: 1.22, marginTop: "0.45rem" }}>
            {art.titleAr}
          </h1>
          <p style={{ fontSize: "1.1rem", color: "var(--ink-primary)", marginTop: "0.75rem" }}>{art.subtitleAr}</p>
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
            <h2 className="section-title">اقرأ أيضاً في مجلة فَلَك</h2>
          </div>
          <div className="hairline-grid-3">
            {related.map((r) => (
              <Link key={r.slug} href={`/articles/${r.slug}`} className="hairline-cell">
                <span className="eyebrow">{r.categoryLabelAr}</span>
                <strong className="font-serif" style={{ fontSize: "1.2rem" }}>{r.titleAr}</strong>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{r.subtitleAr}</p>
              </Link>
            ))}
          </div>
        </section>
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
        <span className="eyebrow">{g.subcategory || "مجلة فَلَك"}</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.6vw, 2.9rem)", marginTop: "0.4rem" }}>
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
