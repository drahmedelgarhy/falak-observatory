import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_DOMAIN, SITE_URL } from "@/lib/abrag-config";

export const metadata: Metadata = {
  title: "سياسة الخصوصية — تطبيق وموقع أبراج (Abrag)",
  description:
    "سياسة الخصوصية الكاملة لموقع وتطبيق أبراج (abrag.net / com.abrag.app): بيانات الحساب والمجتمع، ملفات تعريف الارتباط، إعلانات Google AdSense، الكاميرا، والإشعارات.",
  alternates: {
    canonical: `${SITE_URL}/privacy/`,
  },
};

export default function PrivacyPage() {
  return (
    <div className="container" style={{ paddingBottom: "4rem" }}>
      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>سياسة الخصوصية</strong>
      </nav>

      <article className="prose-editorial" style={{ maxWidth: "840px" }}>
        <span className="eyebrow">آخر تحديث: ديسمبر 2026 · {BRAND_DOMAIN} · com.abrag.app</span>
        <h1 className="font-serif" style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)", marginTop: "0.4rem" }}>
          سياسة الخصوصية لتطبيق وموقع «أبراج» (Abrag)
        </h1>
        <p>
          نلتزم في منصة وتطبيق <strong>«أبراج» ({BRAND_DOMAIN})</strong> بحماية خصوصية زوار الموقع ومستخدمي التطبيق وفق أعلى معايير الشفافية والأمان ومتطلبات <strong>Google AdSense</strong> ومتاجر <strong>Google Play</strong> و <strong>Huawei AppGallery</strong> و <strong>Apple App Store</strong>.
        </p>

        <h2>1. البيانات التي يتم حفظها محلياً على جهازك وبيانات الحساب</h2>
        <p>
          الاسم الأول، تاريخ وساعة الميلاد التقريبية، البرج المثبّت، دفتر الأحلام الشخصي، والمفضلات يتم تخزينها <strong>محلياً على جهازك (Local Storage)</strong> لتمكين العمل السريع وتخصيص القراءات الترفيهية. وعند اختيارك تسجيل الدخول طوعياً عبر <strong>Firebase Authentication</strong> (البريد الإلكتروني أو Google) للمشاركة في مجتمع أبراج أو مزامنة باقة VIP، يتم حفظ اسم العرض والصورة والمنشورات في <strong>Cloud Firestore</strong> وفق صلاحيات وصول آمنة. لا نبيع بياناتك الشخصية أبداً لأي طرف ثالث.
        </p>

        <h2>2. استخدام الكاميرا والصور في الاستوديوهات الترفيهية</h2>
        <p>
          يطلب الموقع والتطبيق إذن الكاميرا أو اختيار صورة من المعرض <strong>فقط</strong> عندما تبادر أنت باستخدام استوديوهات قراءة الفنجان أو ملامح الوجه أو كف اليد. تُعالج الصورة لحظياً لاستخلاص التحليل الترفيهي ولا تُنشر للعلن أو تُباع لأي جهة خارجية.
        </p>

        <h2>3. الإشعارات المحلية والتنبيهات الصباحية</h2>
        <p>
          عند موافقتك على تفعيل تنبيهات «حظك اليوم»، يقوم التطبيق بجدولة إشعار محلي على هاتفك في الساعة التي تختارها. يمكنك إيقاف الإشعارات أو تعديل وقتها في أي لحظة من صفحة «ملفي الشخصي» أو من إعدادات نظام الجهاز.
        </p>

        <h2>4. ملفات تعريف الارتباط (Cookies)، تحليلات Google Analytics 4 وإعلانات Google AdSense</h2>
        <p>
          يستخدم موقع <strong>{BRAND_DOMAIN}</strong> خدمة <strong>Google Analytics 4 (GA4)</strong> لقياس إحصائيات الزيارات والأداء بصورة مجمّعة ومجهولة الهوية لتحسين تجربة التصفح، كما تستخدم النسخة المجانية من الموقع خدمة <strong>Google AdSense</strong> وشبكات إعلانية معتمدة في التطبيقات مثل <strong>Google AdMob</strong> و <strong>Huawei Ads Kit</strong> لعرض إعلانات متوافقة مع السياسات، وتُزال جميع الإعلانات فور تفعيل اشتراك «أبراج VIP بلس».
        </p>
        <ul>
          <li>
            تستخدم <strong>Google</strong> بصفتها مورداً خارجياً ملفات تعريف الارتباط (بما في ذلك ملف تعريف الارتباط <strong>DoubleClick / Google</strong>) لعرض الإعلانات للمستخدمين استناداً إلى زياراتهم لموقعنا ومواقع أخرى على الإنترنت.
          </li>
          <li>
            تسمح ملفات تعريف الارتباط الإعلانية لشركة Google وشركائها بعرض إعلانات مخصصة بناءً على اهتمامات المستخدمين وقياس كفاءة الحملات الإعلانية.
          </li>
          <li>
            يمكن للمستخدمين تعطيل الإعلانات المخصصة في أي وقت عبر{" "}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--gold)", textDecoration: "underline" }}
            >
              إعدادات إعلانات Google (adssettings.google.com)
            </a>
            ، أو الاطلاع على كيفية استخدام Google للبيانات في مواقع الشركاء عبر{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--gold)", textDecoration: "underline" }}
            >
              سياسة شركاء Google
            </a>
            ، أو إلغاء الاشتراك لدى مزودي الإعلانات المشاركين عبر{" "}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--gold)", textDecoration: "underline" }}
            >
              aboutads.info/choices
            </a>
            .
          </li>
        </ul>

        <h2>5. حقوقك، حذف بياناتك، والتواصل معنا</h2>
        <p>
          يمكنك مسح تدويناتك وبيانات ملفك الشخصي في أي وقت من صفحة{" "}
          <Link href="/profile" style={{ color: "var(--gold)", textDecoration: "underline" }}>
            ملفي الشخصي
          </Link>{" "}
          أو عبر مسح بيانات المتصفح/التطبيق. ولأي طلب خصوصية أو حذف حساب، تواصل معنا مباشرة عبر صفحة{" "}
          <Link href="/contact" style={{ color: "var(--gold)", textDecoration: "underline" }}>
            اتصل بنا
          </Link>{" "}
          أو على البريد الرسمي:{" "}
          <a href="mailto:ahmed.elgarhy10@gmail.com" style={{ color: "var(--gold)", textDecoration: "underline" }}>
            ahmed.elgarhy10@gmail.com
          </a>
          .
        </p>
      </article>
    </div>
  );
}
