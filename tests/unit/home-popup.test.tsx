// @vitest-environment jsdom
import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HomePopup } from "@/components/site/home/HomePopup";
import type { AnswerKeySet } from "@/lib/content/answer-keys";
import type { NoticeRow } from "@/lib/content/types";

afterEach(cleanup);
// jsdom has no modal dialogs
HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
  this.open = true;
};

const TODAY = "2026-12-22";
const notice = (slug: string, over: Partial<NoticeRow> = {}): NoticeRow => ({
  slug,
  title: `Title ${slug}`,
  type: "GENERAL",
  testSlug: null,
  testCode: "General",
  status: "OPEN",
  summary: "",
  publishedAt: "2026-12-01",
  deadline: null,
  isSample: false,
  isNew: true,
  ...over,
});
const key: AnswerKeySet = {
  id: 1,
  slug: "lat-key",
  title: "LAT answer key",
  testCode: "LAT",
  testSlug: "lat",
  testDate: "2026-11-15",
  intro: "",
  fileCount: 2,
  isNew: true,
  papers: [],
};
const tabs = () => screen.queryAllByRole("tab").map((t) => t.textContent);

describe("homepage popup", () => {
  test("renders nothing when nothing is marked new and there is no notice", () => {
    const { container } = render(<HomePopup projects={[]} answerKeys={[]} announcements={[]} notice="" today={TODAY} />);
    expect(container.innerHTML).toBe("");
  });

  test("shows a tab for each kind with new items, with counts, and leaves empty kinds out", () => {
    render(
      <HomePopup
        projects={[notice("usat", { type: "ADMISSION", deadline: "2026-12-30" })]}
        answerKeys={[]}
        announcements={[notice("a1"), notice("a2")]}
        notice=""
        today={TODAY}
      />,
    );
    expect(tabs()).toEqual(["Admission Projects1", "Announcements2"]);
    expect(screen.getByRole("link", { name: /Title usat/ }).getAttribute("href")).toBe("/news/usat");
    expect(screen.queryByText("Notice:")).toBeNull();
  });

  test("links answer keys to their place on the Answer Keys page", () => {
    render(<HomePopup projects={[]} answerKeys={[key]} announcements={[]} notice="" today={TODAY} />);
    expect(tabs()).toEqual(["Answer Keys1"]);
    expect(screen.getByRole("link", { name: /LAT answer key/ }).getAttribute("href")).toBe("/answer-keys#lat-key");
  });

  test("shows the admin's notice at the bottom, even with no tabs", () => {
    render(<HomePopup projects={[]} answerKeys={[]} announcements={[]} notice="Offices closed on 25 December." today={TODAY} />);
    expect(tabs()).toEqual([]);
    expect(screen.getByText("Notice:").parentElement?.textContent).toBe("Notice: Offices closed on 25 December.");
  });
});
