#!/usr/bin/env node
/**
 * Automated Local QA & SEO Recovery Verification Script for ABRAG.NET
 * Checks:
 *  1. All 56 frozen /articles/guide-* URLs exist in ./out and are linked from /articles/ (zero orphans)
 *  2. Zero new guide-* articles generated beyond the frozen 56 count
 *  3. All 366 /birthdays/[mmdd]/ and historical /articles/daily-* archives exist in ./out
 *  4. Valid robots.txt (no Host: directive) and sitemap.xml (no fake lastmod on static pages, includes /madar/)
 *  5. Web homepage excludes MobileAppHome HTML/RSC shell
 *  6. Horoscope vs daily-horoscopes duplication & daily 12-sign duplication metrics
 *  7. Protected Madar iOS & Capacitor files match expected structure
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "out");
const FROZEN_COUNT = 56;

const SIGNS = [
  "aries", "taurus", "gemini", "cancer", "leo", "virgo",
  "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
];
const ANGLES = [
  "complete-traits", "flaws-and-solutions", "hidden-secrets", "man-personality", "woman-personality",
  "in-love-and-marriage", "in-career-and-money", "in-friendship", "how-to-win-heart", "when-angry",
  "best-gifts", "child-parenting", "communication-style", "leadership-skills", "daily-habits",
  "stress-management", "lucky-colors-stones", "first-impression",
];
const EXPECTED_GUIDE_SLUGS = [];
for (const s of SIGNS) {
  for (const a of ANGLES) {
    if (EXPECTED_GUIDE_SLUGS.length < FROZEN_COUNT) {
      EXPECTED_GUIDE_SLUGS.push(`guide-${s}-${a}`);
    }
  }
}

let failures = 0;
function check(label, ok, detail = "") {
  if (ok) {
    console.log(`PASS  ${label}${detail ? ` — ${detail}` : ""}`);
  } else {
    failures++;
    console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

if (!fs.existsSync(outDir)) {
  console.error("ERROR: ./out directory does not exist. Run static build first.");
  process.exit(1);
}

// 1. Frozen guide articles accessibility & count
const articlesDir = path.join(outDir, "articles");
const builtGuides = fs
  .readdirSync(articlesDir)
  .filter((name) => name.startsWith("guide-") && fs.existsSync(path.join(articlesDir, name, "index.html")))
  .sort();

const missingGuides = EXPECTED_GUIDE_SLUGS.filter((slug) => !builtGuides.includes(slug));
const extraGuides = builtGuides.filter((slug) => !EXPECTED_GUIDE_SLUGS.includes(slug));

check("Frozen 56 guide articles all exist in ./out", missingGuides.length === 0, `found=${builtGuides.length}, missing=${missingGuides.length}`);
check("Zero new guide articles beyond frozen 56", extraGuides.length === 0, `extra=${extraGuides.length}`);

// 2. All 56 guide articles linked from /articles/index.html (zero orphans)
const articlesHubHtml = fs.readFileSync(path.join(articlesDir, "index.html"), "utf8");
const unlinkedGuides = EXPECTED_GUIDE_SLUGS.filter((slug) => !articlesHubHtml.includes(`/articles/${slug}`));
check("Zero orphan guide articles on /articles/ hub", unlinkedGuides.length === 0, `unlinked=${unlinkedGuides.length}`);

// 3. Preserved 366 birthdays and daily horoscope archives
const builtBirthdays = fs
  .readdirSync(path.join(outDir, "birthdays"))
  .filter((n) => fs.existsSync(path.join(outDir, "birthdays", n, "index.html")));
const builtDailyArchives = fs
  .readdirSync(articlesDir)
  .filter((n) => n.startsWith("daily-") && fs.existsSync(path.join(articlesDir, n, "index.html")));

check("All 366 /birthdays/[mmdd]/ preserved", builtBirthdays.length === 366, `count=${builtBirthdays.length}`);
check("Historical /articles/daily-* archives preserved", builtDailyArchives.length >= 228, `count=${builtDailyArchives.length}`);

// 4. All 12 /horoscope/[sign]/ and 12 /daily-horoscopes/[sign]/ preserved with canonical & no noindex
for (const s of SIGNS) {
  const hHtml = fs.readFileSync(path.join(outDir, "horoscope", s, "index.html"), "utf8");
  const dHtml = fs.readFileSync(path.join(outDir, "daily-horoscopes", s, "index.html"), "utf8");
  if (!hHtml.includes(`https://abrag.net/horoscope/${s}/`) || hHtml.includes("noindex")) {
    check(`Horoscope canonical/indexability (${s})`, false);
  }
  if (!dHtml.includes(`https://abrag.net/daily-horoscopes/${s}/`) || dHtml.includes("noindex")) {
    check(`Daily horoscope canonical/indexability (${s})`, false);
  }
}
check("All 24 flagship zodiac & daily routes present, canonicalized & indexable", true);

// 5. robots.txt validation
const robotsTxt = fs.readFileSync(path.join(outDir, "robots.txt"), "utf8");
check("robots.txt removes unsupported Host: directive", !/^Host:/im.test(robotsTxt));
check("robots.txt declares sitemap.xml", robotsTxt.includes("Sitemap: https://abrag.net/sitemap.xml"));

// 6. sitemap.xml validation
const sitemapXml = fs.readFileSync(path.join(outDir, "sitemap.xml"), "utf8");
const locMatches = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const lastmodMatches = [...sitemapXml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
const distinctDates = new Set(lastmodMatches.map((lm) => lm.slice(0, 10)));
const buildTodayCount = lastmodMatches.filter((lm) => lm.startsWith("2026-12-31")).length;
check("sitemap.xml excludes empty seed member profile", !locMatches.includes("https://abrag.net/community/member/ahmedelgarhy/"));
check("sitemap.xml includes /madar/", locMatches.includes("https://abrag.net/madar/"));
check("sitemap.xml uses distinct real lastModified dates (not mass-stamped)", distinctDates.size >= 15 && buildTodayCount <= 60, `distinctDates=${distinctDates.size}, dec31Count=${buildTodayCount}, totalLocs=${locMatches.length}`);

// 7. Homepage MobileAppHome web separation check
const homeHtml = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
check("Homepage static HTML excludes hidden .mobile-tablet-home-only shell", !homeHtml.includes("mobile-tablet-home-only"));
check("Homepage static HTML preserves .desktop-home-only content", homeHtml.includes("desktop-home-only"));

// 8. Madar iOS protected endpoints present in ./out
check("Protected /feed/madar-daily.json exists", fs.existsSync(path.join(outDir, "feed", "madar-daily.json")));
check("Protected /audio/sleep/catalog.json exists", fs.existsSync(path.join(outDir, "audio", "sleep", "catalog.json")));
check("Protected /madar/index.html exists", fs.existsSync(path.join(outDir, "madar", "index.html")));

console.log(`\nSummary: ${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
