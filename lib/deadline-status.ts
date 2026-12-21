// Date-based status for homepage cards. Dates are ISO calendar dates ("2026-12-25"); "today" is Pakistan's date
// (toIsoDate(todayInKarachi())), so a deadline stays open for the whole of its day in Pakistan time.

/** Three days or fewer left counts as closing soon. */
export const CLOSING_SOON_DAYS = 3;

export type DeadlineState = "open" | "closing" | "closed";
export type DeadlineStatus = { state: DeadlineState; daysLeft: number };

export type AdvertState = "upcoming" | "open" | "closing" | "closed";
export type AdvertStatus = { state: AdvertState; daysLeft: number | null };

const DAY = 86_400_000;

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to.slice(0, 10)}T00:00:00Z`) - Date.parse(`${from.slice(0, 10)}T00:00:00Z`)) / DAY);
}

/** Open until the end of the apply-by day, closing soon in its last CLOSING_SOON_DAYS days, closed after it. */
export function deadlineStatus(deadline: string, today: string): DeadlineStatus {
  const daysLeft = daysBetween(today, deadline);
  if (daysLeft < 0) return { state: "closed", daysLeft };
  return { state: daysLeft <= CLOSING_SOON_DAYS ? "closing" : "open", daysLeft };
}

/** An advert's portal window: not open yet, open (or closing soon), or closed. Null when it has no closing date. */
export function advertStatus(opensOn: string, closesOn: string | null, today: string): AdvertStatus | null {
  if (!closesOn) return null;
  if (today < opensOn) return { state: "upcoming", daysLeft: null };
  const { state, daysLeft } = deadlineStatus(closesOn, today);
  return { state, daysLeft: state === "closed" ? null : daysLeft };
}

/** "Closes today", "1 day left", "3 days left". */
export function daysLeftLabel(daysLeft: number): string {
  if (daysLeft <= 0) return "Closes today";
  return `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
}
