import type { Metadata, Viewport } from "next";
import { Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { JsonLd } from "@/components/JsonLd";
import { getArabicDates, getLunarTelemetry, getPlanetaryPositions } from "@/lib/astronomy";
import { getPlatformStats } from "@/lib/db";

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-serif",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://falak.day";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "فَلَك — المرصد العربي لحظك اليوم وتوقعات الأبراج وتفسير الأحلام وقراءة الفنجان",
    template: "%s | فَلَك",
  },
  description:
    "منصة فَلَك العربية الرائدة: حظك اليوم وتوقعات الأبراج اليومية بخريطة السماء اللحظية، موسوعة تفسير الأحلام لابن سيرين والنابلسي، استوديو قراءة الفنجان بالذكاء الاصطناعي، ومختبر توافق الأبراج.",
  keywords: [
    "حظك اليوم",
    "توقعات الأبراج اليومية",
    "تفسير الأحلام",
    "تفسير الأحلام ابن سيرين",
    "قراءة الفنجان",
    "توافق الأبراج",
    "البرج الطالع",
    "الأبراج 2026",
  ],
  openGraph: {
    type: "website",
    locale: "ar_AR",
    siteName: "فَلَك — المرصد العربي",
    title: "فَلَك — المرصد العربي للأبراج اليومية وتفسير الأحلام وقراءة الفنجان",
    description:
      "خريطة السماء اللحظية، حظك اليوم المفصّل، موسوعة تفسير الأحلام الكبرى، واستوديو قراءة الفنجان بالذكاء الاصطناعي.",
    images: [{ url: "/images/hero-astrolabe.jpg", width: 1408, height: 768, alt: "منصة فَلَك الفلكية" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "فَلَك — المرصد العربي للأبراج والأحلام",
    description: "حظك اليوم، خريطة الكواكب اللحظية، موسوعة تفسير الأحلام، وقراءة الفنجان.",
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#090A0C" },
    { media: "(prefers-color-scheme: light)", color: "#F6F1E9" },
  ],
  width: "device-width",
  initialScale: 1,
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
    name: "فَلَك — المرصد العربي للأبراج وتفسير الأحلام",
    url: SITE_URL,
    inLanguage: "ar",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/dreams?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "فَلَك",
    url: SITE_URL,
    logo: `${SITE_URL}/images/hero-astrolabe.jpg`,
  };

  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="dark"
      className={`${amiri.variable} ${ibmPlexArabic.variable}`}
      suppressHydrationWarning
    >
      <body>
        <JsonLd data={websiteSchema} />
        <JsonLd data={orgSchema} />
        <ThemeProvider>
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
        </ThemeProvider>
      </body>
    </html>
  );
}
