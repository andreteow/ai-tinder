/** "Saturday, 6 December 2026, 9:14 pm" in the user's time zone. */
export function formatNow(now: Date, timeZone?: string): string {
  const tz = safeTz(timeZone);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: tz,
  }).format(now);
}

export function formatDay(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: safeTz(timeZone),
  }).format(new Date(iso));
}

/** Human gap like "about 3 hours" or "2 days". */
export function describeGap(ms: number): string {
  const min = Math.round(ms / 60000);
  if (min < 1) return "less than a minute";
  if (min < 60) return `${min} minute${min === 1 ? "" : "s"}`;
  const h = Math.round(min / 60);
  if (h < 36) return `about ${h} hour${h === 1 ? "" : "s"}`;
  const d = Math.round(h / 24);
  if (d < 14) return `${d} days`;
  const w = Math.round(d / 7);
  return `${w} weeks`;
}

function safeTz(tz?: string): string | undefined {
  if (!tz) return undefined;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return undefined;
  }
}
