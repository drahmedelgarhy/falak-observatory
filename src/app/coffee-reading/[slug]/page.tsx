import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COFFEE_SYMBOLS, getCoffeeSymbolBySlug } from "@/data/coffee-symbols";
import { getGeneratedArticleBySlug, getGeneratedArticles } from "@/lib/db";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/abrag-config";
import { buildBreadcrumbNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export function generateStaticParams() {
  const slugs = new Set(COFFEE_SYMBOLS.map((c) => c.slug));
  for (const g of getGeneratedArticles("coffee", 500, 0)) slugs.add(g.slug);
  return Array.from(slugs).map((slug) => ({ slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const sym = getCoffeeSymbolBySlug(slug);
  if (sym) {
    return {
      title: `تفسير رمز ${sym.nameAr} في قراءة الفنجان (القاع، الوسط، الحافة)`,
      description: sym.summaryAr,
      alternates: { canonical: `${SITE_URL}/coffee-reading/${sym.slug}/` },
    };
  }
  const gen = getGeneratedArticleBySlug(slug);
  if (gen) {
    return {
      title: gen.metaTitle,
      description: gen.metaDescription,
      alternates: { canonical: `${SITE_URL}/coffee-reading/${gen.slug}/` },
    };
  }
  return { title: "الرمز غير موجود" };
}

export default async function CoffeeSymbolDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const sym = getCoffeeSymbolBySlug(slug);
  const generated = !sym ? getGeneratedArticleBySlug(slug) : null;
  if (!sym && !generated) notFound();

  if (sym) {
    const symIdx = COFFEE_SYMBOLS.findIndex((c) => c.slug === sym.slug);
    const pool = COFFEE_SYMBOLS.filter((c) => c.slug !== sym.slug);
    const sameCat = pool.filter((c) => c.categoryAr === sym.categoryAr);
    const rotated = symIdx >= 0 ? [...pool.slice(symIdx), ...pool.slice(0, symIdx)] : pool;
    const others = [...sameCat, ...rotated.filter((c) => !sameCat.includes(c))].slice(0, 6);
    const pageUrl = `${SITE_URL}/coffee-reading/${sym.slug}/`;
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        buildWebPageNode({
          url: pageUrl,
          name: `تفسير رمز ${sym.nameAr} في قراءة الفنجان`,
          description: sym.summaryAr,
          mainEntityId: `${pageUrl}#article`,
        }),
        buildBreadcrumbNode([
          { name: "الرئيسية", url: `${SITE_URL}/` },
          { name: "قراءة الفنجان", url: `${SITE_URL}/coffee-reading/` },
          { name: `رمز ${sym.nameAr}`, url: pageUrl },
        ]),
        {
          "@type": "Article",
          "@id": `${pageUrl}#article`,
          mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
          headline: `تفسير رمز ${sym.nameAr} في قراءة الفنجان`,
          description: sym.summaryAr,
          inLanguage: "ar",
          publisher: { "@id": `${SITE_URL}/#organization` },
        },
      ],
    };
    return (
      <div className="container" style={{ paddingBottom: "4rem" }}>
        <JsonLd data={schema} />
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <Link href="/coffee-reading">قراءة الفنجان</Link>
          <span>/</span>
          <strong style={{ color: "var(--gold)" }}>رمز {sym.nameAr}</strong>
        </nav>

        <article style={{ maxWidth: "960px" }}>
          <span className="eyebrow">{sym.categoryAr} · {sym.energyAr}</span>
          <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.8vw, 3.1rem)", marginTop: "0.4rem" }}>
            تفسير رمز {sym.nameAr} في قراءة الفنجان
          </h1>
          <div className="quick-answer-box" style={{ marginTop: "1rem" }}>
            <span className="quick-answer-label">
              الإجابة المباشرة · ماذا يعني رمز {sym.nameAr} في الفنجان؟
            </span>
            <p className="quick-answer-text">{sym.summaryAr}</p>
          </div>

          <div className="editorial-split-3" style={{ marginTop: "2rem", borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
            <div className="editorial-pane">
              <span className="eyebrow">01 · قاع الفنجان (الماضي)</span>
              <p style={{ color: "var(--ink-secondary)" }}>{sym.bottomMeaningAr}</p>
            </div>
            <div className="editorial-pane">
              <span className="eyebrow">02 · وسط الفنجان (الحاضر)</span>
              <p style={{ color: "var(--ink-secondary)" }}>{sym.middleMeaningAr}</p>
            </div>
            <div className="editorial-pane">
              <span className="eyebrow">03 · حافة الفنجان (الأفق القريب)</span>
              <p style={{ color: "var(--ink-secondary)" }}>{sym.rimMeaningAr}</p>
            </div>
          </div>

          <blockquote className="advice-quote" style={{ marginTop: "1.75rem" }}>
            <strong style={{ color: "var(--gold)", display: "block", fontSize: "0.82rem" }}>رسالة الإلهام اليوم</strong>
            {sym.adviceAr}
          </blockquote>

          <p style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "1.5rem" }}>
            تنويه ثقافي: قراءة رموز الفنجان موروث ثقافي واجتماعي يُقدّم لأغراض الترفيه والأدب الشعبي فقط.
          </p>
        </article>

        <section style={{ marginTop: "3rem" }}>
          <div className="section-header-bar">
            <h2 className="section-title">رموز أخرى في موسوعة الفنجان</h2>
          </div>
          <div className="hairline-grid-3">
            {others.map((o) => (
              <Link key={o.slug} href={`/coffee-reading/${o.slug}`} className="hairline-cell">
                <span className="tag-pill">{o.energyAr}</span>
                <strong className="font-serif" style={{ fontSize: "1.14rem" }}>رمز {o.nameAr} في الفنجان</strong>
                <span style={{ fontSize: "0.8rem", color: "var(--gold)", marginTop: "0.25rem" }}>دلالة الرمز ←</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const gen = generated!;
  const genUrl = `${SITE_URL}/coffee-reading/${gen.slug}/`;
  const genSchema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: genUrl,
        name: gen.titleAr,
        description: gen.metaDescription,
        mainEntityId: `${genUrl}#article`,
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "قراءة الفنجان", url: `${SITE_URL}/coffee-reading/` },
        { name: gen.titleAr, url: genUrl },
      ]),
      {
        "@type": "Article",
        "@id": `${genUrl}#article`,
        mainEntityOfPage: { "@id": `${genUrl}#webpage` },
        headline: gen.titleAr,
        description: gen.metaDescription,
        inLanguage: "ar",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={genSchema} />
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/coffee-reading">قراءة الفنجان</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>{gen.titleAr}</strong>
      </nav>
      <article className="prose-editorial" style={{ maxWidth: "860px" }}>
        <span className="eyebrow">{gen.subcategory || "رموز الفنجان"}</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.6vw, 2.9rem)", marginTop: "0.4rem" }}>
          {gen.titleAr}
        </h1>
        <p>{gen.excerptAr}</p>
        {gen.bodySections.map((s) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            <p>{s.body}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
