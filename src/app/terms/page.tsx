import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/abrag-config";

export const metadata: Metadata = {
  title: "شروط الاستخدام وإخلاء المسؤولية — أبراج نت (abrag.net)",
  description:
    "الشروط والأحكام القانونية والتنويه الثقافي والترفيهي لاستخدام موقع وتطبيق أبراج نت (abrag.net) بدون أي تنبؤات مستقبلية.",
  alternates: {
    canonical: `${SITE_URL}/terms/`,
  },
};

export default function TermsPage() {
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>شروط الاستخدام وإخلاء المسؤولية</strong>
      </nav>

      <article className="prose-editorial" style={{ maxWidth: "840px" }}>
        <span className="eyebrow">آخر تحديث: ديسمبر 2026 · abrag.net</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)", marginTop: "0.4rem" }}>
          شروط الاستخدام وإخلاء المسؤولية
        </h1>

        <h2>1. الطبيعة الثقافية والترفيهية — صفر تنبؤ مستقبلي</h2>
        <p>
          لا يقدّم موقع وتطبيق <strong>أبراج نت (abrag.net)</strong> أي تنبؤات مستقبلية أو ادعاءات بعلم الغيب. جميع مقالات الأبراج اليومية، وتحليل الصفات والتوافق، واستوديوهات قراءة الفنجان وتحليل ملامح الوجه وكف اليد تُقدّم حصراً لأغراض <strong>الترفيه الثقافي، تطوير الذات، وتقديم النصائح الإيجابية العامة</strong>.
        </p>

        <h2>2. عدم الاستبدال بالمشورة المتخصصة</h2>
        <p>
          لا يُعد أي محتوى منشور على المنصة بديلاً عن الاستشارة الطبية أو النفسية أو القانونية أو المالية المتخصصة، ويتحمّل المستخدم وحده مسؤولية قراراته الشخصية والمهنية.
        </p>

        <h2>3. حقوق الملكية الفكرية</h2>
        <p>
          جميع التصاميم والبرمجيات والنصوص التحريرية الأصلية في منصة «أبراج» محمية بحقوق الملكية الفكرية. يُسمح بمشاركة بطاقات «حظك اليوم» والروابط الشخصية على منصات التواصل الاجتماعي مع الإبقاء على نسبتها للمنصة.
        </p>

        <h2>4. الاشتراكات والتواصل</h2>
        <p>
          تُدار اشتراكات VIP داخل التطبيق عبر أنظمة الدفع الرسمية لمتجر <strong>Google Play</strong> و <strong>Apple App Store</strong> و <strong>Huawei AppGallery</strong> وتخضع لسياسات الإلغاء والاسترداد المعتمدة لديها. لأي استفسار راجع{" "}
          <Link href="/privacy" style={{ color: "var(--gold)", textDecoration: "underline" }}>سياسة الخصوصية</Link>{" "}
          أو تواصل معنا عبر صفحة{" "}
          <Link href="/contact" style={{ color: "var(--gold)", textDecoration: "underline" }}>اتصل بنا</Link>.
        </p>
      </article>
    </div>
  );
}
