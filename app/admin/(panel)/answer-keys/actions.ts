"use server";

import { defineAction } from "@/lib/admin/action";
import { updateLocked } from "@/lib/admin/lock";
import type { SaveData } from "@/lib/admin/result";
import { prisma } from "@/lib/db";
import { answerKeyForm, idInput, publishInput } from "@/lib/validation/admin";

const date = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

export const saveAnswerKey = defineAction({
  permission: "content:write",
  schema: answerKeyForm,
  entity: "AnswerKey",
  action: (i) => (i.id ? "UPDATE" : "CREATE"),
  tags: ["answer-keys"],
  async run(input): Promise<SaveData & { title: string }> {
    const data = {
      slug: input.slug,
      title: input.title,
      testId: input.testId,
      testDate: date(input.testDate),
      intro: input.intro,
      published: input.published,
      isNew: input.isNew,
    };
    const files = input.files.map((f, order) => ({ mediaId: f.mediaId, paper: f.paper, label: f.label, order }));
    const viewHref = input.published ? `/answer-keys#${input.slug}` : null;

    if (input.id) {
      const id = input.id;
      await prisma.$transaction(async (tx) => {
        await updateLocked(tx.answerKey, id, input.updatedAt, data);
        await tx.answerKeyFile.deleteMany({ where: { answerKeyId: id } });
        await tx.answerKeyFile.createMany({ data: files.map((f) => ({ ...f, answerKeyId: id })) });
      });
      const after = await prisma.answerKey.findUniqueOrThrow({ where: { id }, select: { updatedAt: true } });
      return { id, title: input.title, viewHref, updatedAt: after.updatedAt.toISOString() };
    }
    const created = await prisma.answerKey.create({ data: { ...data, files: { create: files } } });
    return {
      id: created.id,
      title: created.title,
      redirect: `/admin/answer-keys/${created.id}?saved=1`,
      viewHref,
      updatedAt: created.updatedAt.toISOString(),
    };
  },
  entityId: (d) => String(d.id),
  summary: (d, i) => `${i.id ? "Updated" : "Created"} answer keys “${d.title}”`,
  paths: () => ["/answer-keys"],
});

export const setAnswerKeyPublished = defineAction({
  permission: "content:write",
  schema: publishInput,
  entity: "AnswerKey",
  action: (i) => (i.published ? "PUBLISH" : "UNPUBLISH"),
  tags: ["answer-keys"],
  async run({ id, published }) {
    const k = await prisma.answerKey.update({ where: { id }, data: { published } });
    return { id, title: k.title };
  },
  entityId: (d) => String(d.id),
  summary: (d, i) => `${i.published ? "Published" : "Unpublished"} answer keys “${d.title}”`,
  paths: () => ["/answer-keys"],
});

export const deleteAnswerKey = defineAction({
  permission: "content:delete",
  schema: idInput,
  entity: "AnswerKey",
  action: "DELETE",
  tags: ["answer-keys"],
  async run({ id }) {
    const k = await prisma.answerKey.delete({ where: { id } });
    return { id, title: k.title };
  },
  entityId: (d) => String(d.id),
  summary: (d) => `Deleted answer keys “${d.title}”`,
  paths: () => ["/answer-keys"],
});
