import { describe, expect, test } from "vitest";
import { currentAdvert, isAdvertOpen } from "@/lib/advertisements";
import { advertisementForm } from "@/lib/validation/admin";

describe("advertisements", () => {
  test("open until the end of the closing day; no closing date means open", () => {
    expect(isAdvertOpen({ closesOn: "2026-12-28" }, "2026-12-28")).toBe(true);
    expect(isAdvertOpen({ closesOn: "2026-12-28" }, "2026-12-29")).toBe(false);
    expect(isAdvertOpen({ closesOn: null }, "2030-01-01")).toBe(true);
  });

  test("the homepage shows the newest advert that hasn't closed", () => {
    const ads = [
      { id: 3, closesOn: "2026-12-20" },
      { id: 2, closesOn: "2026-12-31" },
      { id: 1, closesOn: null },
    ];
    expect(currentAdvert(ads, "2026-12-18")?.id).toBe(3);
    expect(currentAdvert(ads, "2026-12-21")?.id).toBe(2);
    expect(currentAdvert(ads.slice(0, 2), "2027-01-05")).toBeNull();
  });

  test("form: closing date can't be before the advert date; link must be a path or https", () => {
    const base = { title: "LAT advert", opensOn: "2026-12-18", mediaId: "5", linkUrl: "", closesOn: "" };
    expect(advertisementForm.parse(base)).toMatchObject({ closesOn: null, linkUrl: null, testId: null, published: false, mediaId: 5 });
    expect(advertisementForm.safeParse({ ...base, closesOn: "2026-12-01" }).success).toBe(false);
    expect(advertisementForm.safeParse({ ...base, linkUrl: "http://example.com" }).success).toBe(false);
    expect(advertisementForm.safeParse({ ...base, mediaId: "" }).success).toBe(false);
  });
});
