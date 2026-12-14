import type { Metadata } from "next";
import Link from "next/link";
import { Mail, ShieldCheck, MessageSquare, FileText } from "lucide-react";
import { BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: `اتصل بنا — تواصل مع إدارة منصة ${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
  description:
    "طرق التواصل الرسمية مع فريق تحرير وإدارة منصة وتطبيق أبراج (abrag.net) للاستفسارات التحريرية، الخصوصية، الشراكات الإعلانية، وحقوق الملكية الفكرية.",
  alternates: {
    canonical: `${SITE_URL}/contact/`,
  },
};

export default function ContactPage() {
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `اتصل بنا — ${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
    url: `${SITE_URL}/contact/`,
    inLanguage: "ar",
    mainEntity: {
      "@type": "Organization",
      name: `${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
      url: SITE_URL,
      email: "ahmed.elgarhy10@gmail.com",
      founder: { "@type": "Person", name: "Ahmed Elgarhy" },
    },
  };

  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <JsonLd data={contactSchema} />

      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>اتصل بنا</strong>
      </nav>

      <article className="prose-editorial" style={{ maxWidth: "900px" }}>
        <span className="eyebrow">القنوات الرسمية · {BRAND_DOMAIN}</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)", marginTop: "0.4rem" }}>
          اتصل بإدارة منصة وتطبيق «{BRAND_NAME_AR}» ({BRAND_DOMAIN})
        </h1>

        <p>
          نرحّب بتواصلك مع فريق إدارة وتحرير منصة <strong>«{BRAND_NAME_AR}» ({BRAND_DOMAIN})</strong> التابعة لـ <strong>Ahmed Elgarhy</strong>. نلتزم بالرد على جميع الرسائل الواردة خلال <strong>24 إلى 48 ساعة عمل</strong>.
        </p>

        <div
          className="quick-answer-box"
          style={{ marginBlock: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}
        >
          <div>
            <span className="quick-answer-label">البريد الإلكتروني الرسمي للإدارة والتحرير</span>
            <p className="quick-answer-text" style={{ margin: 0 }}>
              <a href="mailto:ahmed.elgarhy10@gmail.com" style={{ color: "var(--gold)", fontWeight: 700, direction: "ltr", display: "inline-block" }}>
                ahmed.elgarhy10@gmail.com
              </a>
            </p>
          </div>
          <a href="mailto:ahmed.elgarhy10@gmail.com" className="btn-primary btn-sm">
            <Mail size={15} />
            <span>إرسال رسالة بريد إلكتروني</span>
          </a>
        </div>

        <h2>أقسام التواصل المتخصصة</h2>
        <div className="hairline-grid-3" style={{ marginTop: "1rem", marginBottom: "2rem" }}>
          <div className="hairline-cell">
            <MessageSquare size={18} style={{ color: "var(--gold)" }} />
            <strong className="font-serif" style={{ fontSize: "1.15rem" }}>التحرير والمحتوى</strong>
            <p style={{ fontSize: "0.85rem", color: "var(--ink-secondary)", margin: 0 }}>
              للاقتراحات التحريرية، التصحيحات، وملاحظات مقالات الأبراج وتفسير الأحلام والتوافق.
            </p>
          </div>

          <div className="hairline-cell">
            <ShieldCheck size={18} style={{ color: "var(--gold)" }} />
            <strong className="font-serif" style={{ fontSize: "1.15rem" }}>الخصوصية وحذف البيانات</strong>
            <p style={{ fontSize: "0.85rem", color: "var(--ink-secondary)", margin: 0 }}>
              لطلبات تعديل أو حذف بيانات الحساب، أو الاستفسار عن ملفات تعريف الارتباط وإعدادات الإعلانات.
            </p>
          </div>

          <div className="hairline-cell">
            <FileText size={18} style={{ color: "var(--gold)" }} />
            <strong className="font-serif" style={{ fontSize: "1.15rem" }}>الشراكات وحقوق الملكية (DMCA)</strong>
            <p style={{ fontSize: "0.85rem", color: "var(--ink-secondary)", margin: 0 }}>
              للاستفسارات الإعلانية والتجارية، أو إشعارات حقوق النشر والملكية الفكرية.
            </p>
          </div>
        </div>

        <h2>روابط السياسات والتعريف بالمنصة</h2>
        <ul>
          <li>
            <Link href="/about" style={{ color: "var(--gold)", textDecoration: "underline" }}>
              عن منصة {BRAND_NAME_AR} وفريق التحرير وسياسة صفر تنبؤ مستقبلي
            </Link>
          </li>
          <li>
            <Link href="/privacy" style={{ color: "var(--gold)", textDecoration: "underline" }}>
              سياسة الخصوصية وإفصاح ملفات تعريف الارتباط والإعلانات (Google AdSense)
            </Link>
          </li>
          <li>
            <Link href="/terms" style={{ color: "var(--gold)", textDecoration: "underline" }}>
              شروط الاستخدام وإخلاء المسؤولية القانونية
            </Link>
          </li>
        </ul>
      </article>
    </div>
  );
}
