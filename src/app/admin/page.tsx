import type { Metadata } from "next";
import Link from "next/link";
import { getGeneratedArticles, getPlatformStats } from "@/lib/db";
import { AdminFactoryConsole } from "@/components/AdminFactoryConsole";
import { AdminGuard } from "@/components/AdminGuard";

export const metadata: Metadata = {
  title: "لوحة التحكم الإدارية — أبراج نت (abrag.net)",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const stats = getPlatformStats();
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
        <strong style={{ color: "var(--gold)" }}>لوحة التحكم الإدارية (أبراج)</strong>
      </nav>

      <AdminGuard>
        <div className="section-header-bar" style={{ paddingTop: "0.5rem", marginBottom: "1.75rem" }}>
          <div>
            <span className="eyebrow">ABRAG.NET · ADMIN DASHBOARD & 5,000+ SEO ENGINE</span>
            <h1 className="section-title">لوحة التحكم الإدارية ومصنع المقالات التلقائي</h1>
            <p className="section-subtitle">
              إدارة النشر اليومي الساعة 10 مساءً (15 مقالة يومياً)، نشر فيديوهات الريلز الحصرية، وربط مشروع Firebase (abrag).
            </p>
          </div>
        </div>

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
