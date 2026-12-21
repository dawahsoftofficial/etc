import { describe, expect, test } from "vitest";
import { applicationView, applicationViewParam } from "@/lib/applications";

const today = "2026-12-18";
const n = (status: "UPCOMING" | "OPEN" | "CLOSING" | "RESULT" | "CLOSED", deadline: string | null, publishedAt = "2026-12-01") => ({ status, deadline, publishedAt });

describe("application directory", () => {
  test("splits notices into new, incoming and past projects", () => {
    expect(applicationView(n("OPEN", "2026-12-28"), today)).toBe("new");
    expect(applicationView(n("CLOSING", today), today)).toBe("new");
    expect(applicationView(n("UPCOMING", null), today)).toBe("incoming");
    expect(applicationView(n("UPCOMING", "2027-01-10"), today)).toBe("incoming");
    expect(applicationView(n("OPEN", "2026-12-17"), today)).toBe("past");
    expect(applicationView(n("CLOSED", "2026-12-28"), today)).toBe("past");
    // an incoming project closed before it got a deadline still shows under Past
    expect(applicationView(n("CLOSED", null), today)).toBe("past");
    expect(applicationView(n("RESULT", null), today)).toBe("past");
  });

  test("leaves out unpublished notices and open ones without a deadline", () => {
    expect(applicationView(n("OPEN", "2026-12-28", "2026-12-19"), today)).toBeNull();
    expect(applicationView(n("UPCOMING", null, "2026-12-19"), today)).toBeNull();
    expect(applicationView(n("OPEN", null), today)).toBeNull();
  });

  test("reads the status parameter", () => {
    expect(applicationViewParam(undefined)).toBe("new");
    expect(applicationViewParam("incoming")).toBe("incoming");
    expect(applicationViewParam("closed")).toBe("past");
    expect(applicationViewParam("other")).toBe("new");
  });
});
