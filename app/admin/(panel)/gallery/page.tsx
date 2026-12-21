import type { Prisma } from "@prisma/client";
import type { Metadata } from "next";
import Link from "next/link";
import { ActionItem, ConfirmAction } from "@/components/admin/ActionButtons";
import { DataTable, TableFilter } from "@/components/admin/DataTable";
import { PageHeader, PrimaryLink } from "@/components/admin/PageHeader";
import { RowActions } from "@/components/admin/RowActions";
import { PublishedBadge } from "@/components/admin/StatusBadge";
import { pageWindow, tableParams } from "@/lib/admin/list";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import type { SP } from "@/lib/filters";
import { formatDate, toIsoDate } from "@/lib/format";
import { can } from "@/lib/rbac";
import { deleteGalleryAlbum, setGalleryAlbumPublished } from "./actions";

export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryAlbumsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser("content:write");
  const params = tableParams(await searchParams, ["title", "eventDate"], { sort: "eventDate", dir: "desc" }, ["state"]);
  const { state } = params.extra ?? {};
  const where: Prisma.GalleryAlbumWhereInput = {
    ...(params.q ? { OR: [{ title: { contains: params.q } }, { slug: { contains: params.q } }] } : {}),
    ...(state === "published" ? { published: true } : state === "draft" ? { published: false } : {}),
  };
  const total = await prisma.galleryAlbum.count({ where });
  const win = pageWindow(total, params.page);
  const rows = await prisma.galleryAlbum.findMany({
    where,
    orderBy: [{ [params.sort!]: params.dir }, { id: "desc" }],
    skip: win.skip,
    take: win.take,
    include: { _count: { select: { photos: true } }, photos: { orderBy: { order: "asc" }, take: 1, include: { media: { select: { url: true } } } } },
  });
  const canDelete = can(user.role, "content:delete");

  return (
    <>
      <PageHeader
        title="Gallery"
        description="Photo albums shown on the public Gallery page, one album per event. The first photo in an album is its cover."
        actions={<PrimaryLink href="/admin/gallery/new">New album</PrimaryLink>}
      />
      <DataTable
        caption="Gallery albums"
        basePath="/admin/gallery"
        params={{ ...params, page: win.page }}
        total={total}
        pages={win.pages}
        searchLabel="Search albums"
        filters={<TableFilter name="state" label="State" value={state} options={[{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }]} />}
        columns={[
          { key: "cover", label: "Cover" },
          { key: "title", label: "Album", sortable: true },
          { key: "eventDate", label: "Event date", sortable: true, className: "whitespace-nowrap" },
          { key: "photos", label: "Photos" },
          { key: "state", label: "State" },
        ]}
        rows={rows.map((a) => ({
          id: a.id,
          cells: {
            cover: a.photos[0] ? (
              // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
              <img src={a.photos[0].media.url} alt="" className="h-12 w-16 rounded object-cover ring-1 ring-line" />
            ) : (
              <span className="grid h-12 w-16 place-items-center rounded bg-mint-50 text-xs text-muted ring-1 ring-line">No photos</span>
            ),
            title: (
              <div className="min-w-[16rem]">
                <Link href={`/admin/gallery/${a.id}`} className="font-semibold text-ink hover:text-green-700 hover:underline">
                  {a.title}
                </Link>
                <span className="block text-xs text-muted">/gallery/{a.slug}</span>
              </div>
            ),
            eventDate: formatDate(toIsoDate(a.eventDate)),
            photos: a._count.photos,
            state: <PublishedBadge published={a.published} />,
          },
          actions: (
            <RowActions label={a.title}>
              <Link href={`/admin/gallery/${a.id}`} className="block rounded px-3 py-2 text-sm hover:bg-mint-50">
                Edit
              </Link>
              {(a.published || a._count.photos > 0) && (
                <ActionItem run={setGalleryAlbumPublished.bind(null, { id: a.id, published: !a.published })}>{a.published ? "Unpublish" : "Publish"}</ActionItem>
              )}
              {a.published && (
                <a href={`/gallery/${a.slug}`} target="_blank" rel="noopener" className="block rounded px-3 py-2 text-sm hover:bg-mint-50">
                  View on site
                </a>
              )}
              {canDelete && (
                <ConfirmAction
                  run={deleteGalleryAlbum.bind(null, { id: a.id })}
                  label="Delete…"
                  title={`Delete “${a.title}”?`}
                  body="The album is removed from the site. Its photos stay in the media library."
                />
              )}
            </RowActions>
          ),
        }))}
        empty={{ title: "No albums yet.", text: "Create an album for an event and upload its photos.", action: <PrimaryLink href="/admin/gallery/new">New album</PrimaryLink> }}
      />
    </>
  );
}
