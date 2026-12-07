import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "سياسة الخصوصية — تطبيق وموقع أبراج (Abrag)",
  description:
    "سياسة الخصوصية الكاملة لتطبيق وموقع أبراج (com.abrag.app): كيف نتعامل مع الكاميرا، الإشعارات المحلية، التخزين بدون إنترنت، والإعلانات.",
};

export default function PrivacyPage() {
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>سياسة الخصوصية</strong>
      </nav>

      <article className="prose-editorial" style={{ maxWidth: "840px" }}>
        <span className="eyebrow">آخر تحديث: ديسمبر 2026 · معرّف التطبيق: com.abrag.app</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)", marginTop: "0.4rem" }}>
          سياسة الخصوصية لتطبيق وموقع «أبراج» (Abrag)
        </h1>
        <p>
          نلتزم في منصة وتطبيق <strong>«أبراج» (Abrag)</strong> بحماية خصوصية مستخدمينا وبياناتهم الشخصية وفق أعلى معايير الأمان ومتطلبات متاجر <strong>Google Play</strong> و <strong>Huawei AppGallery</strong> و <strong>Apple App Store</strong>.
        </p>

        <h2>1. البيانات التي يتم حفظها محلياً على جهازك فقط</h2>
        <p>
          الاسم الأول، تاريخ وساعة الميلاد، البرج المثبّت، دفتر الأحلام الشخصي، والمفضلات يتم تخزينها <strong>محلياً على جهازك (Local Storage)</strong> لتمكين العمل السريع بدون إنترنت وتخصيص قراءاتك اليومية. لا نبيع هذه البيانات ولا نشاركها مع أي طرف ثالث.
        </p>

        <h2>2. استخدام الكاميرا والصور في «استوديو قراءة الفنجان»</h2>
        <p>
          يطلب التطبيق إذن الكاميرا أو اختيار صورة من المعرض <strong>فقط</strong> عندما تبادر أنت باستخدام ميزة «قراءة الفنجان». تُستخدم الصورة لحظياً لتحليل الرموز وتوليد القراءة الترفيهية ثم تُحذف من الذاكرة المؤقتة ولا يتم الاحتفاظ بها أو نشرها على أي خادم.
        </p>

        <h2>3. الإشعارات المحلية والتنبيهات الصباحية</h2>
        <p>
          عند موافقتك على تفعيل تنبيهات «حظك اليوم»، يقوم التطبيق بجدولة إشعار محلي على هاتفك في الساعة التي تختارها. يمكنك إيقاف الإشعارات أو تعديل وقتها في أي لحظة من صفحة «ملفي الشخصي» أو من إعدادات نظام أندرويد.
        </p>

        <h2>4. الإعلانات والاشتراكات</h2>
        <p>
          قد تعرض النسخة المجانية إعلانات عبر شبكات معتمدة مثل <strong>Google AdMob</strong> أو <strong>Huawei Ads Kit</strong> وفق سياسات الإعلانات الخاصة بها، وتُزال جميع الإعلانات فور تفعيل باقة «أبراج VIP بلس».
        </p>

        <h2>5. حقوقك وحذف بياناتك</h2>
        <p>
          يمكنك مسح جميع تدويناتك وبيانات ملفك الشخصي في أي وقت عبر زر الحذف في صفحة <Link href="/profile" style={{ color: "var(--gold)", textDecoration: "underline" }}>ملفي الشخصي</Link> أو عبر مسح بيانات التطبيق من إعدادات هاتفك. لأي استفسار متعلق بالخصوصية تواصل معنا عبر صفحة <Link href="/about" style={{ color: "var(--gold)", textDecoration: "underline" }}>من نحن وتواصل معنا</Link>.
        </p>
      </article>
    </div>
  );
}
