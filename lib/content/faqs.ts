import { prisma } from "@/lib/db";
import { cached, TAGS } from "@/lib/cache";
import { htmlToText } from "@/lib/format";
import { FAQ_CATEGORY_ORDER } from "@/lib/labels";
import { sanitizeRichText } from "@/lib/sanitize";
import type { FaqItem } from "./types";

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Answers are rich text; older plain-text answers become paragraphs. Always sanitised before rendering. */
export function faqAnswerHtml(answer: string): string {
  const html = /<[a-z][\s\S]*>/i.test(answer)
    ? answer
    : answer
        .split(/\n\s*\n/)
        .map((p) => `<p>${escape(p.trim()).replace(/\n/g, "<br>")}</p>`)
        .join("");
  return sanitizeRichText(html);
}

export async function _getFaqs(): Promise<FaqItem[]> {
  const rows = await prisma.faq.findMany({
    where: { published: true },
    orderBy: [{ order: "asc" }, { id: "asc" }],
    select: { id: true, category: true, question: true, answer: true },
  });
  // topic by topic, then the editors' order within each topic
  const rank = (c: (typeof rows)[number]["category"]) => FAQ_CATEGORY_ORDER.indexOf(c);
  rows.sort((a, b) => rank(a.category) - rank(b.category));
  return rows.map((f) => {
    const answer = faqAnswerHtml(f.answer);
    return { ...f, answer, answerText: htmlToText(answer) };
  });
}

export const getFaqs = cached(_getFaqs, "faqs:all", [TAGS.faqs]);
