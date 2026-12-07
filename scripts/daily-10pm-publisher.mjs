#!/usr/bin/env node
/**
 * Abrag.net — 100% FREE Daily 10:00 PM Next-Day Auto-Publisher CLI
 * Schedule on VPS crontab at 10:00 PM daily:
 *   0 22 * * * cd /var/www/abrag && node scripts/daily-10pm-publisher.mjs >> /var/log/abrag-10pm.log 2>&1
 *
 * Example: On Day 1 at 10:00 PM (22:00), automatically generates & publishes Day 2's:
 *   - Daily Roundup Article (>= 1,100 words)
 *   - 12 Individual Daily Zodiac Articles (>= 750 words each, zero future prediction)
 *   - Unified cover image from /images/library/daily-horoscope-cover.jpg
 */

const baseUrl = process.env.ABRAG_INTERNAL_URL || "http://127.0.0.1:3000";

async function main() {
  const cairoParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const p = (t) => cairoParts.find((x) => x.type === t)?.value || "01";
  const todayIso = `${p("year")}-${p("month")}-${p("day")}`;
  const dt = new Date(`${todayIso}T12:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + 1);
  const tomorrowIso = process.argv[2] || dt.toISOString().slice(0, 10);

  console.log(`🌙 [Abrag.net 10 PM Free Publisher] Today: ${todayIso} -> Publishing Next Day: ${tomorrowIso}`);

  try {
    const res = await fetch(`${baseUrl}/api/cron/daily-horoscopes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nextDay10pm: true, dateIso: tomorrowIso }),
    });
    const json = await res.json();
    console.log("✅ Published via running Abrag server:", JSON.stringify(json));
  } catch {
    console.log(
      "ℹ️ Live server not reachable on",
      baseUrl,
      "— static builds auto-compute Today + Tomorrow (10 PM window) automatically on rebuild."
    );
  }
}

main();
