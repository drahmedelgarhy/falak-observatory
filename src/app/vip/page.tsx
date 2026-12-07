import type { Metadata } from "next";
import Link from "next/link";
import { VipUpgradeClient } from "@/components/VipUpgradeClient";

export const metadata: Metadata = {
  title: "باقة أبراج VIP بلس — تجربة خالية من الإعلانات وميزات متقدمة",
  description:
    "ترقية حسابك في تطبيق أبراج لإزالة جميع الإعلانات والحصول على قراءات غير محدودة للفنجان وتفسير الأحلام وتقارير فلكية متقدمة.",
};

export default function VipPage() {
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>باقة أبراج VIP بلس</strong>
      </nav>
      <VipUpgradeClient />
    </div>
  );
}
