// Plain admin text to blocks: a blank line starts a new paragraph, and a run of lines that each start with "- " is a bulleted list.
export type TextBlock = { type: "p"; text: string } | { type: "ul"; items: string[] };

const BULLET = /^\s*-\s+/;

export function textBlocks(text: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  for (const chunk of text.replace(/\r\n?/g, "\n").split(/\n\s*\n/)) {
    const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
    let para: string[] = [];
    const flush = () => {
      if (para.length) blocks.push({ type: "p", text: para.join(" ") });
      para = [];
    };
    for (const line of lines) {
      if (BULLET.test(line)) {
        flush();
        const item = line.replace(BULLET, "");
        const last = blocks.at(-1);
        if (last?.type === "ul") last.items.push(item);
        else blocks.push({ type: "ul", items: [item] });
      } else {
        para.push(line);
      }
    }
    flush();
  }
  return blocks;
}
