import { describe, expect, test } from "vitest";
import { activeSection, HEADER_NAV } from "@/lib/nav";

describe("header menu", () => {
  test("news and resources share one menu", () => {
    expect(HEADER_NAV.map((i) => i.label)).toEqual(["About ETC", "Tests & Assessments", "Quality & Methods", "News & Resources", "Gallery", "Get in Touch"]);
    const news = HEADER_NAV.find((i) => i.id === "news")!;
    expect(news.groups?.map((g) => g.label)).toEqual(["News & notices", "Resources"]);
    expect(news.links).toEqual(news.groups!.flatMap((g) => g.links));
    expect(news.links.map(([, href]) => href)).toEqual(
      expect.arrayContaining(["/advertisements", "/results", "/answer-keys", "/resources", "/resources?type=notification"]),
    );
  });

  test("news, results, adverts and resource pages all highlight News & Resources", () => {
    for (const p of ["/news", "/news/some-notice", "/results", "/answer-keys", "/advertisements", "/resources"]) expect(activeSection(p)).toBe("news");
    expect(activeSection("/gallery")).toBe("gallery");
  });
});
