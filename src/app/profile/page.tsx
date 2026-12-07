import type { Metadata } from "next";
import Link from "next/link";
import { ProfileDashboard } from "@/components/ProfileDashboard";

export const metadata: Metadata = {
  title: "ملفي الشخصي ودفتر الأحلام والمفضلات",
  description:
    "بطاقتك الفلكية الشخصية (البرج الشمسي والطالع)، سلسلة حضورك اليومي، ودفتر الأحلام والمفضلات المحفوظة للعمل بدون إنترنت في تطبيق أبراج.",
};

export default function ProfilePage() {
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>ملفي الشخصي ودفتر الأحلام</strong>
      </nav>
      <ProfileDashboard />
    </div>
  );
}
