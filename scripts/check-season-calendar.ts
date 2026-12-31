/**
 * Sanity check for the season calendar. Run with:
 *   node scripts/check-season-calendar.ts        (npm run check:season)
 *
 * It pins the Otoño and Navidad windows (America/New_York) and runs BOTH
 * implementations against the same dates: the typed one in
 * src/lib/season-calendar.ts and the plain-JS copy that BaseLayout.astro
 * inlines in <head> (the one that really decides what visitors see). If
 * somebody edits one and forgets the other, this fails.
 */
import { existsSync, readFileSync } from "node:fs";
import { checkSeasonHome } from "./check-season-home.mjs";
import vm from "node:vm";
import { activeSeason } from "../src/lib/season-calendar.ts";

const homeSource = readFileSync(new URL("../src/components/HomeV3c.astro", import.meta.url), "utf8");
if (!/import\s+SeasonRibbon\s+from\s+["']\.\/SeasonRibbon\.astro["']/.test(homeSource) ||
    !/<SeasonRibbon\s*\/>\s*<header\s+class="site-nav"/.test(homeSource)) {
  throw new Error("HomeV3c must render SeasonRibbon immediately before the header");
}
const builtHome = new URL("../dist/client/index.html", import.meta.url);
if (existsSync(builtHome)) checkSeasonHome(readFileSync(builtHome, "utf8"));

type Expected = "otono" | "navidad" | null;
// [instant (UTC), expected season]. Noon UTC = 07:00/08:00 NY, safely inside the NY day,
// except the explicit boundary rows below that test the NY midnight itself.
const cases: [string, Expected][] = [
  ["2026-11-01T12:00:00Z", null],
  ["2026-11-02T12:00:00Z", "otono"],
  ["2026-11-24T12:00:00Z", "otono"],
  ["2026-11-25T12:00:00Z", null], // Thanksgiving: no season on this site
  ["2026-11-27T12:00:00Z", null], // Black Friday: no season on this site
  ["2026-11-29T12:00:00Z", null],
  ["2026-11-30T12:00:00Z", "navidad"],
  ["2026-12-04T12:00:00Z", "navidad"],
  ["2026-12-25T12:00:00Z", "navidad"],
  ["2026-12-31T12:00:00Z", "navidad"],
  ["2027-01-01T12:00:00Z", "navidad"],
  ["2027-01-06T12:00:00Z", "navidad"],
  ["2027-01-07T12:00:00Z", null],
  ["2027-09-21T12:00:00Z", null],
  ["2027-09-22T12:00:00Z", "otono"],
  ["2027-11-23T12:00:00Z", "otono"],
  ["2027-11-24T12:00:00Z", null],
  ["2027-11-29T12:00:00Z", null],
  ["2027-11-30T12:00:00Z", "navidad"], // recurring: next year's Christmas
  ["2028-01-06T12:00:00Z", "navidad"],
  ["2028-01-07T12:00:00Z", null],
  // New York midnight, not the visitor's/server's: 05:00Z = 00:00 EST.
  ["2026-11-30T04:59:00Z", null],
  ["2026-11-30T05:00:00Z", "navidad"],
  ["2027-01-07T04:59:00Z", "navidad"],
  ["2027-01-07T05:00:00Z", null],
];

// Extract the inline <head> script that sets data-season.
const layout = readFileSync(new URL("../src/layouts/BaseLayout.astro", import.meta.url), "utf8");
const marker = layout.indexOf("(function () {", layout.indexOf("Setea [data-season"));
const end = layout.indexOf("</script>", marker);
if (marker < 0 || end < 0) {
  console.error("FAIL could not find the inline season script in BaseLayout.astro");
  process.exit(1);
}
const inlineScript = layout.slice(marker, end);

function inlineSeason(instant: string): Expected {
  let value: string | null = null;
  const RealDate = Date;
  const fixed = new RealDate(instant).getTime();
  class FakeDate extends RealDate {
    constructor(...args: unknown[]) {
      // @ts-expect-error variadic passthrough
      if (args.length === 0) super(fixed);
      // @ts-expect-error variadic passthrough
      else super(...args);
    }
  }
  const sandbox = {
    Date: FakeDate,
    Intl,
    Number,
    document: { documentElement: { setAttribute: (_k: string, v: string) => (value = v) } },
  };
  vm.runInNewContext(inlineScript, sandbox);
  return value as Expected;
}

let failed = false;
for (const [instant, expected] of cases) {
  const typed = activeSeason(new Date(instant));
  const inline = inlineSeason(instant);
  const ok = typed === expected && inline === expected;
  if (!ok) failed = true;
  console.log(`${ok ? "ok  " : "FAIL"} ${instant} -> lib=${typed} inline=${inline} (expected ${expected})`);
}

if (failed) {
  console.error("season-calendar sanity check FAILED");
  process.exit(1);
}
console.log("season-calendar sanity check passed");
