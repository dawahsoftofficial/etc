// Which tab of the admissions / projects directory a notice belongs in. Dates are ISO calendar dates, so they compare as strings.
import type { Status } from "@prisma/client";

export type ApplicationView = "new" | "incoming" | "past";

/** The view a `?status=` value selects: "incoming", "closed" (past) or anything else (new). */
export function applicationViewParam(raw: string | undefined): ApplicationView {
  return raw === "incoming" ? "incoming" : raw === "closed" ? "past" : "new";
}

/**
 * New: still taking applications. Incoming: marked Upcoming, dates may not be set yet. Past: deadline gone or closed.
 * Notices not yet published, and ones that are not Upcoming but have no deadline, belong in none.
 */
export function applicationView(n: { status: Status; deadline: string | null; publishedAt: string }, today: string): ApplicationView | null {
  if (n.publishedAt > today) return null;
  if (n.status === "UPCOMING") return "incoming";
  if (!n.deadline) return null;
  return n.deadline < today || (n.status !== "OPEN" && n.status !== "CLOSING") ? "past" : "new";
}
