import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://drahmedelgarhy.github.io/falak-observatory";

export const metadata: Metadata = {
  title: "عن منصة أبراج (Abrag) — المنهجية التحريرية وفريق الإعداد والتواصل",
  description:
    "تعرّف على رسالة منصة وتطبيق أبراج، منهجيتنا في رصد منازل القمر وتوثيق موسوعة الأحلام وتراث الفنجان، وفريق التحرير وقنوات التواصل.",
};

const EDITORS = [
  {
    name: "سلمى الشهابي",
    role: "محررة الشؤون الفلكية والتحليل النفسي",
    bio: "متخصصة في التحليل السلوكي لطباع الأبراج وتراث قراءة الرموز العربية بأسلوب صحفي معاصر.",
  },
  {
    name: "د. طارق المنصوري",
    role: "باحث في التراث الفلكي العربي وتعبير الرموز",
    bio: "مهتم بمقارنة التراث العربي في منازل القمر وتعبير الرؤى (ابن سيرين والنابلسي) مع مدارس علم النفس الحديث.",
  },
  {
    name: "ندى العلي",
    role: "محررة العلاقات وتوافق الأبراج والخريطة الفلكية",
    bio: "تُشرف على ملفات التوافق العاطفي الـ 144 وأدلة البرج الطالع والخريطة الشخصية.",
  },
];

export default function AboutPage() {
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "أبراج — Abrag",
    alternateName: "فَلَك — المرصد العربي للأبراج والأحلام",
    url: SITE_URL,
    sameAs: ["https://github.com/drahmedelgarhy/falak-observatory"],
    description:
      "منصة وتطبيق عربي شامل للأبراج اليومية وخريطة السماء اللحظية وموسوعة تفسير الأحلام وقراءة الفنجان وتوافق الأبراج.",
  };

  const peopleSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "فريق تحرير منصة أبراج",
    itemListElement: EDITORS.map((ed, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Person",
        name: ed.name,
        jobTitle: ed.role,
        description: ed.bio,
        worksFor: { "@type": "Organization", name: "أبراج — Abrag" },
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
        <strong style={{ color: "var(--gold)" }}>عن منصة أبراج وفريق التحرير</strong>
      </nav>

      <article className="prose-editorial" style={{ maxWidth: "900px" }}>
        <span className="eyebrow">الهوية المؤسسية · E-E-A-T & ENTITY CLARITY</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.8vw, 3.1rem)", marginTop: "0.4rem" }}>
          عن منصة وتطبيق «أبراج» (Abrag)
        </h1>

        <div
          style={{
            border: "1px solid var(--hairline-strong)",
            background: "var(--bg-surface)",
            padding: "1.25rem 1.4rem",
            marginBlock: "1.25rem",
          }}
        >
          <strong style={{ color: "var(--gold)", display: "block", marginBottom: "0.35rem", fontSize: "0.84rem" }}>
            تعريف سريع بالمنصة
          </strong>
          <p style={{ margin: 0, color: "var(--ink-primary)" }}>
            <strong>«أبراج» (Abrag)</strong> منصة عربية رقمية وتطبيق أندرويد مستقل يجمع بين رصد منازل القمر وحركة الكواكب اللحظية، توقعات الأبراج اليومية والدورية، موسوعة تفسير الأحلام المقارنة (ابن سيرين والنابلسي وعلم النفس)، استوديو قراءة الفنجان التراثي، ومختبر توافق 144 ثنائياً فلكياً.
          </p>
        </div>

        <h2>منهجيتنا التحريرية وجودة المحتوى</h2>
        <p>
          نعتمد في «أبراج» على الوضوح التحريري وتقديم محتوى عربي رصين وممتع بعيداً عن التكرار السطحي. تجمع مقالاتنا بين الحسابات الفلكية اللحظية لحركة القمر والكواكب وبين التراث العربي في الرموز والأحلام مع التزام كامل بالشفافية وتوضيح الطبيعة الثقافية والترفيهية للمحتوى.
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

        <h2>التواصل والدعم الفني للتطبيق</h2>
        <p>
          للاستفسارات التحريرية، الشراكات الإعلانية، أو الدعم الفني لتطبيق أندرويد (`com.abrag.app`)، يمكنك مراسلتنا عبر البريد الرسمي: <code>support@abrag.app</code> أو مراجعة <Link href="/privacy" style={{ color: "var(--gold)", textDecoration: "underline" }}>سياسة الخصوصية</Link> و <Link href="/terms" style={{ color: "var(--gold)", textDecoration: "underline" }}>شروط الاستخدام</Link>.
        </p>
      </article>
    </div>
  );
}
