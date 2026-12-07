import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return {
    name: "أبراج نت (abrag.net) — حظك اليوم والأبراج والترفيه بدون تنبؤات مستقبلية",
    short_name: "أبراج نت",
    description:
      "منصة وتطبيق أبراج نت (abrag.net): حظك اليوم (+750 كلمة يومياً الساعة 10 مساءً)، صفات وعيوب وأسرار الأبراج، أشهر علماء الأبراج، واستوديوهات الفنجان وملامح الوجه وكف اليد الترفيهية.",
    start_url: `${basePath}/`,
    display: "standalone",
    orientation: "portrait",
    background_color: "#040B1A",
    theme_color: "#040B1A",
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
        src: `${basePath}/images/abrag-logo.png`,
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
