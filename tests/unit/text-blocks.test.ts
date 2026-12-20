import { describe, expect, test } from "vitest";
import { textBlocks } from "@/lib/text-blocks";

describe("textBlocks", () => {
  test("a single line is one paragraph", () => {
    expect(textBlocks("One paragraph.")).toEqual([{ type: "p", text: "One paragraph." }]);
  });

  test("blank lines split paragraphs and wrapped lines join", () => {
    expect(textBlocks("First line\ncontinues.\n\nSecond.")).toEqual([
      { type: "p", text: "First line continues." },
      { type: "p", text: "Second." },
    ]);
  });

  test("dash lines become one list, with or without a blank line before it", () => {
    const expected = [
      { type: "p", text: "These include:" },
      { type: "ul", items: ["one", "two"] },
      { type: "p", text: "After." },
    ];
    expect(textBlocks("These include:\n- one\n- two\n\nAfter.")).toEqual(expected);
    expect(textBlocks("These include:\n\n- one\n- two\n\nAfter.")).toEqual(expected);
  });

  test("handles CRLF line endings and empty text", () => {
    expect(textBlocks("A\r\n\r\n- b")).toEqual([
      { type: "p", text: "A" },
      { type: "ul", items: ["b"] },
    ]);
    expect(textBlocks("")).toEqual([]);
  });
});

describe("seeded test purposes (Dec 2026 content update)", async () => {
  const { default: data } = await import("@/prisma/seed-data/mockup.json");
  const purpose = (slug: string) => textBlocks(data.tests.find((t) => t.slug === slug)!.purpose);

  test("USAT lists Part I and Part II between its paragraphs", () => {
    expect(purpose("usat").map((b) => b.type)).toEqual(["p", "p", "ul", "p"]);
    expect(purpose("usat")[2]).toEqual({
      type: "ul",
      items: [
        "Part I: 75 multiple-choice questions on verbal reasoning, quantitative reasoning and subject knowledge.",
        "Part II: written expression, tested through one argumentative essay and one narrative essay.",
      ],
    });
  });

  test("customised tests list the five kinds of test", () => {
    const blocks = purpose("customized");
    expect(blocks.map((b) => b.type)).toEqual(["p", "ul", "p"]);
    expect(blocks[1].type === "ul" && blocks[1].items).toHaveLength(5);
  });

  test("LAT, HAT, HAAT and LAW-GAT are two paragraphs each", () => {
    for (const slug of ["lat", "hat", "haat", "law-gat"]) expect(purpose(slug).map((b) => b.type)).toEqual(["p", "p"]);
  });
});
