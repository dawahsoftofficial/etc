"use server";

import { defineAction, UserFacingError } from "@/lib/admin/action";
import { updateLocked } from "@/lib/admin/lock";
import type { SaveData } from "@/lib/admin/result";
import { prisma } from "@/lib/db";
import { galleryAlbumForm, idInput, publishInput } from "@/lib/validation/admin";

const date = (iso: string) => new Date(`${iso}T00:00:00.000Z`);
const paths = (slug?: string) => ["/", "/gallery", ...(slug ? [`/gallery/${slug}`] : [])];

/** Album photos must be images; a PDF or Word file can't be shown in the gallery. */
async function assertImages(mediaIds: number[]) {
  if (!mediaIds.length) return;
  const rows = await prisma.media.findMany({ where: { id: { in: mediaIds } }, select: { id: true, mime: true } });
  if (rows.length !== new Set(mediaIds).size || rows.some((m) => !m.mime.startsWith("image/"))) {
    throw new UserFacingError("Every album photo must be an image (JPG, PNG or WebP).");
  }
}

export const saveGalleryAlbum = defineAction({
  permission: "content:write",
  schema: galleryAlbumForm,
  entity: "GalleryAlbum",
  action: (i) => (i.id ? "UPDATE" : "CREATE"),
  tags: ["gallery"],
  async run(input): Promise<SaveData & { title: string; slug: string }> {
    if (input.published && !input.photos.length) throw new UserFacingError("Add at least one photo before publishing the album.");
    await assertImages(input.photos.map((p) => p.mediaId));
    const data = {
      slug: input.slug,
      title: input.title,
      eventDate: date(input.eventDate),
      description: input.description,
      published: input.published,
      isNew: input.isNew,
    };
    const photos = input.photos.map((p, order) => ({ mediaId: p.mediaId, caption: p.caption, order }));
    const viewHref = input.published ? `/gallery/${input.slug}` : null;

    if (input.id) {
      const id = input.id;
      await prisma.$transaction(async (tx) => {
        await updateLocked(tx.galleryAlbum, id, input.updatedAt, data);
        await tx.galleryPhoto.deleteMany({ where: { albumId: id } });
        await tx.galleryPhoto.createMany({ data: photos.map((p) => ({ ...p, albumId: id })) });
      });
      const after = await prisma.galleryAlbum.findUniqueOrThrow({ where: { id }, select: { updatedAt: true } });
      return { id, title: input.title, slug: input.slug, viewHref, updatedAt: after.updatedAt.toISOString() };
    }
    const created = await prisma.galleryAlbum.create({ data: { ...data, photos: { create: photos } } });
    return {
      id: created.id,
      title: created.title,
      slug: created.slug,
      redirect: `/admin/gallery/${created.id}?saved=1`,
      viewHref,
      updatedAt: created.updatedAt.toISOString(),
    };
  },
  entityId: (d) => String(d.id),
  summary: (d, i) => `${i.id ? "Updated" : "Created"} gallery album “${d.title}”`,
  paths: (d) => paths(d.slug),
});

export const setGalleryAlbumPublished = defineAction({
  permission: "content:write",
  schema: publishInput,
  entity: "GalleryAlbum",
  action: (i) => (i.published ? "PUBLISH" : "UNPUBLISH"),
  tags: ["gallery"],
  async run({ id, published }) {
    if (published && !(await prisma.galleryPhoto.count({ where: { albumId: id } }))) {
      throw new UserFacingError("Add at least one photo before publishing the album.");
    }
    const a = await prisma.galleryAlbum.update({ where: { id }, data: { published } });
    return { id, title: a.title, slug: a.slug };
  },
  entityId: (d) => String(d.id),
  summary: (d, i) => `${i.published ? "Published" : "Unpublished"} gallery album “${d.title}”`,
  paths: (d) => paths(d.slug),
});

export const deleteGalleryAlbum = defineAction({
  permission: "content:delete",
  schema: idInput,
  entity: "GalleryAlbum",
  action: "DELETE",
  tags: ["gallery"],
  async run({ id }) {
    const a = await prisma.galleryAlbum.delete({ where: { id } });
    return { id, title: a.title, slug: a.slug };
  },
  entityId: (d) => String(d.id),
  summary: (d) => `Deleted gallery album “${d.title}”`,
  paths: (d) => paths(d.slug),
});
