import { expect, type Page } from "@playwright/test";

export type Account = { email: string; password: string };

export const ADMIN: Account = { email: process.env.ADMIN_EMAIL ?? "", password: process.env.ADMIN_PASSWORD ?? "" };
// Test-only editor created by global-setup; the password exists only in this test fixture.
export const EDITOR: Account = { email: "e2e+editor@etc.test", password: "e2e-editor-password-123" };

export async function login(page: Page, who: Account) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

/** Picks the seeded sample PDF in an admin form's file field. */
export async function chooseSamplePdf(page: Page) {
  await page.getByRole("button", { name: "Choose…" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("Search by file name or alt text").fill("sample.pdf");
  await dialog.getByRole("button", { name: /sample\.pdf/ }).first().click();
}

/** Saves the open admin form as published. */
export async function publish(page: Page) {
  await page.getByRole("switch", { name: "Published" }).check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Saved$/ })).toBeVisible();
}

/**
 * Deletes an item from its admin list (needs a signed-in admin). Published test content is removed this way, not in the
 * database, so the site's cache is refreshed and later tests don't see it.
 */
export async function deleteInAdmin(page: Page, section: string, title: string) {
  await page.goto(`/admin/${section}?q=${encodeURIComponent(title)}`);
  const menu = page.locator(`summary[aria-label="Actions for ${title}"]`);
  await menu.click();
  await page.getByRole("button", { name: "Delete…" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete", exact: true }).click();
  await expect(menu).toHaveCount(0);
}

/** Closes the homepage popup when it opened. It only opens when something is marked new or a notice is set. */
export async function dismissLatestAnnouncement(page: Page) {
  const dialog = page.locator("dialog#home-popup[open]");
  if (await dialog.isVisible().catch(() => false)) await dialog.getByRole("button", { name: "Close" }).click();
}
