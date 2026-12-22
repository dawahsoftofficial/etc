import { describe, expect, test } from "vitest";
import { activeSection, HEADER_NAV, HELP_DESK_URL } from "@/lib/nav";

describe("header menu", () => {
  test("Get in Touch goes to HEC's online help desk", () => {
    expect(HELP_DESK_URL).toBe("https://onlinehelp.hec.gov.pk");
    expect(HEADER_NAV.find((i) => i.id === "contact")?.href).toBe(HELP_DESK_URL);
  });


  test("news and resources share one menu", () => {
    expect(HEADER_NAV.map((i) => i.label)).toEqual(["About ETC", "Tests & Assessments", "Quality & Methods", "News & Resources", "Gallery", "Get in Touch"]);
    const news = HEADER_NAV.find((i) => i.id === "news")!;
    expect(news.groups?.map((g) => g.label)).toEqual(["News & Updates", "Resources"]);
    expect(news.links).toEqual(news.groups!.flatMap((g) => g.links));
    expect(news.button).toEqual(["Results", "/results"]);
    expect(news.groups![0].links.map(([label]) => label)).toEqual(["Admissions / Projects", "Notifications", "Advertisements"]);
    expect(news.groups![0].links[0][2]?.map(([label, href]) => [label, href])).toEqual([
      ["New Projects", "/open-applications"],
      ["Past Projects", "/open-applications?status=closed"],
      ["Incoming Projects", "/open-applications?status=incoming"],
    ]);
    expect(news.groups![1].links.map(([label]) => label)).toEqual([
      "Answer Keys",
      "Roll No Slip",
      "Content Weightages / Syllabus",
      "Sample Papers",
      "Test Calendar",
      "Important Instructions & SOPs / Guidelines",
      "FAQs",
    ]);
  });

  test("news, project, advert and resource pages all highlight News & Resources", () => {
    for (const p of ["/news", "/news/some-notice", "/results", "/answer-keys", "/advertisements", "/resources", "/open-applications", "/candidates", "/roll-no-slip", "/test-calendar", "/faqs"])
      expect(activeSection(p)).toBe("news");
    expect(activeSection("/gallery")).toBe("gallery");
  });
});
