import { AxeBuilder } from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { isLatFormOpen } from "../../lib/lat";
import { EDITOR, login } from "./fixtures";

const prisma = new PrismaClient();
const EMAIL = "e2e+lat@etc.test";

test.use({ viewport: { width: 375, height: 812 } });
test.beforeEach(async ({ request }) => {
  expect((await request.post("/api/test/reset-limits")).status()).toBe(204);
});
test.afterAll(async () => {
  await prisma.latRegistration.deleteMany({ where: { email: EMAIL } });
  await prisma.$disconnect();
});

const submit = (page: Page) => page.getByRole("button", { name: "Save and continue to step 2" }).click();

async function fill(page: Page, city: string) {
  await page.getByLabel(/^Full name/).fill("=E2E Candidate");
  await page.getByLabel(/^Mobile number/).fill("0300-1234567");
  await page.getByLabel(/^Email/).fill(EMAIL);
  await page.getByLabel(/^City/).fill(city);
  await page.getByLabel(/^New or retaking/).selectOption("Retaking LAT");
}

test.describe("while open", () => {
  test.skip(!isLatFormOpen(), "The form closed on 28 December 2026");

  test("mistakes are named and nothing typed is lost; the page fits a phone and is accessible", async ({ page }) => {
    await page.goto("/lat/register");
    await expect(page.getByText("Closes Monday 28 December 2026, 24:00")).toBeVisible();
    await page.getByLabel(/^City/).fill("Multan");
    await submit(page);
    await expect(page.getByText("Please correct 4 fields below.")).toBeVisible();
    await expect(page.getByLabel(/^City/)).toHaveValue("Multan");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test("an entry is saved once with its first ad source, points to the portal, and reaches the admin list and export", async ({ page }) => {
    for (const [source, city] of [["facebook", "Multan"], ["google", "Quetta"]]) {
      await page.goto(`/lat/register?utm_source=${source}&utm_medium=paid&utm_campaign=lat-dec-2026&utm_content=video-1`);
      await fill(page, city);
      await submit(page);
      const done = page.getByRole("status").filter({ hasText: "Your details are received" });
      await expect(done).toBeFocused();
      await expect(done).toContainText("Portal not opening?");
      await expect(done.getByRole("link", { name: /etc\.hec\.gov\.pk/ })).toHaveAttribute("href", "https://etc.hec.gov.pk");
    }
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    const rows = await prisma.latRegistration.findMany({ where: { email: EMAIL } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ mobile: "+923001234567", city: "Quetta", attempt: "RETAKING", utmSource: "facebook", utmMedium: "paid", utmCampaign: "lat-dec-2026", utmContent: "video-1" });
    expect(rows[0].ipHash).toMatch(/^[0-9a-f]{64}$/);

    await page.setViewportSize({ width: 1280, height: 800 });
    await login(page, EDITOR);
    await page.goto("/admin/lat-registrations?q=quetta&attempt=retaking");
    await expect(page.getByRole("row", { name: /E2E Candidate/ })).toContainText("facebook / paid");
    const res = await page.request.get("/admin/lat-registrations/export?q=quetta");
    const csv = await res.text();
    expect(csv).toContain(`"'=E2E Candidate","923001234567"`);
    expect(csv).not.toContain(rows[0].ipHash);
  });
});

test("the export is refused when signed out", async ({ request }) => {
  const res = await request.get("/admin/lat-registrations/export", { maxRedirects: 0 });
  expect([302, 307, 401]).toContain(res.status());
});
