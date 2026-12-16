import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return {
    id: "/",
    name: "أبراج — حظك اليوم وتوافق الأبراج",
    short_name: "أبراج",
    description:
      "منصة وتطبيق أبراج (abrag.net): حظك اليوم وتوافق الأبراج في الحب والزواج، موسوعة تفسير الأحلام، والمجتمع التفاعلي للترفيه الثقافي والنصائح العملية.",
    start_url: `${basePath}/?source=pwa`,
    scope: `${basePath}/`,
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#061224",
    theme_color: "#061224",
    lang: "ar",
    dir: "rtl",
    categories: ["lifestyle", "entertainment", "books"],
    icons: [
      {
        src: `${basePath}/icons/icon-192x192.png`,
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: `${basePath}/icons/icon-512x512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: `${basePath}/icons/icon-maskable-512x512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: `${basePath}/icons/apple-touch-icon.png`,
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "حظك اليوم والأبراج الـ 12",
        short_name: "حظك اليوم",
        url: `${basePath}/daily-horoscopes/`,
        icons: [{ src: `${basePath}/icons/icon-192x192.png`, sizes: "192x192", type: "image/png" }],
      },
      {
        name: "توافق الأبراج في الحب والزواج",
        short_name: "التوافق",
        url: `${basePath}/compatibility/`,
        icons: [{ src: `${basePath}/icons/icon-192x192.png`, sizes: "192x192", type: "image/png" }],
      },
      {
        name: "موسوعة تفسير الأحلام الكبرى",
        short_name: "تفسير الأحلام",
        url: `${basePath}/dreams/`,
        icons: [{ src: `${basePath}/icons/icon-192x192.png`, sizes: "192x192", type: "image/png" }],
      },
      {
        name: "مجلة أبراج والمقالات",
        short_name: "المجلة",
        url: `${basePath}/articles/`,
        icons: [{ src: `${basePath}/icons/icon-192x192.png`, sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
