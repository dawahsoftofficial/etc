"use server";

import { defineAction } from "@/lib/admin/action";
import { updateLocked } from "@/lib/admin/lock";
import type { SaveData } from "@/lib/admin/result";
import { prisma } from "@/lib/db";
import { idInput, publishInput, rollNoSlipForm } from "@/lib/validation/admin";

const date = (iso: string) => new Date(`${iso}T00:00:00.000Z`);
const PATHS = ["/roll-no-slip"];

export const saveRollNoSlip = defineAction({
  permission: "content:write",
  schema: rollNoSlipForm,
  entity: "RollNoSlip",
  action: (i) => (i.id ? "UPDATE" : "CREATE"),
  tags: ["roll-no-slips"],
  async run(input): Promise<SaveData & { title: string }> {
    const data = { title: input.title, testId: input.testId, testDate: date(input.testDate), linkUrl: input.linkUrl, published: input.published, isNew: input.isNew };
    const viewHref = input.published ? "/roll-no-slip" : null;
    if (input.id) {
      await updateLocked(prisma.rollNoSlip, input.id, input.updatedAt, data);
      const r = await prisma.rollNoSlip.findUniqueOrThrow({ where: { id: input.id }, select: { updatedAt: true } });
      return { id: input.id, title: input.title, viewHref, updatedAt: r.updatedAt.toISOString() };
    }
    const r = await prisma.rollNoSlip.create({ data });
    return { id: r.id, title: r.title, redirect: `/admin/roll-no-slips/${r.id}?saved=1`, viewHref, updatedAt: r.updatedAt.toISOString() };
  },
  entityId: (d) => String(d.id),
  summary: (d, i) => `${i.id ? "Updated" : "Created"} roll number slip “${d.title}”`,
  paths: () => PATHS,
});

export const setRollNoSlipPublished = defineAction({
  permission: "content:write",
  schema: publishInput,
  entity: "RollNoSlip",
  action: (i) => (i.published ? "PUBLISH" : "UNPUBLISH"),
  tags: ["roll-no-slips"],
  async run({ id, published }) {
    const r = await prisma.rollNoSlip.update({ where: { id }, data: { published } });
    return { id, title: r.title };
  },
  entityId: (d) => String(d.id),
  summary: (d, i) => `${i.published ? "Published" : "Unpublished"} roll number slip “${d.title}”`,
  paths: () => PATHS,
});

export const deleteRollNoSlip = defineAction({
  permission: "content:delete",
  schema: idInput,
  entity: "RollNoSlip",
  action: "DELETE",
  tags: ["roll-no-slips"],
  async run({ id }) {
    const r = await prisma.rollNoSlip.delete({ where: { id } });
    return { id, title: r.title };
  },
  entityId: (d) => String(d.id),
  summary: (d) => `Deleted roll number slip “${d.title}”`,
  paths: () => PATHS,
});
