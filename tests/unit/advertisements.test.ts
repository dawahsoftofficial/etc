import { describe, expect, test } from "vitest";
import { advertisementForm } from "@/lib/validation/admin";

describe("advertisements", () => {
  test("form: closing date can't be before the advert date; link must be a path or https", () => {
    const base = { title: "LAT advert", opensOn: "2026-12-18", mediaId: "5", linkUrl: "", closesOn: "" };
    expect(advertisementForm.parse(base)).toMatchObject({ closesOn: null, linkUrl: null, testId: null, published: false, mediaId: 5 });
    expect(advertisementForm.safeParse({ ...base, closesOn: "2026-12-01" }).success).toBe(false);
    expect(advertisementForm.safeParse({ ...base, linkUrl: "http://example.com" }).success).toBe(false);
    expect(advertisementForm.safeParse({ ...base, mediaId: "" }).success).toBe(false);
  });
});
