import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { VipUpgradeClient } from "@/components/VipUpgradeClient";

export const metadata: Metadata = {
  title: { absolute: `باقة ${BRAND_NAME_AR} VIP بلس — تجربة بلا إعلانات وميزات متقدمة` },
  description:
    "رقّ حسابك في أبراج نت لإزالة الإعلانات والاستمتاع بقراءات غير محدودة لاستوديوهات الفنجان والوجه والكف وبطاقات الستوري عالية الدقة.",
  alternates: {
    canonical: `${SITE_URL}/vip/`,
  },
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
