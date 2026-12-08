import type { Metadata } from "next";
import Link from "next/link";
import { getArabicDates } from "@/lib/astronomy";
import { BirthChartCalculator } from "@/components/BirthChartCalculator";
import { StoryCardGenerator } from "@/components/StoryCardGenerator";

export const metadata: Metadata = {
  title: "الأدوات الفلكية الذكية — حاسبة البرج الطالع والخريطة الفلكية ومولّد بطاقات الستوري",
  description:
    "احسب برجك الشمسي والبرج الطالع والبرج الصيني ورقم مسار الحياة بدقة، وصمّم بطاقة حظك اليوم الفاخرة للمشاركة على واتساب وإنستغرام.",
};

export default function ToolsHubPage() {
  const dates = getArabicDates();

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>الخريطة الفلكية والأدوات الذكية</strong>
      </nav>

      <div className="section-header-bar" style={{ paddingTop: "0.75rem" }}>
        <div>
          <span className="eyebrow">مختبر أدوات أبراج التفاعلي</span>
          <h1 className="section-title">الخريطة الفلكية، البرج الطالع، وبطاقات المشاركة 3D</h1>
        </div>
      </div>

      <div style={{ borderBottom: "1px solid var(--hairline)" }}>
        <BirthChartCalculator />
      </div>

      <div style={{ marginTop: "2.5rem", borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
        <StoryCardGenerator dateIso={dates.iso} />
      </div>
    </div>
  );
}
