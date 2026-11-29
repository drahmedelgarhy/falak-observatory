import type { NextConfig } from "next";

const isGhPages = process.env.GITHUB_PAGES === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  ...(isGhPages
    ? {
        output: "export",
        trailingSlash: true,
        basePath,
        assetPrefix: basePath,
      }
    : {}),
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["node:sqlite"],
  poweredByHeader: false,
  compress: true,
};

export default nextConfig;
