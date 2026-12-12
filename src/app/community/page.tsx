import type { Metadata } from "next";
import Link from "next/link";
import { CommunityHub } from "@/components/CommunityHub";
import { JsonLd } from "@/components/JsonLd";
import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

export const metadata: Metadata = {
  title: "مجتمع أبراج التفاعلي — منشورات، صور، صداقات، وريلز الأبراج",
  description:
    "انضم إلى مجتمع أبراج العربي التفاعلي: أنشئ بروفايلك على نمط إنستغرام، أضف أصدقاء من نفس برجك أو الأبراج المتوافقة، شارك صورك ومنشوراتك المؤرشفة في جوجل، وشاهد ريلز أبراج الرسمية.",
  alternates: {
    canonical: `${SITE_URL}/community`,
  },
};

export default function CommunityPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `مجتمع ${BRAND_NAME_AR} التفاعلي (${BRAND_DOMAIN})`,
    url: `${SITE_URL}/community`,
    inLanguage: "ar",
    description:
      "منصة اجتماعية ثقافية لعشاق الأبراج: بروفايلات تفاعلية، إضافة أصدقاء، منشورات وصور مؤرشفة في جوجل، وريلز رسمية من إدارة أبراج.",
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={schema} />

      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>مجتمع أبراج التفاعلي</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.4rem", marginBottom: "1.5rem" }}>
        <div>
          <span className="eyebrow">
            <span className="eyebrow-rule" />
            ABRAG SOCIAL · مجتمع الأبراج والريلز والصداقات
          </span>
          <h1 className="section-title">مجتمع أبراج التفاعلي</h1>
          <p className="section-subtitle">
            أنشئ بروفايلك الشبيه بإنستغرام، أضف أصدقاءك، شارك صورك وخواطرك لتتأرشف في محرك بحث جوجل، وشاهد ريلز أبراج الحصرية.
          </p>
        </div>

        <Link href="/profile" className="btn-outline btn-sm">
          بروفايلي (نمط إنستغرام) ←
        </Link>
      </div>

      <CommunityHub />
    </div>
  );
}
