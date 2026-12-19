import type { Metadata } from "next";
import Link from "next/link";
import { PalmReadingStudio } from "@/components/PalmReadingStudio";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

export const metadata: Metadata = {
  title: "قراءة كف اليد الترفيهية وتحليل الشخصية",
  description: `استوديو قراءة كف اليد الترفيهي على ${BRAND_DOMAIN}: استكشف الدلالات الثقافية لخطوط الكف واحصل على نصائح عملية قوية للعمل والعلاقات بدون أي تنبؤ مستقبلي.`,
  alternates: {
    canonical: `${SITE_URL}/palm-reading/`,
  },
  openGraph: {
    images: [{ url: ARTICLE_IMAGE_LIBRARY.studiosCover, width: 1200, height: 675 }],
  },
};

export default function PalmReadingPage() {
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <span>استوديوهات الترفيه</span>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>قراءة كف اليد الترفيهي</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            استوديو الترفيه الثقافي · {BRAND_DOMAIN}
          </span>
          <h1 className="section-title">استوديو قراءة كف اليد الترفيهي</h1>
          <p className="section-subtitle">
            أداة ترفيهية ممتعة لقراءة الدلالات الثقافية لخطوط الكف وتحويلها إلى نصائح عملية إيجابية في التطوير الذاتي والعمل — بلا أي ادعاء بالغيب أو تنبؤ مستقبلي.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <Link href="/face-reading" className="btn-outline btn-sm">استوديو ملامح الوجه</Link>
          <Link href="/coffee-reading" className="btn-outline btn-sm">استوديو الفنجان</Link>
        </div>
      </div>

      <PalmReadingStudio />
    </div>
  );
}
