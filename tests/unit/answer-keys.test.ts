import { describe, expect, test } from "vitest";
import { colourSwatch, groupByPaper, guessFromFileName } from "@/lib/answer-keys";

describe("answer key helpers", () => {
  test("guesses the paper and booklet colour from HEC-style file names", () => {
    expect(guessFromFileName("F-26-1272-HAT-PHD-II-131226-AnswerKey-Blue.pdf")).toEqual({ paper: "HAT PHD II", label: "Blue" });
    expect(guessFromFileName("F-26-1269-LAT-151126-AnswerKey-White.pdf")).toEqual({ paper: "LAT", label: "White" });
    expect(guessFromFileName("Manager HR key.docx")).toEqual({ paper: "Manager HR key", label: "" });
  });
  test("groups files by paper in their order", () => {
    const g = groupByPaper([
      { paper: "I", label: "Blue" },
      { paper: "II", label: "Blue" },
      { paper: "I", label: "Pink" },
    ]);
    expect(g.map((x) => [x.paper, x.files.map((f) => f.label)])).toEqual([
      ["I", ["Blue", "Pink"]],
      ["II", ["Blue"]],
    ]);
  });
  test("colour swatches only for colour names", () => {
    expect(colourSwatch(" white ")).toBe("#ffffff");
    expect(colourSwatch("Set A")).toBeNull();
  });
});
