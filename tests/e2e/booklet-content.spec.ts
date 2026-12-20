import { test, expect } from "@playwright/test";
import { dismissLatestAnnouncement } from "./fixtures";

// Content from the 2026 A4 Institutional Profile (a4/index.html), the client's current source of truth.

test("leadership: the HEC Chairman, the HEC Executive Director and the ETC CEO, each with their own portrait", async ({ page }) => {
  await page.goto("/about#leadership");
  const section = page.locator("#leadership");
  await expect(section.getByText("Prof. Dr. Niaz Ahmed Akhtar (S.I)")).toBeVisible();
  await expect(section.getByText("Chairman, Higher Education Commission of Pakistan", { exact: true })).toBeVisible();
  await expect(section.getByText("Meritorious Prof. Dr Zia ul Haq (S.I)")).toBeVisible();
  await expect(section.getByText("Executive Director, Higher Education Commission of Pakistan", { exact: true })).toBeVisible();
  await expect(section.getByText("Dr. Muhammad Imtiaz Haider")).toHaveCount(1);
  // each leader shows their own booklet portrait (the Chairman's and Executive Director's were once swapped)
  await expect(section.locator("#chairman img")).toHaveAttribute("src", /niaz-ahmed-akhtar\.webp/);
  await expect(section.locator("#executive-director img")).toHaveAttribute("src", /zia-ul-haq\.webp/);
  await expect(section.locator("#ceo img")).toHaveAttribute("src", /imtiaz-haider\.webp/);
  await expect(section.getByText("Chief Executive Officer, Education Testing Council", { exact: true })).toBeVisible();
  await expect(section).toContainText("For a candidate, a single test result can influence the course of a life.");
  const photos = await section.locator("img").evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).currentSrc));
  expect(new Set(photos).size).toBe(3);
});

test("home: the record in numbers", async ({ page }) => {
  await page.goto("/");
  await dismissLatestAnnouncement(page);
  const numbers = page.locator(`section[aria-labelledby="numbers-title"]`);
  await expect(numbers).toContainText("251,685");
  await expect(numbers).toContainText("203");
  await expect(numbers).not.toContainText("230,685");
});

test("about: HEC's ETC overview (set-up notification, vision, mission, objectives) and current figures", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator("#history")).toContainText("203 test centres in 40 cities");
  const overview = page.locator("#overview");
  await expect(overview).toContainText("No. 19-54 HEC/HRM/14/584, dated 25 January 2017");
  await expect(overview).toContainText("34th meeting");
  await expect(overview).toContainText("United Arab Emirates, Saudi Arabia, Afghanistan, Bangladesh and Sri Lanka");
  await expect(page.locator("#vision")).toContainText("uncompromising commitment to quality, equity and fairness");
  await expect(page.locator("#vision")).toContainText("SAT, GRE and GMAT");
  await expect(page.locator("#vision ol li")).toHaveCount(7);
  await expect(page.locator("#roadmap")).toHaveCount(0);
});

// Content from the client's "Website content update" document (Dec 2026).
test("about: hero and overview wording from the Dec 2026 content update", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("An Autonomous Authority for Independent Testing");
  const overview = page.locator("#overview");
  await expect(overview.getByRole("heading", { name: "Independent, Transparent, Fair and Accountable Assessment" })).toBeVisible();
  await expect(overview).toContainText("can test around 100,000 candidates in a single shift");
});

test("tests: purpose of the test as paragraphs and bullet lists", async ({ page }) => {
  await page.goto("/tests/usat");
  const usat = page.locator("#overview");
  await expect(usat.locator("li")).toHaveText([
    "Part I: 75 multiple-choice questions on verbal reasoning, quantitative reasoning and subject knowledge.",
    "Part II: written expression, tested through one argumentative essay and one narrative essay.",
  ]);
  await expect(usat).toContainText("Scores stay valid for one year.");
  await page.goto("/tests/customized");
  const custom = page.locator("#overview");
  await expect(custom.locator("li")).toHaveCount(5);
  await expect(custom).toContainText("controlled thirteen-step process");
  await page.goto("/tests/law-gat");
  await expect(page.locator("#overview")).toContainText("a pass is valid for life");
});

test("quality: item bank size, expert reviews, item analysis rules, reliability and validity, and the glossary", async ({ page }) => {
  await page.goto("/quality");
  await expect(page.locator("#item-bank")).toContainText("251,685");
  const qa = page.locator("#qa");
  for (const r of ["Content and subject review", "Technical review", "Language review", "Fairness review", "Final review"]) {
    await expect(qa.getByText(r, { exact: true })).toBeVisible();
  }
  const ps = page.locator("#psychometrics");
  await expect(ps).toContainText("fewer than 5%");
  await expect(ps).toContainText("0.7–1.3");
  await expect(ps).toContainText("Mantel–Haenszel");
  await expect(ps).toContainText("Test–retest");
  await expect(ps).toContainText("Criterion relationships");
  const glossary = page.locator("#glossary");
  await expect(glossary.getByRole("heading", { name: "Assessment Glossary" })).toBeVisible();
  await expect(glossary.locator("dt")).toHaveCount(25);
  await expect(page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Glossary" })).toHaveAttribute("href", "#glossary");
});

test("institutions and candidate services carry the booklet's additions", async ({ page }) => {
  await page.goto("/institutions");
  await expect(page.locator("main")).toContainText("251,685 calibrated items");
  await expect(page.locator("main")).toContainText("Pakistan’s embassies");
  await page.goto("/candidate-services");
  const accountable = page.locator("#policies");
  await expect(accountable.getByRole("heading", { name: "How we remain accountable" })).toBeVisible();
  for (const a of ["Published rules", "Communication channels", "Unfair-means hearings", "Post-test review", "Oversight"]) {
    await expect(accountable.getByText(a, { exact: true })).toBeVisible();
  }
});

test("contact details from the booklet", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator("#support")).toContainText("051-90408184");
  await expect(page.locator("#support")).toContainText("etc@hec.gov.pk");
  await expect(page.locator("#office")).toContainText("Higher Education Commission, Islamabad");
  await expect(page.locator("main")).not.toContainText("[to be provided]");
});

test("updated A4 profile: NSCT, result validity, 48 clients and vision", async ({ page }) => {
  await page.goto("/tests/nsct");
  await expect(page.getByRole("heading", { level: 1, name: "National Skill Competency Test" })).toBeVisible();
  await page.goto("/tests/law-gat");
  await expect(page.locator("main dl").first()).toContainText("Lifetime");
  await page.goto("/institutions#clients");
  await expect(page.locator("#client-groups li")).toHaveCount(48);
  await page.goto("/about");
  await expect(page.locator("#vision")).toContainText("Be the enabler for coming generations of students");
  // site photos come from DigitalOcean Spaces, not the app server
  await page.goto("/about#leadership");
  for (const id of ["chairman", "executive-director", "ceo"]) {
    await expect(page.locator(`#${id} img`)).toHaveAttribute("src", /sbsi-cdn\.sgp1\.digitaloceanspaces\.com%2FETC%2Fmockup%2Fsite%2Fleaders/);
  }
});
