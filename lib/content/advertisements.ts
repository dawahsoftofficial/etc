import { cached, TAGS } from "@/lib/cache";
import { prisma } from "@/lib/db";
import { formatBytes, toIsoDate } from "@/lib/format";
import { fileKind } from "@/lib/upload-rules";

export type Advert = {
  id: number;
  title: string;
  testCode: string | null;
  testSlug: string | null;
  opensOn: string;
  closesOn: string | null;
  linkUrl: string | null;
  file: { url: string; isImage: boolean; kind: string; sizeLabel: string; width: number | null; height: number | null; alt: string };
};

/** Published adverts, newest first. */
export async function _getAdvertisements(): Promise<Advert[]> {
  const rows = await prisma.advertisement.findMany({
    where: { published: true },
    orderBy: [{ opensOn: "desc" }, { id: "desc" }],
    include: { test: { select: { code: true, slug: true } }, media: true },
  });
  return rows.map((a) => ({
    id: a.id,
    title: a.title,
    testCode: a.test?.code ?? null,
    testSlug: a.test?.slug ?? null,
    opensOn: toIsoDate(a.opensOn),
    closesOn: a.closesOn ? toIsoDate(a.closesOn) : null,
    linkUrl: a.linkUrl,
    file: {
      url: a.media.url,
      isImage: a.media.mime.startsWith("image/"),
      kind: fileKind(a.media.mime),
      sizeLabel: formatBytes(a.media.size),
      width: a.media.width,
      height: a.media.height,
      alt: a.media.alt || `Advertisement: ${a.title}`,
    },
  }));
}

export const getAdvertisements = cached(_getAdvertisements, "advertisements:all", [TAGS.advertisements, TAGS.tests, TAGS.media]);

export { currentAdvert, isAdvertOpen } from "@/lib/advertisements";
