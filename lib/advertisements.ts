// Which adverts are still taking applications. Dates are ISO calendar dates ("2026-12-28"), so they compare as strings.

/** Still open on `today`: no closing date, or it closes today or later. */
export const isAdvertOpen = (a: { closesOn: string | null }, today: string) => !a.closesOn || a.closesOn >= today;

/** The advert the homepage shows: the first (newest) that hasn't closed. Expects newest-first order. */
export const currentAdvert = <T extends { closesOn: string | null }>(adverts: T[], today: string): T | null =>
  adverts.find((a) => isAdvertOpen(a, today)) ?? null;
