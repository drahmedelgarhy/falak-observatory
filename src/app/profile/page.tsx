import type { Metadata } from "next";
import Link from "next/link";
import { InstagramProfileView } from "@/components/InstagramProfileView";

export const metadata: Metadata = {
  title: "ملفي الشخصي (نمط إنستغرام) والأصدقاء والمنشورات",
  description:
    "بروفايلك الشخصي على نمط إنستغرام في منصة أبراج: غيّر صورتك الشخصية، اعرض منشوراتك وريلزك، أدر أصدقاءك وطلبات الصداقة، واحفظ أحلامك ومفضلاتك.",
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
