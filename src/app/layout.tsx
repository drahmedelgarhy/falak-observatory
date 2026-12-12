import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Tajawal } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NativeAppRuntime } from "@/components/NativeAppRuntime";
import { JsonLd } from "@/components/JsonLd";
import { getArabicDates, getLunarTelemetry, getPlanetaryPositions } from "@/lib/astronomy";
import { getPlatformStats } from "@/lib/db";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-num",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND_NAME_AR} (${BRAND_DOMAIN}) — المرصد العربي للأبراج اليومية والمجتمع التفاعلي`,
    template: `%s | ${BRAND_NAME_AR}`,
  },
  description:
    "منصة وتطبيق أبراج (abrag.net): حظك اليوم والأبراج اليومية المحدثة كل يوم الساعة 10 مساءً، مجتمع أبراج التفاعلي والريلز، خريطة السماء اللحظية، صفات وأسرار الأبراج، وتوافق الأبراج بدون تنبؤات مستقبلية.",
  keywords: [
    "أبراج",
    "abrag.net",
    "مجتمع أبراج",
    "حظك اليوم",
    "الأبراج اليومية",
    "توافق الأبراج",
    "صفات الأبراج",
    "عيوب ومميزات الأبراج",
    "أسرار الأبراج",
    "علماء الأبراج المشهورين",
    "قراءة الفنجان",
    "تحليل ملامح الوجه",
    "قراءة الكف",
  ],
  openGraph: {
    type: "website",
    locale: "ar_AR",
    siteName: `${BRAND_NAME_AR} — ${BRAND_DOMAIN}`,
    title: `${BRAND_NAME_AR} (${BRAND_DOMAIN}) — المرصد العربي للأبراج اليومية والمجتمع`,
    description:
      "خريطة السماء اللحظية، حظك اليوم الصوتي والمكتوب (+945 كلمة)، مجتمع أبراج التفاعلي، صفات وأسرار الأبراج، وأشهر علماء الأبراج بدون تنبؤات مستقبلية.",
    images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675, alt: "منصة أبراج" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_NAME_AR} (${BRAND_DOMAIN}) — المرصد العربي للأبراج اليومية`,
    description: "حظك اليوم، مجتمع أبراج التفاعلي، خريطة الكواكب اللحظية، وتوافق الأبراج بلا تنبؤات مستقبلية.",
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#061224" },
    { media: "(prefers-color-scheme: light)", color: "#0B276B" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const dates = getArabicDates();
  const lunar = getLunarTelemetry(dates.iso);
  const planets = getPlanetaryPositions(dates.iso);
  const mercury = planets.find((p) => p.id === "mercury");
  const venus = planets.find((p) => p.id === "venus");
  const stats = getPlatformStats();

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND_NAME_AR,
    alternateName: `أبراج — ${BRAND_DOMAIN}`,
    url: SITE_URL,
    inLanguage: "ar",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/articles?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: `${BRAND_NAME_AR} (${BRAND_DOMAIN})`,
    url: SITE_URL,
    logo: `${SITE_URL}${ARTICLE_IMAGE_LIBRARY.brandLogo}`,
    sameAs: ["https://abrag.net", "https://github.com/drahmedelgarhy/falak-observatory"],
  };

  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="dark"
      className={`${tajawal.variable} ${plusJakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('falak_theme');if(t==='dark'||t==='light'||t==='obsidian'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <JsonLd data={websiteSchema} />
        <JsonLd data={orgSchema} />
        <ThemeProvider>
          <AuthProvider>
            <NativeAppRuntime />
            <SiteHeader
              lunar={lunar}
              gregorianDate={dates.gregorian}
              hijriDate={dates.hijri}
              mercuryTransit={mercury ? `عطارد في ${mercury.signNameAr}${mercury.retrograde ? " (تراجع)" : ""}` : ""}
              venusTransit={venus ? `الزهرة في ${venus.signNameAr}` : ""}
              totalPages={stats.totalIndexablePages}
            />
            <main>{children}</main>
            <SiteFooter totalPages={stats.totalIndexablePages} />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
