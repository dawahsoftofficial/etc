import { describe, expect, test, vi } from "vitest";
import { createRateLimiter } from "@/lib/rate-limit";
import { adSource, isLatFormOpen } from "@/lib/lat";
import { LAT_CLOSED, LAT_RATE_LIMITED, LAT_STORE_FAILED, latInput, submitLat } from "@/lib/lat-registration";

const person = { fullName: "Ayesha Khan", mobile: "0300 1234567", email: "Ayesha@Example.com", city: "Multan", attempt: "New to LAT" };
const none = { utmSource: null, utmMedium: null, utmCampaign: null, utmContent: null };
const saved = { ...person, mobile: "+923001234567", email: "ayesha@example.com", attempt: "NEW", ...none };

const fd = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const messages = (o: Record<string, unknown>) => latInput.safeParse(o).error?.issues.map((i) => i.message);

describe("closing time", () => {
  test("open until 28 December 2026, 24:00 in Pakistan", () => {
    expect(isLatFormOpen(new Date("2026-12-23T09:00:00+05:00"))).toBe(true);
    expect(isLatFormOpen(new Date("2026-12-28T23:59:59.999+05:00"))).toBe(true);
    expect(isLatFormOpen(new Date("2026-12-29T00:00:00+05:00"))).toBe(false);
  });
});

describe("latInput", () => {
  test("a valid entry parses to what is stored", () => {
    expect(latInput.parse(person)).toEqual(saved);
    expect(latInput.parse({ ...person, attempt: "Retaking LAT" }).attempt).toBe("RETAKING");
  });
  test("an empty form names every field", () => {
    expect(messages({})).toEqual([
      "Full name is required.",
      "Mobile number is required.",
      "Email is required.",
      "City is required.",
      "Choose whether you are new to LAT or retaking it.",
    ]);
  });
  test("Pakistani mobiles are stored one way however they are typed; numbers abroad need a country code", () => {
    for (const m of ["03001234567", "0300-1234567", "+92 300 1234567", "923001234567", "0092 300 1234567", "3001234567", "+92 (0)300 1234567"])
      expect(latInput.parse({ ...person, mobile: m }).mobile, m).toBe("+923001234567");
    expect(latInput.parse({ ...person, mobile: "+44 7700 900123" }).mobile).toBe("+447700900123");
    for (const m of ["12345", "0300123456", "030012345678", "abc", "+92 51 9040000"])
      expect(messages({ ...person, mobile: m }), m).toEqual(["Enter a mobile number like 0300 1234567."]);
  });
  test("a bad email is refused", () => {
    expect(messages({ ...person, email: "bad" })).toEqual(["Enter an email address like name@example.com."]);
  });
  test("the ad source is kept, and an over-long or empty one never blocks a person", () => {
    const r = latInput.parse({ ...person, utm_source: "facebook", utm_medium: " paid ", utm_campaign: "", utm_content: "x".repeat(500) });
    expect(r).toMatchObject({ utmSource: "facebook", utmMedium: "paid", utmCampaign: null });
    expect(r.utmContent).toHaveLength(191);
  });
});

test("adSource takes only the four utm values from the address", () => {
  expect(adSource({ utm_source: ["google", "x"], utm_medium: "cpc", fbclid: "abc" })).toEqual({
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "",
    utm_content: "",
  });
});

describe("submitLat", () => {
  const deps = () => ({
    ip: "203.0.113.9",
    salt: "s",
    now: new Date("2026-12-24T12:00:00+05:00"),
    limiter: createRateLimiter({ limit: 1, windowMs: 60_000 }),
    store: vi.fn(async (_d: unknown, _ipHash: string) => {}),
  });

  test("stores the entry with a hashed IP", async () => {
    const d = deps();
    expect(await submitLat(fd(person), d)).toEqual({ status: "success" });
    expect(d.store).toHaveBeenCalledWith(saved, expect.stringMatching(/^[0-9a-f]{64}$/));
  });
  test("after closing nothing is stored, even from a page left open", async () => {
    const d = { ...deps(), now: new Date("2026-12-29T00:00:00+05:00") };
    expect(await submitLat(fd(person), d)).toMatchObject({ status: "error", formError: LAT_CLOSED });
    expect(d.store).not.toHaveBeenCalled();
  });
  test("a filled honeypot stores nothing", async () => {
    const d = deps();
    expect(await submitLat(fd({ ...person, website: "http://spam" }), d)).toEqual({ status: "success" });
    expect(d.store).not.toHaveBeenCalled();
  });
  test("when we can't take the details, the person is sent to the portal instead", async () => {
    const d = deps();
    await submitLat(fd(person), d);
    expect(await submitLat(fd(person), d)).toMatchObject({ status: "error", formError: LAT_RATE_LIMITED, values: person });
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = { ...deps(), store: vi.fn(async () => Promise.reject(new Error("db down"))) };
    expect(await submitLat(fd(person), broken)).toMatchObject({ status: "error", formError: LAT_STORE_FAILED, values: person });
    log.mockRestore();
    for (const m of [LAT_RATE_LIMITED, LAT_STORE_FAILED]) expect(m).toContain("etc.hec.gov.pk");
  });
});
