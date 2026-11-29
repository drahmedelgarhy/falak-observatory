import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return {
    name: "فَلَك — المرصد العربي للأبراج اليومية وتفسير الأحلام وقراءة الفنجان",
    short_name: "فَلَك",
    description:
      "منصة فلكية وثقافية عربية فاخرة: حظك اليوم، خريطة السماء اللحظية، موسوعة تفسير الأحلام الكبرى، استوديو قراءة الفنجان بالذكاء الاصطناعي، وتوافق الأبراج.",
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
        src: `${basePath}/favicon.ico`,
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
