import { describe, expect, it } from "vitest";
import { settingsInput } from "@/lib/validation/content";
import { settingsDefaults } from "@/prisma/seed-data/settings";

describe("announcement popup setting", () => {
  const parse = (announcementPopup: unknown) => settingsInput.parse({ ...settingsDefaults, announcementPopup }).announcementPopup;

  it("is on by default", () => {
    expect(settingsDefaults.announcementPopup).toBe("on");
  });

  it("reads the admin switch: checked submits 'on', unchecked submits nothing", () => {
    expect(parse("on")).toBe("on");
    expect(parse(undefined)).toBe("off");
  });

  it("keeps the stored values as they are", () => {
    expect(parse("off")).toBe("off");
    expect(parse("true")).toBe("on");
  });
});

describe("popup notice setting", () => {
  it("is empty by default and limited to 500 characters", () => {
    expect(settingsDefaults.popupNotice).toBe("");
    expect(settingsInput.safeParse({ ...settingsDefaults, popupNotice: "  Offices closed  " }).data?.popupNotice).toBe("Offices closed");
    expect(settingsInput.safeParse({ ...settingsDefaults, popupNotice: "x".repeat(501) }).success).toBe(false);
  });
});
