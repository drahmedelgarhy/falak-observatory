import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return {
    name: "أبراج (Abrag) — المرصد العربي لحظك اليوم وتفسير الأحلام وقراءة الفنجان",
    short_name: "أبراج",
    description:
      "تطبيق ومنصة أبراج العربية: حظك اليوم، خريطة السماء اللحظية، موسوعة تفسير الأحلام الكبرى، استوديو قراءة الفنجان الذكي، وتوافق الأبراج.",
    start_url: `${basePath}/`,
    display: "standalone",
    orientation: "portrait",
    background_color: "#090A0C",
    theme_color: "#090A0C",
    lang: "ar",
    dir: "rtl",
    categories: ["lifestyle", "entertainment", "books"],
    icons: [
      {
        src: `${basePath}/images/app-icon.png`,
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: `${basePath}/favicon.ico`,
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
