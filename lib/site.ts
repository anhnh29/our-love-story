/**
 * Personalization for the couple running this instance. Configured via
 * `NEXT_PUBLIC_*` env vars so the values are available on the client too, with
 * the OurStory wireframe values as defaults.
 */

export const APP_NAME =
  process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Our Love Story";

export const COUPLE_INITIALS =
  process.env.NEXT_PUBLIC_COUPLE_INITIALS?.trim() || "H&H";

/** ISO date (YYYY-MM-DD) the relationship started — drives the home counter. */
export const ANNIVERSARY_DATE =
  process.env.NEXT_PUBLIC_ANNIVERSARY_DATE?.trim() || "2026-04-12";

/** Milliseconds since epoch for the anniversary, at local midnight. */
export function anniversaryStart(): number {
  const t = new Date(`${ANNIVERSARY_DATE}T00:00:00`).getTime();
  return Number.isNaN(t) ? new Date("2021-06-06T00:00:00").getTime() : t;
}

/** "06.06.2021" — display form of the anniversary date. */
export function anniversaryDisplay(): string {
  const d = new Date(anniversaryStart());
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}
