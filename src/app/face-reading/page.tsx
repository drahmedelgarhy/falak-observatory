import type { Metadata } from "next";
import Link from "next/link";
import { FaceReadingStudio } from "@/components/FaceReadingStudio";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

export const metadata: Metadata = {
  title: "تحليل ملامح الوجه الترفيهي (الفراسة والكاريزما)",
  description: `استوديو الفراسة الترفيهي على ${BRAND_DOMAIN}: اكتشف انطباع الكاريزما ونقاط قوتك في التواصل من خلال ملامح الوجه بأسلوب ترفيهي ونصائح عملية قوية بدون أي تنبؤات مستقبلية.`,
  alternates: {
    canonical: `${SITE_URL}/face-reading/`,
  },
  openGraph: {
    images: [{ url: ARTICLE_IMAGE_LIBRARY.studiosCover, width: 1200, height: 675 }],
  },
};

export default function FaceReadingPage() {
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <span>استوديوهات الترفيه</span>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>تحليل ملامح الوجه الترفيهي</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            استوديو الفراسة الترفيهية · {BRAND_DOMAIN}
          </span>
          <h1 className="section-title">تحليل ملامح الوجه الترفيهي ونصائح الكاريزما</h1>
          <p className="section-subtitle">
            تجربة ترفيهية وثقافية ممتعة تستكشف الانطباع الأول ولغة الملامح لتقديم نصائح عملية في الثقة بالنفس وفن التواصل — بدون أي تنبؤات مستقبلية وبخصوصية كاملة على جهازك.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <Link href="/palm-reading" className="btn-outline btn-sm">استوديو كف اليد</Link>
          <Link href="/coffee-reading" className="btn-outline btn-sm">استوديو الفنجان</Link>
        </div>
      </div>

      <FaceReadingStudio />
    </div>
  );
}
