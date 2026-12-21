import { prisma } from "@/lib/db";
import { cached, TAGS } from "@/lib/cache";
import { toIsoDate } from "@/lib/format";
import type { GalleryAlbum, GalleryAlbumCard, MediaRef } from "./types";

const ref = (m: { url: string; alt: string; width: number | null; height: number | null }): MediaRef => ({ url: m.url, alt: m.alt, width: m.width, height: m.height });

/** Published albums, newest event first, each with its cover (first photo) and photo count. */
export async function _getGalleryAlbums(): Promise<GalleryAlbumCard[]> {
  const rows = await prisma.galleryAlbum.findMany({
    where: { published: true, photos: { some: {} } },
    orderBy: [{ eventDate: "desc" }, { id: "desc" }],
    include: { _count: { select: { photos: true } }, photos: { orderBy: { order: "asc" }, take: 1, include: { media: true } } },
  });
  return rows.map((a) => ({
    slug: a.slug,
    title: a.title,
    eventDate: toIsoDate(a.eventDate),
    description: a.description,
    isNew: a.isNew,
    photoCount: a._count.photos,
    cover: a.photos[0] ? ref(a.photos[0].media) : null,
  }));
}

export const getGalleryAlbums = cached(_getGalleryAlbums, "gallery:albums", [TAGS.gallery, TAGS.media]);

/** One published album with all its photos in order, or null. */
export async function _getGalleryAlbum(slug: string): Promise<GalleryAlbum | null> {
  const a = await prisma.galleryAlbum.findFirst({
    where: { slug, published: true },
    include: { photos: { orderBy: { order: "asc" }, include: { media: true } } },
  });
  if (!a || !a.photos.length) return null;
  return {
    slug: a.slug,
    title: a.title,
    eventDate: toIsoDate(a.eventDate),
    description: a.description,
    isNew: a.isNew,
    photoCount: a.photos.length,
    cover: ref(a.photos[0].media),
    photos: a.photos.map((p) => ({ ...ref(p.media), key: String(p.id), title: p.caption || a.title })),
  };
}

export const getGalleryAlbum = cached(_getGalleryAlbum, "gallery:album", [TAGS.gallery, TAGS.media]);
