import type { Metadata } from "next";
import Link from "next/link";
import {
  APPLE_APP_STORE_MADAR_URL,
  BRAND_NAME_AR,
  GOOGLE_PLAY_APP_URL,
  MADAR_IOS_APP_ICON,
  SITE_URL,
} from "@/lib/abrag-config";
import { assetPath } from "@/lib/asset-path";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbNode, buildWebPageNode } from "@/lib/seo-geo-aeo";

export const metadata: Metadata = {
  title: {
    absolute: `تطبيق مدار للآيفون (Madar iOS) — برجك اليومي، 58 صوت نوم، و5 ويدجت | ${BRAND_NAME_AR}`,
  },
  description:
    "التطبيق الرسمي للآيفون والآيباد من أبراج نت: برجك اليومي وطاقة اليوم للـ 12 برجاً، ويدجت شامل قابل للتخصيص، 58 صوتاً استوديو للنوم العميق وتهدئة الأطفال بدون إنترنت، خريطة سماء ميلادك 360°، ومفكرة آمنة بـ Face ID.",
  alternates: {
    canonical: `${SITE_URL}/madar/`,
  },
};

const MADAR_FEATURES = [
  {
    badge: "جديد في 2.2 · تحديث يومي تلقائي",
    title: "برجك اليومي وطاقة اليوم (12 برجاً)",
    desc: "قراءة يومية متجددة تلقائياً لجميع الأبراج الـ 12 تشمل المهنة، الحب، الصداقة وتوافقها، الصحة، المال، الساعة الذهبية، النصيحة الذهبية، وخطوات عملية لليوم.",
  },
  {
    badge: "WidgetKit + Dynamic Island",
    title: "5 ويدجت أصلية لشاشة القفل والشاشة الرئيسية",
    desc: "ويدجت «برجك اليومي وطاقة اليوم» الشامل القابل للتخصيص لأي برج من الـ 12 (صغير، متوسط، كبير شامل، وشاشة القفل) مع تحديث يومي تلقائي في الخلفية، بالإضافة لويدجت القمر، الحدث الفلكي، ومؤقت التركيز الحي.",
  },
  {
    badge: "AVAudioEngine · 58 صوتاً استوديو",
    title: "مكتبة النوم العميق وتهدئة الأطفال بدون إنترنت",
    desc: "58 صوتاً استوديو حقيقياً بتقنية التكرار المتصل Seamless Loop: المطر، أمواج البحر، الغسالات الأربع، شعلة النار، بابور الجاز، الناي الصيني، قطار القضبان القديمة، وقسم خاص لتهدئة الرضّع والأطفال مع معاينة 5 ثوانٍ ومؤقت تلاشي ذكي.",
  },
  {
    badge: "بطاقات 1080×1920 · 4 ثيمات",
    title: "استوديو بطاقة المشاركة الاحترافية",
    desc: "صمّم وشارك بطاقة برجك اليومي وطاقة يومك بـ 4 ألوان فاخرة جاهزة لإنستغرام وواتساب وسناب شات بدقة عالية بضغطة واحدة.",
  },
  {
    badge: "فلك تفاعلي 360° · NASA",
    title: "مرصد السماء وخريطة سماء يوم ميلادك",
    desc: "خريطة تفاعلية لمواقع الشمس والقمر والكواكب السبعة لحظة ميلادك، أطوار القمر اليومية بدقة، تقويم الظواهر الفلكية، وصورة الفضاء اليومية من NASA.",
  },
  {
    badge: "Face ID + CoreHaptics + SwiftData",
    title: "المفكرة الآمنة، التنفس 4-7-8، ومجلة مدار",
    desc: "مفكرة يومية محمية ببصمة الوجه Face ID مع الإملاء الصوتي العربي، استوديو تنفس باهتزازات الآيفون الدقيقة، متتبع المزاج والعادات بتقارير PDF، ومجلة مقالات يومية متجددة.",
  },
];

export default function MadarIosShowcasePage() {
  const pageUrl = `${SITE_URL}/madar/`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildWebPageNode({
        url: pageUrl,
        name: `تطبيق مدار للآيفون (Madar iOS) | ${BRAND_NAME_AR}`,
        description:
          "الصفحة الرسمية والدعم الفني لتطبيق مدار للآيفون والآيباد على Apple App Store.",
      }),
      buildBreadcrumbNode([
        { name: "الرئيسية", url: `${SITE_URL}/` },
        { name: "تطبيق مدار للآيفون", url: pageUrl },
      ]),
      {
        "@type": "SoftwareApplication",
        name: "مدار | التركيز والمزاج اليومي",
        operatingSystem: "iOS 17.0+, iPadOS 17.0+",
        applicationCategory: "ProductivityApplication",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        downloadUrl: APPLE_APP_STORE_MADAR_URL,
        url: pageUrl,
        publisher: {
          "@type": "Organization",
          name: BRAND_NAME_AR,
          url: SITE_URL,
        },
      },
    ],
  };

  return (
    <div className="container" style={{ paddingTop: "1.4rem", paddingBottom: "4.5rem" }}>
      <JsonLd data={schema} />

      <nav className="breadcrumbs" style={{ marginBottom: "1.2rem" }}>
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <strong style={{ color: "var(--gold)" }}>تطبيق مدار للآيفون (Madar iOS)</strong>
      </nav>

      {/* Hero Banner */}
      <section
        style={{
          background: "linear-gradient(135deg, #082F3B 0%, #115363 58%, #07222B 100%)",
          borderRadius: "28px",
          padding: "2rem 1.75rem",
          color: "#ffffff",
          border: "1px solid rgba(158, 229, 238, 0.28)",
          boxShadow: "0 20px 50px rgba(8, 47, 59, 0.22)",
          marginBottom: "2rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1.25rem",
            flexWrap: "wrap",
          }}
        >
          <img
            src={assetPath(MADAR_IOS_APP_ICON)}
            alt="أيقونة تطبيق مدار للآيفون"
            width={88}
            height={88}
            style={{
              borderRadius: "22px",
              border: "2px solid rgba(158, 229, 238, 0.55)",
              boxShadow: "0 12px 28px rgba(0, 0, 0, 0.34)",
              flexShrink: 0,
            }}
          />

          <div style={{ flex: "1 1 280px" }}>
            <span
              style={{
                display: "inline-block",
                fontSize: "0.78rem",
                fontWeight: 700,
                color: "#9EE5EE",
                background: "rgba(158, 229, 238, 0.14)",
                padding: "0.28rem 0.8rem",
                borderRadius: "999px",
                marginBottom: "0.55rem",
              }}
            >
              التطبيق الرسمي للآيفون والآيباد · Apple App Store
            </span>
            <h1
              className="font-serif"
              style={{ fontSize: "clamp(1.65rem, 3.2vw, 2.35rem)", margin: "0 0 0.55rem", color: "#ffffff" }}
            >
              تطبيق مدار للآيفون — برجك اليومي، النوم العميق، والهدوء
            </h1>
            <p style={{ margin: 0, fontSize: "0.96rem", lineHeight: 1.8, color: "#d9f2f5", maxWidth: "66ch" }}>
              تجربة iOS أصلية بالكامل تجمع بين <strong>برجك اليومي وطاقة اليوم للـ 12 برجاً</strong>، و<strong>5 ويدجت أصلية للشاشة الرئيسية وشاشة القفل</strong>، و<strong>58 صوتاً استوديو حقيقياً للنوم العميق وتهدئة الأطفال</strong>، وخريطة سماء ميلادك 360°، ومفكرة محمية بـ Face ID.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
          <a
            href={APPLE_APP_STORE_MADAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.6rem",
              padding: "0.82rem 1.55rem",
              borderRadius: "999px",
              background: "#ffffff",
              color: "#082F3B",
              fontWeight: 800,
              fontSize: "0.95rem",
              textDecoration: "none",
              boxShadow: "0 12px 26px rgba(0, 0, 0, 0.24)",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.08.08 2.16-.54 2.83-1.34z" />
            </svg>
            <span>تحميل مدار مجاناً من App Store</span>
          </a>

          <Link
            href="/sleep"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "0.82rem 1.35rem",
              borderRadius: "999px",
              background: "rgba(255, 255, 255, 0.14)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.9rem",
              textDecoration: "none",
              border: "1px solid rgba(255, 255, 255, 0.28)",
            }}
          >
            جرّب مكتبة الـ 58 صوتاً على الويب ←
          </Link>

          <a
            href={GOOGLE_PLAY_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "0.82rem 1.35rem",
              borderRadius: "999px",
              background: "rgba(255, 255, 255, 0.08)",
              color: "#d9f2f5",
              fontWeight: 700,
              fontSize: "0.88rem",
              textDecoration: "none",
              border: "1px solid rgba(255, 255, 255, 0.22)",
            }}
          >
            نسخة الأندرويد (Google Play)
          </a>
        </div>
      </section>

      {/* Native iOS Features Grid */}
      <section style={{ marginBottom: "2.2rem" }}>
        <div className="section-header-bar" style={{ marginBottom: "1rem" }}>
          <div>
            <span className="eyebrow">
              <span className="eyebrow-rule" />
              مصمّم خصيصاً لقدرات الآيفون (Native SwiftUI &amp; iOS 17+)
            </span>
            <h2 className="section-title">أبرز مميزات تطبيق مدار للآيفون</h2>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: "1rem",
          }}
        >
          {MADAR_FEATURES.map((item) => (
            <article key={item.title} className="editorial-pane" style={{ padding: "1.35rem" }}>
              <span
                style={{
                  display: "inline-block",
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  color: "var(--gold)",
                  marginBottom: "0.45rem",
                }}
              >
                {item.badge}
              </span>
              <h3 className="font-serif" style={{ fontSize: "1.16rem", margin: "0 0 0.5rem" }}>
                {item.title}
              </h3>
              <p style={{ margin: 0, fontSize: "0.89rem", lineHeight: 1.8, color: "var(--ink-secondary)" }}>
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Official Support & Legal Section (App Store Support URL Compliance) */}
      <section className="editorial-pane" style={{ padding: "1.5rem" }}>
        <h2 className="font-serif" style={{ fontSize: "1.28rem", margin: "0 0 0.65rem" }}>
          الدعم الفني، الخصوصية، وإدارة الاشتراكات
        </h2>
        <p style={{ margin: "0 0 0.9rem", fontSize: "0.9rem", lineHeight: 1.85, color: "var(--ink-secondary)" }}>
          تُحفظ بيانات المفكرة اليومية وسجلات المزاج والعادات محلياً على جهازك فقط. ولأي استفسار تقني أو طلب دعم بخصوص تطبيق <strong>مدار للآيفون</strong> أو اشتراك <strong>مدار برو</strong>، يسعدنا تواصلك المباشر عبر البريد الإلكتروني:{" "}
          <a href="mailto:ahmed.elgarhy10@gmail.com" style={{ color: "var(--gold)", fontWeight: 700 }}>
            ahmed.elgarhy10@gmail.com
          </a>
          .
        </p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", fontSize: "0.88rem", fontWeight: 700 }}>
          <Link href="/privacy" style={{ color: "var(--gold)" }}>
            سياسة الخصوصية ←
          </Link>
          <Link href="/terms" style={{ color: "var(--gold)" }}>
            شروط الاستخدام ←
          </Link>
          <Link href="/contact" style={{ color: "var(--gold)" }}>
            صفحة اتصل بنا ←
          </Link>
          <Link href="/daily-horoscopes" style={{ color: "var(--gold)" }}>
            تصفّح الأبراج اليومية على الموقع ←
          </Link>
        </div>
      </section>
    </div>
  );
}
