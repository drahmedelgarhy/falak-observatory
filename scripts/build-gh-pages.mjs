#!/usr/bin/env node
/**
 * Builds the 100% static GitHub Pages export (~615 pre-rendered Arabic SEO pages)
 * into ./out while keeping full Next.js API routes untouched for Node/Vercel deployments.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const apiDir = path.join(root, "src", "app", "api");
const backupDir = path.join(root, ".tmp-api-backup");
const outDir = path.join(root, "out");

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
const siteUrlEnv = process.env.NEXT_PUBLIC_SITE_URL || "";
const basePath =
  rawBasePath !== undefined
    ? rawBasePath === "/"
      ? ""
      : rawBasePath
    : siteUrlEnv.includes("abrag.net")
      ? ""
      : "/falak-observatory";
const siteUrl = siteUrlEnv || `https://drahmedelgarhy.github.io${basePath}`;

if (fs.existsSync(apiDir)) {
  if (fs.existsSync(backupDir)) fs.rmSync(backupDir, { recursive: true, force: true });
  fs.renameSync(apiDir, backupDir);
}

try {
  console.log(`🚀 Building static GitHub Pages export (basePath=${basePath})...`);
  execSync("npx next build", {
    stdio: "inherit",
    env: {
      ...process.env,
      GITHUB_PAGES: "1",
      NEXT_PUBLIC_BASE_PATH: basePath,
      NEXT_PUBLIC_SITE_URL: siteUrl,
    },
  });

  // Essential for GitHub Pages so _next/ assets are never stripped by Jekyll
  fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
  console.log("✅ Static export complete in ./out with .nojekyll!");
} finally {
  if (fs.existsSync(backupDir)) {
    fs.renameSync(backupDir, apiDir);
  }
}
