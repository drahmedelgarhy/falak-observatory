import type { Metadata, Viewport } from "next";
import { Cairo, Tajawal } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NativeAppRuntime } from "@/components/NativeAppRuntime";
import { JsonLd } from "@/components/JsonLd";
import { getArabicDates, getLunarTelemetry, getPlanetaryPositions } from "@/lib/astronomy";
import { getPlatformStats } from "@/lib/db";
import { ARTICLE_IMAGE_LIBRARY, BRAND_DOMAIN, BRAND_NAME_AR, SITE_URL } from "@/lib/abrag-config";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-serif",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND_NAME_AR} (${BRAND_DOMAIN}) — حظك اليوم والأبراج اليومية وتوافق الأبراج والترفيه بدون تنبؤات مستقبلية`,
    template: `%s | ${BRAND_NAME_AR}`,
  },
  description:
    "منصة وتطبيق أبراج نت (abrag.net): حظك اليوم ونصائح الأبراج اليومية المحدثة كل يوم الساعة 10 مساءً، صفات وعيوب ومميزات وأسرار الأبراج، أشهر علماء الأبراج، توافق الأبراج، واستوديوهات الفنجان وملامح الوجه وكف اليد الترفيهية بدون أي تنبؤ مستقبلي.",
  keywords: [
    "abrag.net",
    "أبراج نت",
    "حظك اليوم",
    "الأبراج اليومية",
    "توافق الأبراج",
    "صفات الأبراج",
    "عيوب ومميزات الأبراج",
    "أسرار الأبراج",
    "علماء الأبراج المشهورين",
    "قراءة الفنجان الترفيهية",
    "تحليل ملامح الوجه",
    "قراءة الكف الترفيهية",
  ],
  openGraph: {
    type: "website",
    locale: "ar_AR",
    siteName: `${BRAND_NAME_AR} — ${BRAND_DOMAIN}`,
    title: `${BRAND_NAME_AR} (${BRAND_DOMAIN}) — دليلك اليومي الترفيهي للأبراج والنصائح القوية`,
    description:
      "مقالات حظك اليوم الكاملة (+750 كلمة)، أيقونات الأبراج ثلاثية الأبعاد، صفات وعيوب وأسرار الأبراج، واستوديوهات الفنجان والوجه والكف الترفيهية.",
    images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675, alt: "منصة وتطبيق أبراج نت" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_NAME_AR} (${BRAND_DOMAIN}) — حظك اليوم والأبراج اليومية`,
    description: "نصائح يومية قوية، توافق الأبراج، صفات وأسرار الشخصيات، واستوديوهات ترفيهية بلا تنبؤات مستقبلية.",
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#040B1A" },
    { media: "(prefers-color-scheme: light)", color: "#EDF5FF" },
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
    name: `${BRAND_NAME_AR} — ${BRAND_DOMAIN}`,
    alternateName: "أبراج نت للأبراج اليومية والترفيه وتحليل الشخصية",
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
      className={`${cairo.variable} ${tajawal.variable}`}
      suppressHydrationWarning
    >
      <body>
        <JsonLd data={websiteSchema} />
        <JsonLd data={orgSchema} />
        <ThemeProvider>
          <NativeAppRuntime />
          <SiteHeader
            lunar={lunar}
            gregorianDate={dates.gregorian}
            hijriDate={dates.hijri}
            mercuryTransit={mercury ? `عطارد في ${mercury.signNameAr}` : ""}
            venusTransit={venus ? `الزهرة في ${venus.signNameAr}` : ""}
            totalPages={stats.totalIndexablePages}
          />
          <main>{children}</main>
          <SiteFooter totalPages={stats.totalIndexablePages} />
        </ThemeProvider>
      </body>
    </html>
  );
}
