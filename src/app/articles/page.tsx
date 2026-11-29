import type { Metadata } from "next";
import Link from "next/link";
import { EDITORIAL_ARTICLES } from "@/data/articles";
import { assetPath } from "@/lib/asset-path";
import { getGeneratedArticles } from "@/lib/db";

export const metadata: Metadata = {
  title: "مجلة فَلَك التحريرية — مقالات الأبراج، العلاقات، الفلك، والثقافة",
  description:
    "اقرأ أحدث الملفات التحريرية في مجلة فَلَك حول صفات الأبراج، العلاقات، أسرار منازل القمر، وفن تفسير الأحلام وقراءة الفنجان.",
};

export default function ArticlesIndexPage() {
  const generatedZodiac = getGeneratedArticles("zodiac", 24, 0);

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>مجلة فَلَك التحريرية</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">التحرير الفاخر · GOOGLE DISCOVER</span>
          <h1 className="section-title">مجلة فَلَك: ملفات وتحليلات مختارة</h1>
        </div>
      </div>

      <div className="hairline-grid-3" style={{ marginTop: "1.5rem" }}>
        {EDITORIAL_ARTICLES.map((art) => (
          <Link key={art.slug} href={`/articles/${art.slug}`} className="hairline-cell" style={{ padding: 0 }}>
            <div className="photo-frame" style={{ aspectRatio: "16 / 10", border: "none", borderBottom: "1px solid var(--hairline)" }}>
              <img src={assetPath(art.image)} alt={art.titleAr} />
            </div>
            <div style={{ padding: "1.35rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <span className="eyebrow">{art.categoryLabelAr} · {art.readingMinutes} دقائق</span>
              <h2 className="font-serif" style={{ fontSize: "1.35rem", lineHeight: 1.35 }}>{art.titleAr}</h2>
              <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>{art.subtitleAr}</p>
              <span style={{ fontSize: "0.76rem", color: "var(--ink-muted)", marginTop: "0.4rem" }}>
                بقلم {art.authorAr} · {art.publishedAt}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {generatedZodiac.length > 0 && (
        <section style={{ marginTop: "3rem" }}>
          <div className="section-header-bar">
            <h2 className="section-title">ملفات الأبراج المولّدة حديثاً</h2>
          </div>
          <div className="hairline-grid-3">
            {generatedZodiac.map((g) => (
              <Link key={g.slug} href={`/articles/${g.slug}`} className="hairline-cell">
                <span className="tag-pill tag-pill-gold">{g.subcategory || "الأبراج"}</span>
                <strong className="font-serif" style={{ fontSize: "1.2rem" }}>{g.titleAr}</strong>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>{g.excerptAr}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
