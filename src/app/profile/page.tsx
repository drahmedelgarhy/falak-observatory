import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { InstagramProfileView } from "@/components/InstagramProfileView";

export const metadata: Metadata = {
  title: { absolute: `ملفي الشخصي والأصدقاء والمنشورات — ${BRAND_NAME_AR}` },
  description:
    "إدارة ملفك الشخصي على منصة أبراج نت: تعديل الصورة الشخصية، عرض المنشورات والريلز، إدارة الأصدقاء، وحفظ المفضلات.",
  alternates: {
    canonical: `${SITE_URL}/profile/`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfilePage() {
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/community">المجتمع</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>ملفي الشخصي</strong>
      </nav>
      <InstagramProfileView />
    </div>
  );
}
