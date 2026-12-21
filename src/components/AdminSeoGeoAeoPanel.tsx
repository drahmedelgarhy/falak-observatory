"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { SeoGeoAeoAuditSnapshot } from "@/lib/seo-geo-aeo";

interface EndpointResult {
  status: number | "error";
  ok: boolean;
  ms: number;
}

export function AdminSeoGeoAeoPanel({ audit }: { audit: SeoGeoAeoAuditSnapshot }) {
  const [selectedTarget, setSelectedTarget] = useState<string>("home");
  const [endpointResults, setEndpointResults] = useState<Record<string, EndpointResult>>({});
  const [testingEndpoints, setTestingEndpoints] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedSign = useMemo(
    () => audit.signs.find((s) => s.slug === selectedTarget) || null,
    [audit.signs, selectedTarget]
  );

  const previewTitle = selectedSign ? selectedSign.title : audit.siteTitle;
  const previewDesc = selectedSign ? selectedSign.description : audit.siteDescription;
  const previewUrl = selectedSign ? selectedSign.url : `https://${audit.domain}/`;
  const previewAnswer = selectedSign
    ? selectedSign.quickAnswer
    : "أبراج نت (abrag.net) منصة عربية شاملة تقدّم حظك اليوم والأبراج اليومية المحدّثة كل ليلة الساعة 10 مساءً بتوقيت القاهرة، موسوعة مفصّلة لصفات وعيوب وتوافق الأبراج الـ 12 في الحب والزواج، موسوعة تفسير الأحلام، وملفات أشهر علماء الأبراج، بأسلوب ثقافي ترفيهي خالٍ تماماً من التنبؤات المستقبلية.";
  const previewKeywords = selectedSign
    ? selectedSign.keywords
    : [
        "أبراج نت",
        "Abrag Net",
        "الأبراج اليومية",
        "حظك اليوم",
        "توافق الأبراج",
        "تفسير الأحلام",
        "قراءة الفنجان",
        "علماء الأبراج",
      ];

  const jsonLdPreview = useMemo(() => {
    if (!selectedSign) {
      return JSON.stringify(
        {
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", name: "أبراج نت", url: `https://${audit.domain}` },
            { "@type": "WebSite", name: "أبراج نت", alternateName: ["Abrag Net", audit.domain], url: `https://${audit.domain}/` },
            { "@type": "DefinedTermSet", name: "الأبراج الفلكية الاثنا عشر", hasDefinedTerm: "12 Wikidata Entities" },
            { "@type": "SpeakableSpecification", cssSelector: ["h1", ".quick-answer-text", ".faq-q", ".faq-a"] },
          ],
        },
        null,
        2
      );
    }
    return JSON.stringify(
      {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            url: selectedSign.url,
            name: selectedSign.title,
            speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", ".quick-answer-text", ".faq-q", ".faq-a"] },
          },
          {
            "@type": "DefinedTerm",
            name: selectedSign.fullNameAr,
            alternateName: selectedSign.nameEn,
            sameAs: selectedSign.wikidataUri,
          },
          { "@type": "FAQPage", mainEntityCount: selectedSign.faqCount },
        ],
      },
      null,
      2
    );
  }, [audit.domain, selectedSign]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const testAllEndpoints = async () => {
    setTestingEndpoints(true);
    const next: Record<string, EndpointResult> = {};
    await Promise.all(
      audit.endpoints.map(async (ep) => {
        const start = performance.now();
        try {
          const res = await fetch(ep.path, { cache: "no-store" });
          next[ep.path] = {
            status: res.status,
            ok: res.ok,
            ms: Math.round(performance.now() - start),
          };
        } catch {
          next[ep.path] = {
            status: "error",
            ok: false,
            ms: Math.round(performance.now() - start),
          };
        }
      })
    );
    setEndpointResults(next);
    setTestingEndpoints(false);
  };

  return (
    <section
      aria-label="مركز قيادة SEO وGEO وAEO الاحترافي"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        marginBottom: "2.5rem",
      }}
    >
      {/* KPI Header Strip */}
      <div className="hairline-grid-4">
        <div className="hairline-cell">
          <span className="eyebrow">جاهزية SEO + GEO + AEO</span>
          <strong className="font-serif" style={{ fontSize: "2rem", color: "var(--emerald)" }}>
            {audit.overallScore}%
          </strong>
          <span style={{ fontSize: "0.78rem", color: "var(--ink-secondary)" }}>
            Speakable · Canonical · JSON-LD · 0% تنبؤ
          </span>
        </div>
        <div className="hairline-cell">
          <span className="eyebrow">الصفحات المفهرسة الكلية</span>
          <strong className="font-serif" style={{ fontSize: "2rem", color: "var(--gold)" }}>
            {audit.totalIndexablePages}+
          </strong>
          <span style={{ fontSize: "0.78rem", color: "var(--ink-secondary)" }}>
            144 توافق · 366 ميلاد · 12 موسوعة برج
          </span>
        </div>
        <div className="hairline-cell">
          <span className="eyebrow">كيانات Wikidata الموثقة (GEO)</span>
          <strong className="font-serif" style={{ fontSize: "2rem", color: "var(--gold)" }}>
            {audit.wikidataVerifiedCount}/12
          </strong>
          <span style={{ fontSize: "0.78rem", color: "var(--ink-secondary)" }}>
            ربط مباشر بقاعدة المعرفة العالمية
          </span>
        </div>
        <div className="hairline-cell">
          <span className="eyebrow">ملفات الزحف والذكاء الاصطناعي</span>
          <strong className="font-serif" style={{ fontSize: "2rem", color: "var(--ink-primary)" }}>
            {audit.endpoints.length}/{audit.endpoints.length}
          </strong>
          <span style={{ fontSize: "0.78rem", color: "var(--ink-secondary)" }}>
            sitemap · llms · llms-full · feed · app-ads
          </span>
        </div>
      </div>

      {/* Interactive Google SERP & AI Overview (GEO/AEO) Simulator */}
      <div className="editorial-split-2">
        <div className="editorial-pane" style={{ gap: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <span className="eyebrow">
              <Search size={14} /> محاكي نتائج جوجل وAI Overview (SERP + AEO)
            </span>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              aria-label="اختر الصفحة للمعاينة"
              style={{
                background: "var(--bg-canvas)",
                color: "var(--ink-primary)",
                border: "1px solid var(--hairline-strong)",
                borderRadius: "8px",
                padding: "0.35rem 0.65rem",
                fontSize: "0.82rem",
              }}
            >
              <option value="home">الصفحة الرئيسية (أبراج نت)</option>
              {audit.signs.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.symbol} {s.fullNameAr} ({s.nameEn})
                </option>
              ))}
            </select>
          </div>

          {/* Google SERP Preview Box */}
          <div
            style={{
              background: "var(--bg-canvas)",
              border: "1px solid var(--hairline-strong)",
              borderRadius: "12px",
              padding: "1rem 1.15rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.35rem",
            }}
          >
            <div style={{ fontSize: "0.76rem", color: "var(--ink-muted)", direction: "ltr", textAlign: "right" }}>
              {previewUrl}
            </div>
            <div style={{ fontSize: "1.08rem", fontWeight: 700, color: "#7db2ff", lineHeight: 1.4 }}>
              {previewTitle}
            </div>
            <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", lineHeight: 1.65, margin: 0 }}>
              {previewDesc}
            </p>
            <div style={{ display: "flex", gap: "1rem", fontSize: "0.74rem", color: "var(--ink-muted)", marginTop: "0.35rem" }}>
              <span>طول العنوان: <strong style={{ color: previewTitle.length <= 70 ? "var(--emerald)" : "var(--gold)" }}>{previewTitle.length} حرف</strong></span>
              <span>طول الوصف: <strong style={{ color: previewDesc.length <= 165 ? "var(--emerald)" : "var(--gold)" }}>{previewDesc.length} حرف</strong></span>
            </div>
          </div>

          {/* AEO Direct Answer Box Preview */}
          <div className="quick-answer-box" style={{ margin: 0 }}>
            <span className="quick-answer-label">
              معاينة الإجابة المباشرة لنماذج AI (ChatGPT · Gemini · Perplexity)
            </span>
            <p className="quick-answer-text" style={{ fontSize: "0.85rem" }}>
              {previewAnswer}
            </p>
          </div>

          {/* Target Keywords */}
          <div>
            <span className="eyebrow" style={{ marginBottom: "0.4rem", display: "block" }}>
              الكلمات البحثية المستهدفة ({previewKeywords.length})
            </span>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {previewKeywords.map((kw) => (
                <span key={kw} className="tag-pill" style={{ fontSize: "0.74rem" }}>
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* JSON-LD + Live Endpoint Health Checker */}
        <div className="editorial-pane" style={{ gap: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <span className="eyebrow">
              <Globe size={14} /> فحص الخرائط وملفات GEO الحية
            </span>
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={testAllEndpoints}
              disabled={testingEndpoints}
            >
              <RefreshCw size={13} />
              <span>{testingEndpoints ? "جارٍ الفحص..." : "فحص كل الروابط الآن"}</span>
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            {audit.endpoints.map((ep) => {
              const res = endpointResults[ep.path];
              return (
                <div
                  key={ep.path}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.65rem",
                    padding: "0.55rem 0.75rem",
                    border: "1px solid var(--hairline)",
                    borderRadius: "8px",
                    background: "var(--bg-canvas)",
                    fontSize: "0.8rem",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <a
                      href={ep.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--gold)", fontWeight: 700, direction: "ltr", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
                    >
                      {ep.path} <ExternalLink size={11} />
                    </a>
                    <div style={{ fontSize: "0.72rem", color: "var(--ink-secondary)" }}>{ep.purposeAr}</div>
                  </div>
                  <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: "0.35rem" }}>
                    {res ? (
                      res.ok ? (
                        <span style={{ color: "var(--emerald)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.2rem" }}>
                          <CheckCircle2 size={14} /> {res.status} · {res.ms}ms
                        </span>
                      ) : (
                        <span style={{ color: "#f87171", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.2rem" }}>
                          <XCircle size={14} /> {res.status}
                        </span>
                      )
                    ) : (
                      <span className="tag-pill" style={{ fontSize: "0.7rem" }}>{ep.format}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
              <span className="eyebrow">معاينة Schema JSON-LD</span>
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={() => copyText("jsonld", jsonLdPreview)}
              >
                <Copy size={12} />
                <span>{copiedId === "jsonld" ? "تم النسخ ✓" : "نسخ JSON-LD"}</span>
              </button>
            </div>
            <pre
              style={{
                background: "var(--bg-canvas)",
                border: "1px solid var(--hairline)",
                borderRadius: "8px",
                padding: "0.75rem",
                fontSize: "0.72rem",
                direction: "ltr",
                textAlign: "left",
                overflowX: "auto",
                maxHeight: "180px",
                margin: 0,
                color: "var(--ink-secondary)",
              }}
            >
              {jsonLdPreview}
            </pre>
          </div>
        </div>
      </div>

      {/* 12-Sign Keyword, Wikidata Entity & Indexing Matrix */}
      <div className="editorial-pane" style={{ gap: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <span className="eyebrow">
              <ShieldCheck size={14} /> مصفوفة الأبراج الـ 12 في SEO + GEO + AEO
            </span>
            <h2 className="font-serif" style={{ fontSize: "1.35rem", marginTop: "0.25rem" }}>
              حالة كل برج والكلمات المفتاحية وربط Wikidata
            </h2>
          </div>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={() => copyText("gsc-list", audit.priorityUrlsForGsc.join("\n"))}
          >
            <Copy size={13} />
            <span>{copiedId === "gsc-list" ? "تم نسخ كل الروابط ✓" : "نسخ روابط الأولوية لـ Search Console"}</span>
          </button>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--hairline-strong)", textAlign: "right", color: "var(--gold)" }}>
                <th style={{ padding: "0.6rem 0.5rem" }}>البرج</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>التواريخ</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>كيان Wikidata</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>الكلمات</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>FAQ</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>Speakable</th>
                <th style={{ padding: "0.6rem 0.5rem" }}>الرابط</th>
              </tr>
            </thead>
            <tbody>
              {audit.signs.map((s) => (
                <tr key={s.slug} style={{ borderBottom: "1px solid var(--hairline)" }}>
                  <td style={{ padding: "0.55rem 0.5rem", fontWeight: 700 }}>
                    {s.symbol} {s.fullNameAr}
                  </td>
                  <td style={{ padding: "0.55rem 0.5rem", color: "var(--ink-secondary)" }}>{s.dateRangeAr}</td>
                  <td style={{ padding: "0.55rem 0.5rem" }}>
                    <a
                      href={s.wikidataUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "#7db2ff", direction: "ltr", display: "inline-flex", alignItems: "center", gap: "0.2rem" }}
                    >
                      {s.wikidataUri.split("/").pop()} <ExternalLink size={11} />
                    </a>
                  </td>
                  <td style={{ padding: "0.55rem 0.5rem" }}>{s.keywords.length}</td>
                  <td style={{ padding: "0.55rem 0.5rem" }}>{s.faqCount}</td>
                  <td style={{ padding: "0.55rem 0.5rem", color: "var(--emerald)", fontWeight: 700 }}>
                    ✓ مفعّل
                  </td>
                  <td style={{ padding: "0.55rem 0.5rem" }}>
                    <Link href={`/horoscope/${s.slug}`} style={{ color: "var(--gold)", fontWeight: 600 }}>
                      فتح الصفحة
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
