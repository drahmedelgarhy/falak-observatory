import type { Metadata } from "next";
import Link from "next/link";
import { getGeneratedArticles, getPlatformStats } from "@/lib/db";
import { AdminFactoryConsole } from "@/components/AdminFactoryConsole";

export const metadata: Metadata = {
  title: "لوحة تحكم مصنع المحتوى والأتمتة (100K Engine)",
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
        <strong style={{ color: "var(--gold)" }}>مركز قيادة الأتمتة ومصنع الـ 100,000 مقالة</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem", marginBottom: "1.75rem" }}>
        <div>
          <span className="eyebrow">FALAK AUTOMATION & 100K SEO PIPELINE</span>
          <h1 className="section-title">مركز قيادة الأتمتة ومصنع المحتوى</h1>
          <p className="section-subtitle">
            أدِر تحديثات «حظك اليوم» التلقائية، املأ طابور الكلمات المفتاحية للوصول إلى 100,000+ مقالة حصرية، وراقب النشر التدريجي الآمن لـ Google Search.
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
    </div>
  );
}
