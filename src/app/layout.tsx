import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Tajawal } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NativeAppRuntime } from "@/components/NativeAppRuntime";
import { PageNativeAdsWrapper } from "@/components/PageNativeAdsWrapper";
import { JsonLd } from "@/components/JsonLd";
import { getArabicDates, getLunarTelemetry, getPlanetaryPositions } from "@/lib/astronomy";
import { getPlatformStats } from "@/lib/db";
import {
  ADSENSE_CLIENT_ID,
  APPLE_APP_STORE_MADAR_URL,
  ARTICLE_IMAGE_LIBRARY,
  BRAND_DOMAIN,
  BRAND_NAME_AR,
  GA4_MEASUREMENT_ID,
  GOOGLE_PLAY_APP_URL,
  SITE_URL,
} from "@/lib/abrag-config";
import { SITE_DESCRIPTION_AR, SITE_TITLE_AR } from "@/lib/seo-geo-aeo";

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
  applicationName: BRAND_NAME_AR,
  title: {
    default: SITE_TITLE_AR,
    template: `%s | ${BRAND_NAME_AR}`,
  },
  description: SITE_DESCRIPTION_AR,
  keywords: [
    "أبراج نت",
    "Abrag Net",
    "أبراج",
    "Abrag",
    "abrag.net",
    "الأبراج اليومية",
    "حظك اليوم",
    "توافق الأبراج",
    "صفات الأبراج",
    "برج الحمل",
    "برج الثور",
    "برج الجوزاء",
    "برج السرطان",
    "برج الأسد",
    "برج العذراء",
    "برج الميزان",
    "برج العقرب",
    "برج القوس",
    "برج الجدي",
    "برج الدلو",
    "برج الحوت",
    "تفسير الأحلام",
    "قراءة الفنجان",
    "علماء الأبراج",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "ar_AR",
    url: `${SITE_URL}/`,
    siteName: BRAND_NAME_AR,
    title: SITE_TITLE_AR,
    description: SITE_DESCRIPTION_AR,
    images: [{ url: ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover, width: 1200, height: 675, alt: SITE_TITLE_AR }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE_AR,
    description: SITE_DESCRIPTION_AR,
    images: [ARTICLE_IMAGE_LIBRARY.dailyHoroscopeCover],
  },
  alternates: {
    types: {
      "application/rss+xml": `${SITE_URL}/feed.xml`,
    },
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "أبراج",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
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

  const sitelinkHubs = [
    {
      name: "حظك اليوم والأبراج اليومية",
      description: "تصفّح حظك اليوم والأبراج الـ 12 محدثة يومياً بنصائح عملية في العمل والعاطفة والمال.",
      url: `${SITE_URL}/daily-horoscopes/`,
    },
    {
      name: "توافق الأبراج في الحب والزواج",
      description: "اختبر نسبة التوافق بين أي برجين واستعرض مصفوفة التوافق الكاملة لجميع الأبراج الاثني عشر.",
      url: `${SITE_URL}/compatibility/`,
    },
    {
      name: "موسوعة تفسير الأحلام",
      description: "ابحث في أشهر رموز الأحلام التراثية والنفسية حسب ابن سيرين والنابلسي مع شرح واضح ومنظم.",
      url: `${SITE_URL}/dreams/`,
    },
    {
      name: "مجلة أبراج والمقالات اليومية",
      description: "مقالات يومية متجددة حول صفات وأسرار الأبراج والعلاقات وتطوير الذات بأسلوب ثقافي إيجابي.",
      url: `${SITE_URL}/articles/`,
    },
    {
      name: "علماء وخبراء الأبراج",
      description: "تغطية ثقافية لأشهر علماء وخبراء الأبراج العرب والعالميين ومنهجهم التحريري.",
      url: `${SITE_URL}/astrologers/`,
    },
    {
      name: "قراءة الفنجان والفراسة",
      description: "اكتشف دلالات رموز فنجان القهوة التراثية واستوديوهات تحليل ملامح الوجه وكف اليد الترفيهية.",
      url: `${SITE_URL}/coffee-reading/`,
    },
  ];

  const sitelinksGraphSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: BRAND_NAME_AR,
        alternateName: ["أبراج", "Abrag Net", "Abrag", BRAND_DOMAIN],
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}${ARTICLE_IMAGE_LIBRARY.brandLogo}`,
          width: 512,
          height: 512,
        },
        sameAs: ["https://abrag.net", GOOGLE_PLAY_APP_URL, APPLE_APP_STORE_MADAR_URL],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: BRAND_NAME_AR,
        alternateName: ["أبراج", "Abrag Net", "Abrag", BRAND_DOMAIN],
        url: `${SITE_URL}/`,
        description: SITE_DESCRIPTION_AR,
        inLanguage: "ar",
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/articles/?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#sitelinks`,
        name: `أقسام منصة ${BRAND_NAME_AR} الرئيسية`,
        itemListElement: sitelinkHubs.map((hub, idx) => ({
          "@type": "SiteNavigationElement",
          position: idx + 1,
          name: hub.name,
          description: hub.description,
          url: hub.url,
        })),
      },
    ],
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
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="google-adsense-account" content={ADSENSE_CLIENT_ID} />
        <link rel="alternate" type="text/plain" title="LLMs.txt" href={`${SITE_URL}/llms.txt`} />
        <link rel="alternate" type="text/plain" title="LLMs Full Reference" href={`${SITE_URL}/llms-full.txt`} />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var cap=window.Capacitor;var isLocalPreview=(location.hostname==='127.0.0.1'||location.hostname==='localhost')&&location.search.indexOf('native_preview=1')!==-1;var isNative=(cap&&cap.isNativePlatform&&cap.isNativePlatform())||isLocalPreview;if(isNative){document.documentElement.setAttribute('data-native-app','true');}var t=localStorage.getItem('falak_theme');if(t==='dark'||t==='light'||t==='obsidian'){document.documentElement.setAttribute('data-theme',t);}else if(isNative){document.documentElement.setAttribute('data-theme','light');}}catch(e){}})();`,
          }}
        />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
          crossOrigin="anonymous"
        />
        {GA4_MEASUREMENT_ID ? (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `(function(){var cap=window.Capacitor;var isNative=Boolean(cap&&cap.isNativePlatform&&cap.isNativePlatform());window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};if(!isNative){window.gtag('js',new Date());window.gtag('config','${GA4_MEASUREMENT_ID}',{anonymize_ip:true});}})();`,
              }}
            />
          </>
        ) : null}
      </head>
      <body>
        <JsonLd data={sitelinksGraphSchema} />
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
            <main>
              <PageNativeAdsWrapper>{children}</PageNativeAdsWrapper>
            </main>
            <SiteFooter totalPages={stats.totalIndexablePages} />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
