/**
 * Pure date logic for the seasons this site switches on ("Otoño" and
 * "Navidad"), resolved in America/New_York regardless of the visitor's or
 * server's timezone.
 *
 * Mirrors the calendar of the Smart Tap app (smart-tap repo,
 * src/lib/season-schedule.ts), approved by the CEO on 2026-11-01:
 *   - Otoño:   2026-11-02 → 2026-11-24 (2027+: 22-sep → Thanksgiving − 2 days)
 *   - Navidad: 30-nov → 6-jan of the NEXT year (includes Año Nuevo and Reyes)
 * Anything else (Thanksgiving, Black Friday, gaps) shows no season on this site.
 *
 * The inline script in BaseLayout.astro duplicates this logic in plain JS
 * (no imports) so the `data-season` attribute can be set before first paint
 * with zero flash. Keep both in sync — scripts/check-season-calendar.ts runs
 * BOTH against the same dates, so a drift fails the check.
 */

export type WebSeason = "otono" | "navidad" | null;

const FALL_2026 = { start: "2026-11-02", end: "2026-11-24" };

function fallRangeForYear(year: number): { start: string; end: string } {
  if (year === 2026) return FALL_2026;
  const firstDayOfNovember = new Date(Date.UTC(year, 10, 1)).getUTCDay();
  const fourthThursdayMinusTwo = 1 + ((4 - firstDayOfNovember + 7) % 7) + 21 - 2;
  return {
    start: `${year}-09-22`,
    end: `${year}-11-${String(fourthThursdayMinusTwo).padStart(2, "0")}`,
  };
}

/** Christmas that STARTS in `year`: 30 Nov of `year` → 6 Jan of `year + 1`. */
function christmasRangeStartingIn(year: number): { start: string; end: string } {
  return { start: `${year}-11-30`, end: `${year + 1}-01-06` };
}

export function localDateString(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function isFallActive(now: Date = new Date()): boolean {
  const date = localDateString(now);
  const range = fallRangeForYear(Number(date.slice(0, 4)));
  return date >= range.start && date <= range.end;
}

export function isChristmasActive(now: Date = new Date()): boolean {
  const date = localDateString(now);
  const year = Number(date.slice(0, 4));
  // A January date belongs to the Christmas that started the previous year.
  return [year - 1, year].some((y) => {
    const range = christmasRangeStartingIn(y);
    return date >= range.start && date <= range.end;
  });
}

export function activeSeason(now: Date = new Date()): WebSeason {
  if (isFallActive(now)) return "otono";
  if (isChristmasActive(now)) return "navidad";
  return null;
}
