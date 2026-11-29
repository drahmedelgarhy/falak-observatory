#!/usr/bin/env node
/**
 * FALAK 100,000-Article Automated Drip Content Factory (CLI / Cron Runner)
 *
 * Usage:
 *   node scripts/batch-content-factory.mjs --seed=10000 --run=25 --category=dreams
 *   node scripts/batch-content-factory.mjs --daily-horoscopes
 *
 * Designed to run on Linux Cron / GitHub Actions / Vercel Cron with safe drip rates
 * (50–250 articles/day) to scale smoothly past 100,000+ indexed Arabic SEO pages
 * without triggering Google Scaled Content Abuse penalties.
 */

const baseUrl = process.env.FALAK_BASE_URL || "http://localhost:3000";
const adminSecret = process.env.ADMIN_SECRET || "falak-admin-2026";
const cronSecret = process.env.CRON_SECRET || "falak-dev-cron-secret";

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [k, v] = arg.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  })
);

async function main() {
  if (args["daily-horoscopes"]) {
    console.log("🌙 Running Daily 12-Sign Horoscope Automation...");
    const res = await fetch(`${baseUrl}/api/cron/daily-horoscopes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-cron-secret": cronSecret,
      },
      body: JSON.stringify({ dateIso: args.date || new Date().toISOString().slice(0, 10) }),
    });
    console.log("Daily Cron Result:", await res.json());
  }

  if (args.seed) {
    const limit = Number(args.seed) || 5000;
    console.log(`📚 Seeding structured Arabic SEO Keyword Matrix (${limit} keywords)...`);
    const res = await fetch(`${baseUrl}/api/factory/seed-matrix`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-secret": adminSecret,
      },
      body: JSON.stringify({ limit }),
    });
    console.log("Matrix Seed Result:", await res.json());
  }

  if (args.run) {
    const count = Number(args.run) || 10;
    const category = args.category || "all";
    const provider = args.provider || "auto";
    console.log(`⚡ Generating ${count} unique SEO articles (category=${category}, provider=${provider})...`);
    const res = await fetch(`${baseUrl}/api/factory/run`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-secret": adminSecret,
      },
      body: JSON.stringify({ count, category, provider }),
    });
    console.log("Batch Run Result:", await res.json());
  }

  if (!args["daily-horoscopes"] && !args.seed && !args.run) {
    console.log(`
FALAK 100K Content Factory CLI
Examples:
  node scripts/batch-content-factory.mjs --daily-horoscopes
  node scripts/batch-content-factory.mjs --seed=5000
  node scripts/batch-content-factory.mjs --run=25 --category=dreams --provider=auto
`);
  }
}

main().catch((err) => {
  console.error("Factory CLI Error:", err);
  process.exit(1);
});
