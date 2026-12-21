import { prisma } from "@/lib/db";

/** Published tests, notices and gallery albums for sitemap.xml, with their last change. */
export async function getSitemapEntries(): Promise<{ path: string; updatedAt: Date }[]> {
  const [tests, notices, albums] = await Promise.all([
    prisma.test.findMany({ where: { published: true }, select: { slug: true, updatedAt: true }, orderBy: { sortOrder: "asc" } }),
    prisma.notice.findMany({ where: { published: true }, select: { slug: true, updatedAt: true }, orderBy: { publishedAt: "desc" } }),
    prisma.galleryAlbum.findMany({ where: { published: true, photos: { some: {} } }, select: { slug: true, updatedAt: true }, orderBy: { eventDate: "desc" } }),
  ]);
  return [
    ...tests.map((t) => ({ path: `/tests/${t.slug}`, updatedAt: t.updatedAt })),
    ...notices.map((n) => ({ path: `/news/${n.slug}`, updatedAt: n.updatedAt })),
    ...albums.map((a) => ({ path: `/gallery/${a.slug}`, updatedAt: a.updatedAt })),
  ];
}
