import { cached, TAGS } from "@/lib/cache";
import { prisma } from "@/lib/db";
import { toIsoDate } from "@/lib/format";

export type RollNoSlipItem = { id: number; title: string; testCode: string | null; testDate: string; linkUrl: string | null; isNew: boolean };

/** Published roll number slip entries, newest test first. */
export async function _getRollNoSlips(): Promise<RollNoSlipItem[]> {
  const rows = await prisma.rollNoSlip.findMany({
    where: { published: true },
    orderBy: [{ testDate: "desc" }, { id: "desc" }],
    include: { test: { select: { code: true } } },
  });
  return rows.map((r) => ({ id: r.id, title: r.title, testCode: r.test?.code ?? null, testDate: toIsoDate(r.testDate), linkUrl: r.linkUrl, isNew: r.isNew }));
}

export const getRollNoSlips = cached(_getRollNoSlips, "roll-no-slips:all", [TAGS.rollNoSlips, TAGS.tests]);

/** "Sunday, 20 December 2026" — the way HEC writes the test date. */
export function longTestDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
