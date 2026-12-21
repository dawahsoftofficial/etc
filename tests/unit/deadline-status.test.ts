import { describe, expect, test } from "vitest";
import { advertStatus, daysBetween, daysLeftLabel, deadlineStatus } from "@/lib/deadline-status";
import { todayInKarachi, toIsoDate } from "@/lib/format";

const today = "2026-12-21";

describe("deadline status", () => {
  test("open while more than three days are left", () => {
    expect(deadlineStatus("2026-12-28", today)).toEqual({ state: "open", daysLeft: 7 });
    expect(deadlineStatus("2026-12-25", today)).toEqual({ state: "open", daysLeft: 4 });
  });

  test("closing soon with three days or fewer left", () => {
    expect(deadlineStatus("2026-12-24", today)).toEqual({ state: "closing", daysLeft: 3 });
    expect(deadlineStatus("2026-12-22", today)).toEqual({ state: "closing", daysLeft: 1 });
  });

  test("the apply-by day itself is still open, as closing today", () => {
    expect(deadlineStatus(today, today)).toEqual({ state: "closing", daysLeft: 0 });
    expect(daysLeftLabel(0)).toBe("Closes today");
  });

  test("closed once the apply-by day has passed", () => {
    expect(deadlineStatus("2026-12-20", today)).toEqual({ state: "closed", daysLeft: -1 });
  });

  test("uses Pakistan's date, not UTC, at the day boundary", () => {
    // 24 Dec 19:30 UTC is already 25 Dec 00:30 in Karachi (UTC+5).
    const pk = toIsoDate(todayInKarachi(new Date("2026-12-24T19:30:00Z")));
    expect(pk).toBe("2026-12-25");
    expect(deadlineStatus("2026-12-24", pk).state).toBe("closed");
    // 24 Dec 18:59 UTC is 24 Dec 23:59 in Karachi: the deadline day is not over yet.
    const lastMinute = toIsoDate(todayInKarachi(new Date("2026-12-24T18:59:00Z")));
    expect(deadlineStatus("2026-12-24", lastMinute)).toEqual({ state: "closing", daysLeft: 0 });
  });

  test("counts days across month and year ends", () => {
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3);
    expect(daysBetween("2026-12-21", "2026-12-21")).toBe(0);
  });

  test("labels days left", () => {
    expect(daysLeftLabel(1)).toBe("1 day left");
    expect(daysLeftLabel(3)).toBe("3 days left");
  });
});

describe("advert status", () => {
  test("portal window: upcoming, open, closing, closed", () => {
    expect(advertStatus("2026-12-25", "2027-01-10", today)).toEqual({ state: "upcoming", daysLeft: null });
    expect(advertStatus("2026-12-15", "2027-01-10", today)).toEqual({ state: "open", daysLeft: 20 });
    expect(advertStatus("2026-12-15", "2026-12-23", today)).toEqual({ state: "closing", daysLeft: 2 });
    expect(advertStatus("2026-10-05", "2026-10-20", today)).toEqual({ state: "closed", daysLeft: null });
  });

  test("the closing day is still open; adverts with no closing date get no status", () => {
    expect(advertStatus("2026-12-01", today, today)).toEqual({ state: "closing", daysLeft: 0 });
    expect(advertStatus("2026-12-01", null, today)).toBeNull();
  });
});
