import type { Metadata } from "next";
import Link from "next/link";
import { getGeneratedArticles, getPlatformStats } from "@/lib/db";
import { buildSeoGeoAeoAuditSnapshot } from "@/lib/seo-geo-aeo";
import { AdminFactoryConsole } from "@/components/AdminFactoryConsole";
import { AdminSeoGeoAeoPanel } from "@/components/AdminSeoGeoAeoPanel";
import { AdminMobileControlPanel } from "@/components/AdminMobileControlPanel";
import { AdminGuard } from "@/components/AdminGuard";

export const metadata: Metadata = {
  title: "لوحة التحكم الإدارية ونظام SEO + GEO + AEO — أبراج نت",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const stats = getPlatformStats();
  const seoAudit = buildSeoGeoAeoAuditSnapshot();
  const recentArticles = getGeneratedArticles(undefined, 12, 0).map((a) => ({
    slug: a.slug,
    category: a.category,
    subcategory: a.subcategory,
    titleAr: a.titleAr,
    provider: a.provider,
    publishedAt: a.publishedAt,
  }));

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>لوحة التحكم الإدارية (أبراج نت)</strong>
      </nav>

      <AdminGuard>
        <div className="section-header-bar" style={{ paddingTop: "0.5rem", marginBottom: "1.75rem" }}>
          <div>
            <span className="eyebrow">ABRAG.NET · SEO + GEO + AEO COMMAND CENTER</span>
            <h1 className="section-title">لوحة التحكم الإدارية ونظام SEO + GEO + AEO</h1>
            <p className="section-subtitle">
              مراقبة صحة السيو والذكاء الاصطناعي التوليدي (GEO/AEO)، محاكي نتائج جوجل وAI Overview، إدارة الخرائط وملفات llms.txt وRSS، والنشر اليومي الساعة 10 مساءً.
            </p>
          </div>
        </div>

        <AdminMobileControlPanel />

        <AdminSeoGeoAeoPanel audit={seoAudit} />

        <AdminFactoryConsole
          initialStats={stats}
          initialArticles={recentArticles}
          aiKeysConfigured={{
            gemini: Boolean(process.env.GEMINI_API_KEY),
            openai: Boolean(process.env.OPENAI_API_KEY),
          }}
        />
      </AdminGuard>
    </div>
  );
}
