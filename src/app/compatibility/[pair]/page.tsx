import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAll144CompatibilityPairs, getCompatibilityReport } from "@/data/compatibility";
import { SynastryLabWidget } from "@/components/SynastryLabWidget";
import { JsonLd } from "@/components/JsonLd";
import { BookmarkButton } from "@/components/BookmarkButton";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildWebPageNode,
  getSignWikidataUri,
} from "@/lib/seo-geo-aeo";

export function generateStaticParams() {
  return getAll144CompatibilityPairs().map((p) => ({ pair: p.pairSlug }));
}

type PageProps = { params: Promise<{ pair: string }> };

function parsePair(pair: string): [string, string] | null {
  const parts = pair.toLowerCase().split("-");
  if (parts.length !== 2) return null;
  return [parts[0], parts[1]];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { pair } = await params;
  const parsed = parsePair(pair);
  const report = parsed ? getCompatibilityReport(parsed[0], parsed[1]) : null;
  if (!report) return { title: "التوافق غير موجود" };

  return {
    title: `توافق ${report.signA.fullNameAr} مع ${report.signB.fullNameAr} (${report.overallScore}%) — الحب والزواج والعمل`,
    description: report.summaryAr,
    alternates: {
      canonical: `${SITE_URL}/compatibility/${report.pairSlug}/`,
    },
    openGraph: {
      type: "article",
      url: `${SITE_URL}/compatibility/${report.pairSlug}/`,
      siteName: BRAND_NAME_AR,
      title: `توافق ${report.signA.fullNameAr} مع ${report.signB.fullNameAr} (${report.overallScore}%)`,
      description: report.summaryAr,
    },
  };
}

export default async function CompatibilityDetailPage({ params }: PageProps) {
  const { pair } = await params;
  const parsed = parsePair(pair);
  const report = parsed ? getCompatibilityReport(parsed[0], parsed[1]) : null;
  if (!report) notFound();

  const pageUrl = `${SITE_URL}/compatibility/${report.pairSlug}/`;
  const pairSchema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: pageUrl,
        name: `توافق ${report.signA.fullNameAr} مع ${report.signB.fullNameAr} (${report.overallScore}%)`,
        description: report.summaryAr,
        mainEntityId: `${pageUrl}#article`,
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "توافق الأبراج", url: `${SITE_URL}/compatibility/` },
        { name: `${report.signA.nameAr} و${report.signB.nameAr}`, url: pageUrl },
      ]),
      {
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
        headline: `توافق ${report.signA.fullNameAr} مع ${report.signB.fullNameAr}: نسبة ${report.overallScore}%`,
        description: report.summaryAr,
        inLanguage: "ar",
        about: [
          { "@type": "DefinedTerm", name: report.signA.fullNameAr, sameAs: getSignWikidataUri(report.signA.slug) },
          { "@type": "DefinedTerm", name: report.signB.fullNameAr, sameAs: getSignWikidataUri(report.signB.slug) },
        ],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      buildFaqNode(report.faqs),
    ],
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={pairSchema} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <Link href="/compatibility">توافق الأبراج</Link>
          <span>/</span>
          <strong style={{ color: "var(--gold)" }}>
            {report.signA.nameAr} و{report.signB.nameAr}
          </strong>
        </nav>
        <BookmarkButton
          href={`/compatibility/${report.pairSlug}`}
          title={`توافق ${report.signA.nameAr} و${report.signB.nameAr} (${report.overallScore}%)`}
          category="توافق الأبراج"
        />
      </div>

      <header style={{ paddingBlock: "1rem 2rem", borderBottom: "1px solid var(--hairline)" }}>
        <span className="eyebrow">تقرير التوافق الفلكي المفصّل · {report.harmonyTitleAr}</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.8vw, 3.2rem)", marginTop: "0.4rem" }}>
          توافق {report.signA.fullNameAr} مع {report.signB.fullNameAr}: نسبة {report.overallScore}%
        </h1>
        <div className="quick-answer-box">
          <span className="quick-answer-label">
            الإجابة المباشرة · هل يتوافق {report.signA.fullNameAr} مع {report.signB.fullNameAr}؟
          </span>
          <p className="quick-answer-text">
            تبلغ نسبة التوافق العام بين <strong>{report.signA.fullNameAr}</strong> ({report.signA.element}) و<strong>{report.signB.fullNameAr}</strong> ({report.signB.element}) نحو <strong>{report.overallScore}%</strong>، موزعة بين الحب ({report.loveScore}%)، الزواج ({report.marriageScore}%)، التواصل ({report.communicationScore}%)، والعمل ({report.workScore}%).
          </p>
        </div>
        <p style={{ fontSize: "1.02rem", color: "var(--ink-secondary)", maxWidth: "74ch", marginTop: "0.5rem" }}>
          {report.summaryAr}
        </p>
      </header>

      <div className="editorial-split-3" style={{ borderBottom: "1px solid var(--hairline)", background: "var(--bg-surface)" }}>
        <div className="editorial-pane">
          <span className="eyebrow">الحب والعاطفة · {report.loveScore}%</span>
          <p style={{ color: "var(--ink-secondary)" }}>{report.loveAnalysisAr}</p>
        </div>
        <div className="editorial-pane">
          <span className="eyebrow">الزواج والاستقرار · {report.marriageScore}%</span>
          <p style={{ color: "var(--ink-secondary)" }}>{report.marriageAnalysisAr}</p>
        </div>
        <div className="editorial-pane">
          <span className="eyebrow">الشراكة والعمل · {report.workScore}%</span>
          <p style={{ color: "var(--ink-secondary)" }}>{report.workAnalysisAr}</p>
        </div>
      </div>

      <div className="editorial-split-2" style={{ borderBottom: "1px solid var(--hairline)", background: "var(--bg-canvas)" }}>
        <div className="editorial-pane">
          <h2 className="font-serif" style={{ fontSize: "1.4rem", color: "var(--gold)" }}>نقاط القوة والانسجام</h2>
          <ul style={{ paddingInlineStart: "1.2rem", display: "flex", flexDirection: "column", gap: "0.55rem", color: "var(--ink-secondary)" }}>
            {report.strengthsAr.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="editorial-pane">
          <h2 className="font-serif" style={{ fontSize: "1.4rem", color: "var(--gold)" }}>التحديات وكيفية تجاوزها</h2>
          <ul style={{ paddingInlineStart: "1.2rem", display: "flex", flexDirection: "column", gap: "0.55rem", color: "var(--ink-secondary)" }}>
            {report.challengesAr.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>

      <div style={{ marginTop: "2rem", maxWidth: "820px" }}>
        <blockquote className="advice-quote">{report.goldenAdviceAr}</blockquote>
        <div style={{ marginTop: "2rem" }}>
          <span className="eyebrow">أسئلة شائعة</span>
          {report.faqs.map((f) => (
            <div key={f.q} className="faq-item">
              <h3 className="faq-q">{f.q}</h3>
              <p className="faq-a">{f.a}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: "2.5rem", borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
        <SynastryLabWidget initialA={report.signA.slug} initialB={report.signB.slug} />
      </div>
    </div>
  );
}
