import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { ADMIN, chooseSamplePdf, deleteInAdmin, dismissLatestAnnouncement, login, publish } from "./fixtures";

const prisma = new PrismaClient();

test.afterAll(async () => {
  // safety net: the tests delete these through the admin panel themselves
  await prisma.advertisement.deleteMany({ where: { title: { startsWith: "E2E " } } });
  await prisma.resource.deleteMany({ where: { title: { startsWith: "E2E " } } });
  await prisma.$disconnect();
});

test.describe("home", () => {
  test("the homepage popup, when it opens, closes with Escape and stays closed for the rest of the visit", async ({ page }) => {
    await page.goto("/");
    const dialog = page.getByRole("dialog", { name: "What’s new at ETC" });
    // it only opens when an admin marked something new or set a notice, and the popup is switched on
    if (!(await dialog.isVisible().catch(() => false))) test.skip(true, "Nothing for the popup to show");
    await expect(dialog.getByRole("button", { name: "Close" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.reload();
    await page.getByRole("button", { name: "Pause news ticker" }).click();
    await expect(dialog).toBeHidden();
  });

  test("renders DB content", async ({ page }) => {
    await page.goto("/");
    await dismissLatestAnnouncement(page);
    await expect(page.getByRole("heading", { level: 1, name: "Education Testing Council" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "News & Updates" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "On this page" }).getByRole("link")).toHaveCount(5);
    await expect(page.getByRole("region", { name: "Our Record in Numbers" }).getByText("Candidates tested", { exact: true })).toBeVisible();
    await expect(page.locator("main :is(#quote-title, #services-title, #protect-title, #journeys-title, #tests-title, #home-tests, #home-results, #home-notices)")).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Candidate shortcuts" })).toHaveCount(0);
    const adverts = page.getByRole("complementary", { name: "Advertisements" });
    await expect(adverts.getByRole("link", { name: "All advertisements" })).toHaveAttribute("href", "/advertisements");
  });

  // The seed has no adverts, so this test publishes its own.
  test("a published advert is listed on the homepage and opens its file", async ({ page }) => {
    const title = "E2E Admission advert";
    await login(page, ADMIN);
    await page.goto("/admin/advertisements/new");
    await page.getByLabel(/^Title/).fill(title);
    await chooseSamplePdf(page);
    await publish(page);
    await page.goto("/");
    await dismissLatestAnnouncement(page);
    await expect(page.locator("#home-adverts").getByRole("link", { name: title })).toHaveAttribute("href", /\.pdf$/);
    await deleteInAdmin(page, "advertisements", title);
  });

  test("News & Updates tabs switch between admissions and notifications", async ({ page }) => {
    // the seed has no notifications, so publish one
    const title = "E2E Notification";
    await login(page, ADMIN);
    await page.goto("/admin/notifications/new");
    await page.getByLabel(/^Title/).fill(title);
    await chooseSamplePdf(page);
    await publish(page);

    await page.goto("/");
    await dismissLatestAnnouncement(page);
    const tabs = page.getByRole("tablist", { name: "News and updates" });
    await expect(tabs.getByRole("tab", { name: "Admissions" })).toHaveAttribute("aria-selected", "true");
    // Incoming first, then Open, then Past
    const lists = page.getByRole("tabpanel").getByRole("heading", { level: 3 });
    await expect(lists).toHaveText([/^Incoming/, /^Open/, /^Past/]);
    await expect(page.getByRole("link", { name: "All admissions / projects" })).toHaveAttribute("href", "/open-applications");
    await tabs.getByRole("tab", { name: "Notifications" }).click();
    await expect(page.getByRole("list", { name: "Notifications" }).getByRole("link", { name: title })).toBeVisible();
    await expect(page.getByRole("link", { name: "All notifications" })).toHaveAttribute("href", "/resources?type=notification");
    await deleteInAdmin(page, "notifications", title);
  });

  test("Resources tabs show answer keys, syllabi and sample papers beside other resources", async ({ page }) => {
    await page.goto("/");
    await dismissLatestAnnouncement(page);
    const tabs = page.getByRole("tablist", { name: "Resources" });
    await expect(tabs.getByRole("tab", { name: "Answer Keys" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("link", { name: "Roll Number Slips" })).toHaveAttribute("href", "/roll-no-slip");
    await tabs.getByRole("tab", { name: "Syllabus" }).click();
    await expect(page.getByRole("list", { name: "Syllabi" }).getByRole("link").first()).toBeVisible();
    await tabs.getByRole("tab", { name: "Sample Papers" }).click();
    await expect(page.getByRole("list", { name: "Sample papers" }).getByRole("link").first()).toBeVisible();
    const other = page.getByRole("complementary", { name: "Other Resources" });
    await expect(other.getByRole("link", { name: /Test Calendar/ })).toHaveAttribute("href", "/test-calendar");
    await expect(other.getByRole("link", { name: /Important Instructions/ })).toHaveAttribute("href", "/resources?type=guide");
    await expect(other.getByRole("link", { name: /FAQs/ })).toHaveAttribute("href", "/faqs");
  });
});

test("application directory separates new, incoming and past projects", async ({ page }) => {
  await page.goto("/open-applications");
  await expect(page.getByRole("heading", { level: 1, name: "Open Applications" })).toBeVisible();
  const status = page.getByRole("navigation", { name: "Application status" });
  await expect(status.getByRole("link", { name: "New projects" })).toHaveAttribute("aria-current", "page");
  await status.getByRole("link", { name: "Incoming projects" }).click();
  await expect(page).toHaveURL(/status=incoming/);
  await status.getByRole("link", { name: "Past projects" }).click();
  await expect(page).toHaveURL(/status=closed/);
  const closed = page.getByRole("list", { name: "Past projects" });
  await expect(closed.getByRole("link", { name: /View notice for Recruitment test for Federal Directorate of Education posts/ })).toHaveAttribute(
    "href",
    "/news/recruit-fde-2026",
  );
});

test("candidate directory switches to past test sessions", async ({ page }) => {
  await page.goto("/candidates");
  await expect(page.getByRole("heading", { level: 1, name: "List of Candidates" })).toBeVisible();
  const period = page.getByRole("navigation", { name: "Session period" });
  await expect(period.getByRole("link", { name: "Upcoming sessions" })).toHaveAttribute("aria-current", "page");
  await period.getByRole("link", { name: "Past sessions" }).click();
  await expect(page).toHaveURL(/session=past/);
  const past = page.getByRole("list", { name: "Past test sessions" });
  await expect(past.getByRole("link", { name: /Test details for LAW-GAT Q4 2026/ })).toHaveAttribute("href", "/tests/law-gat#schedule");
});

test("results archive filters by test and search term", async ({ page }) => {
  await page.goto("/results");
  await expect(page.getByRole("heading", { level: 1, name: "Test Results" })).toBeVisible();
  await page.getByLabel("Related test").selectOption("usat");
  await expect(page).toHaveURL(/test=usat/);
  const notices = page.getByRole("list", { name: "Result notices" });
  await expect(notices.getByRole("link", { name: "USAT September 2026 results announced" })).toHaveAttribute(
    "href",
    "/news/usat-result-sep-2026",
  );
  await expect(notices.getByRole("link", { name: "LAT first session 2026 results announced" })).toHaveCount(0);
  await page.getByLabel("Search result notices").fill("no-matching-result-for-e2e");
  await expect(page.getByText("No results match your filters.")).toBeVisible();
  await page.getByRole("link", { name: "Reset filters" }).click();
  await expect(page).toHaveURL(/\/results$/);
  await expect(notices.getByRole("link", { name: "LAT first session 2026 results announced" })).toBeVisible();
});

const STATIC_PAGES: [string, string[]][] = [
  ["/about", ["overview", "history", "mandate", "vision", "governance", "leadership"]],
  ["/quality", ["workflow", "item-bank", "psychometrics", "qa", "security"]],
  ["/institutions", ["services", "process", "clients", "enquiry"]],
  ["/candidate-services", ["schedule", "register", "admit-card", "results", "test-day", "accessibility", "policies", "unfair-means"]],
];

for (const [path, anchors] of STATIC_PAGES) {
  test(`${path} renders with one h1 and its nav anchors`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res!.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    for (const id of anchors) await expect(page.locator(`#${id}`), `#${id} on ${path}`).toHaveCount(1);
  });
}

test("about shows the three leadership messages from the database", async ({ page }) => {
  await page.goto("/about#leadership");
  const section = page.locator("#leadership");
  await expect(section.locator("section")).toHaveCount(3);
  await expect(section.getByText("Executive Director, Higher Education Commission")).toBeVisible();
});

test("institutions lists clients by sector and shows the enquiry form", async ({ page }) => {
  await page.goto("/institutions");
  await expect(page.locator("#clients").getByText("Quaid-i-Azam University")).toBeVisible();
  await expect(page.getByLabel(/Organization/)).toBeVisible();
});

test("candidate services schedule table comes from the database", async ({ page }) => {
  await page.goto("/candidate-services");
  await expect(page.locator("#schedule tbody tr")).toHaveCount(5);
  await expect(page.locator("#schedule").getByText("LAW-GAT Q4 2026", { exact: true })).toBeVisible();
});

test("quality workflow tabs switch by keyboard", async ({ page }) => {
  await page.goto("/quality");
  const first = page.getByRole("tab", { name: /Test blueprint/ });
  await first.click();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("tab", { name: /Item development/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { level: 3, name: "Item development" })).toBeVisible();
});

test("quality workflow advances automatically with a fade", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/quality#workflow");
  const workflow = page.locator("#workflow");
  await workflow.getByRole("tabpanel").scrollIntoViewIfNeeded();
  await expect(workflow.getByRole("tab", { name: /Item development/ })).toHaveAttribute("aria-selected", "true", { timeout: 14_000 });
  await expect(workflow.getByRole("tabpanel")).toHaveCSS("transition-duration", "0.3s");
  await expect(workflow.getByRole("button", { name: /autoplay|play workflow/i })).toHaveCount(0);
});

test.describe("tests", () => {
  test("directory filters by purpose and level with URL state", async ({ page }) => {
    await page.goto("/tests");
    await expect(page.locator("#test-grid article")).toHaveCount(7);
    await page.getByRole("link", { name: "Postgraduate & scholarships" }).click();
    await expect(page).toHaveURL(/category=postgraduate/);
    await expect(page.locator("#test-grid article")).toHaveCount(2);
    await page.getByRole("link", { name: "PhD", exact: true }).click();
    await expect(page.locator("#test-grid article")).toHaveCount(1);
    await expect(page.getByText("Showing 1 of 7 tests")).toBeVisible();
    await page.goto("/tests?category=licensing&level=PhD");
    await expect(page.getByText("No tests match these filters.").first()).toBeVisible();
    await expect(page.locator("#compare-body tr")).toHaveCount(7);
  });

  test("/tests/usat shows the TOS table with Common Core total 45", async ({ page }) => {
    await page.goto("/tests/usat");
    await expect(page.getByRole("heading", { level: 1, name: "Undergraduate Studies Admission Test" })).toBeVisible();
    const row = page.getByRole("row", { name: /Common Core total/ });
    await expect(row).toContainText("45");
    await page.getByRole("tab", { name: "USAT-M" }).click();
    await expect(page.getByText("Physics 8 • Chemistry 8 • Biology 14")).toBeVisible();
  });

  test("/tests/customized shows By agreement and the enquiry route", async ({ page }) => {
    await page.goto("/tests/customized");
    await expect(page.locator("#fees").getByText("By agreement")).toBeVisible();
    await expect(page.getByRole("link", { name: "Submit an enquiry" })).toHaveAttribute("href", "/institutions#enquiry");
  });

  test("/tests/unknown is 404 with the test-not-found page", async ({ page }) => {
    const res = await page.goto("/tests/unknown");
    expect(res!.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Test Not Found" })).toBeVisible();
  });
});

test.describe("news", () => {
  test("filter by type=result shows only results and keeps URL state", async ({ page }) => {
    await page.goto("/news?type=result");
    const chips = page.locator("#notice-list").getByTestId("status-chip");
    await expect(chips.first()).toBeVisible();
    for (const chip of await chips.all()) await expect(chip).toHaveText("Result announced");
    await expect(page.getByLabel("Notice type")).toHaveValue("result");
  });

  test("changing a filter updates the list and the URL", async ({ page }) => {
    await page.goto("/news");
    await page.getByLabel("Related test").selectOption("usat");
    await expect(page).toHaveURL(/test=usat/);
    await expect(page.locator("#notice-list li").first()).toContainText("USAT");
  });

  test("no matches shows the empty state with a reset link", async ({ page }) => {
    await page.goto("/news?q=zzzzzz");
    await expect(page.getByText("No notices match your filters.")).toBeVisible();
    await page.getByRole("link", { name: "Reset filters" }).click();
    await expect(page).toHaveURL(/\/news$/);
  });

  // Review Focus 4
  test("garbage params render normally", async ({ page }) => {
    for (const q of ["?page=999", "?page=abc", "?type=foo", "?test=nope&period=7"]) {
      const res = await page.goto("/news" + q);
      expect(res!.status(), q).toBe(200);
      await expect(page.locator("#notice-list li").first()).toBeVisible();
    }
  });

  test("pagination moves to page 2 and focuses the result count", async ({ page }) => {
    await page.goto("/news");
    await page.getByRole("link", { name: "Page 2" }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByRole("status").filter({ hasText: /Showing 9–/ })).toBeFocused();
  });

  test("a notice page renders body, attachments and related notices", async ({ page }) => {
    await page.goto("/news/usat-reg-dec-2026");
    await expect(page.getByRole("heading", { level: 1, name: "USAT December 2026 session: registration open" })).toBeVisible();
    await expect(page.getByText(/Candidates must register and pay through the official ETC portal only/)).toBeVisible();
    await expect(page.getByRole("link", { name: "USAT candidate instructions" })).toHaveAttribute("href", /sample\.pdf$/);
    await expect(page.getByRole("heading", { name: "Related Notices" })).toBeVisible();
  });

  test("/news/unknown is 404 with the notice-not-found page", async ({ page }) => {
    const res = await page.goto("/news/unknown");
    expect(res!.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Notice Not Found" })).toBeVisible();
  });
});

test.describe("resources, faqs, contact", () => {
  test("/resources?type=guide shows only guides, with PDF links", async ({ page }) => {
    await page.goto("/resources?type=guide");
    await expect(page.locator("#resource-list > li")).toHaveCount(9);
    await expect(page.locator("#resource-list a").first()).toHaveAttribute("href", /\.pdf$/);
    await expect(page.getByLabel("Resource type")).toHaveValue("guide");
  });

  test("resources search with no match shows the empty state", async ({ page }) => {
    await page.goto("/resources?q=zzzz");
    await expect(page.getByText("No resources match your filters.")).toBeVisible();
  });

  test("FAQ search filters live and counts results", async ({ page }) => {
    await page.goto("/faqs");
    await expect(page.getByRole("status")).toHaveText("19 questions");
    await page.getByLabel("Search questions").fill("admit card");
    await expect(page.getByRole("status")).toHaveText("4 questions matching “admit card”");
    await page.getByLabel("Search questions").fill("zzzz");
    await expect(page.getByText("No questions match your search.")).toBeVisible();
  });

  test("FAQ topics filter and the accordion opens an answer", async ({ page }) => {
    await page.goto("/faqs");
    await page.getByRole("group", { name: "Topics" }).getByRole("button", { name: "Applying & fees" }).click();
    await expect(page.getByRole("status")).toHaveText("2 questions");
    const q = page.getByRole("button", { name: /How much does each test cost\?/ });
    await q.click();
    await expect(q).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText(/LAT Rs\. 2,000/)).toBeVisible();
  });

  // Not followed: the help desk is an outside site.
  test("/contact redirects to HEC's online help desk", async ({ request }) => {
    const res = await request.get("/contact", { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers().location).toBe("https://onlinehelp.hec.gov.pk");
  });
});
