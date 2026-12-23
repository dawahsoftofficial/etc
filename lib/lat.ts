// LAT registration form (/lat/register): dates, addresses and ad-source reading. Client-safe: no server imports.
// Every fact here comes from the LAT announcement of 18 December 2026.
import type { SP } from "./filters";

export const LAT_FORM_PATH = "/lat/register";
export const LAT_PORTAL_URL = "https://etc.hec.gov.pk";
export const LAT_DEADLINE = "Monday 28 December 2026";
/** 28 December 2026, 24:00 in Pakistan. */
const LAT_CLOSES_AT = new Date("2026-12-29T00:00:00+05:00");
export const LAT_HELPLINES = [
  { label: "0334-111-9432", href: "tel:+923341119432" },
  { label: "051-111-119-432", href: "tel:+9251111119432" },
] as const;

export function isLatFormOpen(now: Date = new Date()): boolean {
  return now < LAT_CLOSES_AT;
}

export const LAT_ATTEMPT_LABELS = { NEW: "New to LAT", RETAKING: "Retaking LAT" } as const;

const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

/** The ad source from the page address, carried through the form as hidden fields. */
export function adSource(sp: SP): Record<(typeof UTM_FIELDS)[number], string> {
  return Object.fromEntries(UTM_FIELDS.map((k) => [k, [sp[k]].flat()[0] ?? ""])) as Record<(typeof UTM_FIELDS)[number], string>;
}
