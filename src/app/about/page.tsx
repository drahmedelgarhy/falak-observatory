import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

export const metadata: Metadata = {
  title: { absolute: `عن منصة ${BRAND_NAME_AR} — المنهجية التحريرية وسياسة صفر تنبؤ` },
  description:
    "تعرّف على رسالة منصة وتطبيق أبراج نت (abrag.net) ومنهجيتنا في تقديم نصائح يومية عملية ومحتوى ترفيهي ثقافي للأبراج والفنجان بدون أي تنبؤ مستقبلي.",
  alternates: {
    canonical: `${SITE_URL}/about/`,
  },
};

const EDITORS = [
  {
    name: "سلمى الشهابي",
    role: "محررة طباع الشخصيات والنصائح اليومية",
    bio: "متخصصة في التحليل السلوكي لطباع الأبراج وتقديم نصائح يومية عملية للتوازن المهني والعاطفي.",
  },
  {
    name: "د. طارق المنصوري",
    role: "باحث في التراث الثقافي العربي والفراسة",
    bio: "مهتم بتوثيق الموروث الثقافي العربي في قراءة الرموز والفنجان والفراسة بأسلوب ترفيهي بعيد عن التنبؤ بالغيب.",
  },
  {
    name: "ندى العلي",
    role: "محررة العلاقات وتوافق الشخصيات وعلماء الأبراج",
    bio: "تُشرف على ملفات التوافق الـ 144 وموسوعة أشهر خبراء الأبراج وتطوير مهارات التواصل.",
  },
];

export default function AboutPage() {
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: `${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
    url: SITE_URL,
    sameAs: ["https://abrag.net", "https://github.com/drahmedelgarhy/falak-observatory"],
    description:
      "منصة وتطبيق عربي شامل لحَظك اليوم والأبراج اليومية والترفيه وتحليل الشخصيات بدون أي تنبؤات مستقبلية.",
  };

  const peopleSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `فريق تحرير منصة ${BRAND_NAME_AR}`,
    itemListElement: EDITORS.map((ed, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Person",
        name: ed.name,
        jobTitle: ed.role,
        description: ed.bio,
        worksFor: { "@type": "Organization", name: `${BRAND_NAME_AR} (${BRAND_DOMAIN})` },
      },
    })),
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={orgSchema} />
      <JsonLd data={peopleSchema} />

      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>عن منصة {BRAND_NAME_AR}</strong>
      </nav>

      <article className="prose-editorial" style={{ maxWidth: "900px" }}>
        <span className="eyebrow">الهوية المؤسسية · {BRAND_DOMAIN}</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.8vw, 3.1rem)", marginTop: "0.4rem" }}>
          عن منصة وتطبيق «{BRAND_NAME_AR}» ({BRAND_DOMAIN})
        </h1>

        <div className="quick-answer-box">
          <span className="quick-answer-label">سياسة صفر تنبؤ مستقبلي · الترفيه والنصائح العملية فقط</span>
          <p className="quick-answer-text">
            <strong>{BRAND_NAME_AR} ({BRAND_DOMAIN})</strong> منصة عربية رقمية وتطبيق أندرويد مستقل يقدم مقالات يومية مجانية (+750 كلمة لكل برج تُنشر يومياً الساعة 10 مساءً لليوم التالي)، صفات وعيوب ومميزات وأسرار الأبراج، موسوعة أشهر علماء الأبراج، واستوديوهات ترفيهية لقراءة الفنجان وملامح الوجه وكف اليد — <strong>بدون أي تنبؤ مستقبلي أو ادعاء بعلم الغيب مطلقاً</strong>.
          </p>
        </div>

        <h2>منهجيتنا التحريرية وجودة المحتوى</h2>
        <p>
          نلتزم في {BRAND_DOMAIN} بتقديم محتوى عربي راقٍ يجمع بين المتعة الثقافية وتطوير الذات العملي. كل مقالة في المنصة تُكتب لتمنح الزائر نصيحة حقيقية قابلة للتطبيق في عمله، علاقاته، ميزانيته المالية، وصحته اليومية.
        </p>

        <h2>هيئة التحرير والإعداد</h2>
        <div className="hairline-grid-3" style={{ marginTop: "1rem", marginBottom: "2rem" }}>
          {EDITORS.map((ed) => (
            <div key={ed.name} className="hairline-cell">
              <strong className="font-serif" style={{ fontSize: "1.25rem", color: "var(--gold)" }}>
                {ed.name}
              </strong>
              <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>{ed.role}</span>
              <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", margin: 0 }}>{ed.bio}</p>
            </div>
          ))}
        </div>

        <h2>التواصل والدعم الفني للتطبيقات</h2>
        <p>
          للاستفسارات التحريرية، الشراكات الإعلانية، أو الدعم الفني لتطبيق أندرويد (<code>com.abrag.app</code>) وتطبيق الآيفون «مدار» (<code>com.madarlife.app</code> على{" "}
          <a href="https://apps.apple.com/app/id6847967071" target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold)", textDecoration: "underline" }}>
            Apple App Store
          </a>
          )، يمكنك مراسلتنا عبر البريد الرسمي: <code>support@abrag.net</code> أو مراجعة <Link href="/privacy" style={{ color: "var(--gold)", textDecoration: "underline" }}>سياسة الخصوصية</Link> و <Link href="/terms" style={{ color: "var(--gold)", textDecoration: "underline" }}>شروط الاستخدام</Link>.
        </p>
      </article>
    </div>
  );
}
