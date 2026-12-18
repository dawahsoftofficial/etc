"use server";

import { defineAction, UserFacingError } from "@/lib/admin/action";
import { updateLocked } from "@/lib/admin/lock";
import type { SaveData } from "@/lib/admin/result";
import { prisma } from "@/lib/db";
import { advertisementForm, idInput, publishInput } from "@/lib/validation/admin";

const date = (iso: string) => new Date(`${iso}T00:00:00.000Z`);
const PATHS = ["/", "/advertisements"];

/** Adverts are posters or PDFs; Word and Excel files can't be previewed on the homepage. */
async function assertAdvertFile(mediaId: number) {
  const m = await prisma.media.findUnique({ where: { id: mediaId }, select: { mime: true } });
  if (!m || !(m.mime.startsWith("image/") || m.mime === "application/pdf")) {
    throw new UserFacingError("Choose an image (JPG, PNG or WebP) or a PDF for the advert.");
  }
}

export const saveAdvertisement = defineAction({
  permission: "content:write",
  schema: advertisementForm,
  entity: "Advertisement",
  action: (i) => (i.id ? "UPDATE" : "CREATE"),
  tags: ["advertisements"],
  async run(input): Promise<SaveData & { title: string }> {
    await assertAdvertFile(input.mediaId);
    const data = {
      title: input.title,
      testId: input.testId,
      mediaId: input.mediaId,
      linkUrl: input.linkUrl,
      opensOn: date(input.opensOn),
      closesOn: input.closesOn ? date(input.closesOn) : null,
      published: input.published,
      isNew: input.isNew,
    };
    const viewHref = input.published ? "/advertisements" : null;
    if (input.id) {
      await updateLocked(prisma.advertisement, input.id, input.updatedAt, data);
      const a = await prisma.advertisement.findUniqueOrThrow({ where: { id: input.id }, select: { updatedAt: true } });
      return { id: input.id, title: input.title, viewHref, updatedAt: a.updatedAt.toISOString() };
    }
    const a = await prisma.advertisement.create({ data });
    return { id: a.id, title: a.title, redirect: `/admin/advertisements/${a.id}?saved=1`, viewHref, updatedAt: a.updatedAt.toISOString() };
  },
  entityId: (d) => String(d.id),
  summary: (d, i) => `${i.id ? "Updated" : "Created"} advertisement “${d.title}”`,
  paths: () => PATHS,
});

export const setAdvertisementPublished = defineAction({
  permission: "content:write",
  schema: publishInput,
  entity: "Advertisement",
  action: (i) => (i.published ? "PUBLISH" : "UNPUBLISH"),
  tags: ["advertisements"],
  async run({ id, published }) {
    const a = await prisma.advertisement.update({ where: { id }, data: { published } });
    return { id, title: a.title };
  },
  entityId: (d) => String(d.id),
  summary: (d, i) => `${i.published ? "Published" : "Unpublished"} advertisement “${d.title}”`,
  paths: () => PATHS,
});

export const deleteAdvertisement = defineAction({
  permission: "content:delete",
  schema: idInput,
  entity: "Advertisement",
  action: "DELETE",
  tags: ["advertisements"],
  async run({ id }) {
    const a = await prisma.advertisement.delete({ where: { id } });
    return { id, title: a.title };
  },
  entityId: (d) => String(d.id),
  summary: (d) => `Deleted advertisement “${d.title}”`,
  paths: () => PATHS,
});
