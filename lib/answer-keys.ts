// Answer key helpers shared by the admin form and the public page. Pure: no server imports.

export const BOOKLET_COLOURS = ["White", "Yellow", "Blue", "Green", "Pink", "Orange", "Red", "Purple", "Grey"] as const;

/** Background swatch for a booklet colour label; null when the label isn't a colour. */
export function colourSwatch(label: string): string | null {
  const map: Record<string, string> = {
    white: "#ffffff",
    yellow: "#facc15",
    blue: "#3b82f6",
    green: "#22c55e",
    pink: "#f472b6",
    orange: "#fb923c",
    red: "#ef4444",
    purple: "#a855f7",
    grey: "#9ca3af",
    gray: "#9ca3af",
  };
  return map[label.trim().toLowerCase()] ?? null;
}

/**
 * Best guess at the paper and booklet colour from a file name such as
 * "F-26-1272-HAT-PHD-II-131226-AnswerKey-Blue.pdf" → { paper: "HAT PHD II", label: "Blue" }. Editors can correct it.
 */
export function guessFromFileName(filename: string): { paper: string; label: string } {
  let base = filename.replace(/\.[^.]+$/, "").replace(/[_]+/g, " ");
  const colour = BOOKLET_COLOURS.find((c) => new RegExp(`(^|[^a-z])${c}([^a-z]|$)`, "i").test(base.split(/answer ?key/i).pop() ?? base));
  if (colour) base = base.replace(new RegExp(`[-\\s]*${colour}\\s*$`, "i"), "");
  const paper = base
    .replace(/answer ?keys?/gi, "")
    .replace(/^F-\d{2}-\d{3,5}-?/i, "")
    .replace(/-?\b\d{6}\b-?/g, " ")
    .replace(/\s*-\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return { paper, label: colour ?? "" };
}

/** Files grouped by paper, in the order editors arranged them. */
export function groupByPaper<F extends { paper: string }>(files: F[]): { paper: string; files: F[] }[] {
  const groups: { paper: string; files: F[] }[] = [];
  for (const f of files) {
    const g = groups.find((x) => x.paper === f.paper);
    if (g) g.files.push(f);
    else groups.push({ paper: f.paper, files: [f] });
  }
  return groups;
}
