import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryAlbumForm } from "@/components/admin/gallery/GalleryAlbumForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { formDataToObject } from "@/lib/admin/form-data";
import { toMediaItem } from "@/lib/admin/media";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { toIsoDate } from "@/lib/format";
import { saveGalleryAlbum } from "../actions";

export const metadata: Metadata = { title: "Edit album" };

export default async function EditGalleryAlbumPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("content:write");
  const id = Number((await params).id);
  const a = Number.isInteger(id)
    ? await prisma.galleryAlbum.findUnique({ where: { id }, include: { photos: { orderBy: { order: "asc" }, include: { media: true } } } })
    : null;
  if (!a) notFound();

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveGalleryAlbum({ ...formDataToObject(fd), id });
  }

  return (
    <>
      <PageHeader title={a.title} back={{ href: "/admin/gallery", label: "Gallery" }} />
      <GalleryAlbumForm
        action={save}
        album={{
          id: a.id,
          slug: a.slug,
          title: a.title,
          eventDate: toIsoDate(a.eventDate),
          description: a.description,
          published: a.published,
          isNew: a.isNew,
          photos: a.photos.map((p) => ({ caption: p.caption, media: toMediaItem(p.media) })),
          updatedAt: a.updatedAt.toISOString(),
        }}
      />
    </>
  );
}
