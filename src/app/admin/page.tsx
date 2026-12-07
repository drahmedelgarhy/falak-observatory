import type { Metadata } from "next";
import Link from "next/link";
import { getGeneratedArticles, getPlatformStats } from "@/lib/db";
import { AdminFactoryConsole } from "@/components/AdminFactoryConsole";

export const metadata: Metadata = {
  title: "منشئ المقالات المجاني والجدولة اليومية 10 مساءً — أبراج نت (abrag.net)",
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
        <strong style={{ color: "var(--gold)" }}>منشئ المقالات المجاني وجدولة 10 مساءً</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem", marginBottom: "1.75rem" }}>
        <div>
          <span className="eyebrow">ABRAG.NET · FREE 10 PM PUBLISHER & 5,000+ SEO ENGINE</span>
          <h1 className="section-title">منشئ المقالات المجاني والنشر اليومي الساعة 10 مساءً</h1>
          <p className="section-subtitle">
            ولّد وانشر مقالات حظك اليوم والأبراج اليومية (+750 كلمة) لليوم التالي مجاناً بصورة موحدة من مكتبة الصور، وأدِر خريطة الـ 5,000+ مقالة حصرية بدون أي تنبؤ مستقبلي.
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
