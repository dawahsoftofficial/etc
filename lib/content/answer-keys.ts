import { prisma } from "@/lib/db";
import { cached, TAGS } from "@/lib/cache";
import { groupByPaper } from "@/lib/answer-keys";
import { formatBytes, toIsoDate } from "@/lib/format";
import { fileKind } from "@/lib/upload-rules";

export type AnswerKeyFileItem = { label: string; url: string; fileKind: string; sizeLabel: string };
export type AnswerKeySet = {
  id: number;
  slug: string;
  title: string;
  testCode: string | null;
  testSlug: string | null;
  testDate: string;
  intro: string;
  fileCount: number;
  isNew: boolean;
  papers: { paper: string; files: AnswerKeyFileItem[] }[];
};

/** Published answer key sets, newest test first, with their files grouped by paper. */
export async function _getAnswerKeys(): Promise<AnswerKeySet[]> {
  const rows = await prisma.answerKey.findMany({
    where: { published: true },
    orderBy: [{ testDate: "desc" }, { id: "desc" }],
    include: { test: { select: { code: true, slug: true } }, files: { orderBy: { order: "asc" }, include: { media: true } } },
  });
  return rows.map((k) => ({
    id: k.id,
    slug: k.slug,
    title: k.title,
    testCode: k.test?.code ?? null,
    testSlug: k.test?.slug ?? null,
    testDate: toIsoDate(k.testDate),
    intro: k.intro,
    fileCount: k.files.length,
    isNew: k.isNew,
    papers: groupByPaper(
      k.files.map((f) => ({ paper: f.paper, label: f.label, url: f.media.url, fileKind: fileKind(f.media.mime), sizeLabel: formatBytes(f.media.size) })),
    ).map((g) => ({ paper: g.paper, files: g.files.map(({ paper: _p, ...file }) => file) })),
  }));
}

export const getAnswerKeys = cached(_getAnswerKeys, "answer-keys:all", [TAGS.answerKeys, TAGS.tests, TAGS.media]);
