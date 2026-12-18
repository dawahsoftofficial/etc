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
import { formatBytes, formatDate, todayInKarachi, toIsoDate } from "@/lib/format";
import { can } from "@/lib/rbac";
import { fileKind } from "@/lib/upload-rules";
import { deleteAdvertisement, setAdvertisementPublished } from "./actions";

export const metadata: Metadata = { title: "Advertisements" };

export default async function AdvertisementsAdminPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser("content:write");
  const params = tableParams(await searchParams, ["title", "opensOn", "closesOn"], { sort: "opensOn", dir: "desc" }, ["state"]);
  const { state } = params.extra ?? {};
  const where: Prisma.AdvertisementWhereInput = {
    ...(params.q ? { title: { contains: params.q } } : {}),
    ...(state === "published" ? { published: true } : state === "draft" ? { published: false } : {}),
  };
  const total = await prisma.advertisement.count({ where });
  const win = pageWindow(total, params.page);
  const [rows, onHomepage] = await Promise.all([
    prisma.advertisement.findMany({
      where,
      orderBy: [{ [params.sort!]: params.dir }, { id: "desc" }],
      skip: win.skip,
      take: win.take,
      include: { test: { select: { code: true } }, media: { select: { size: true, url: true, mime: true } } },
    }),
    // the same pick the homepage makes
    prisma.advertisement.findFirst({
      where: { published: true, OR: [{ closesOn: null }, { closesOn: { gte: todayInKarachi() } }] },
      orderBy: [{ opensOn: "desc" }, { id: "desc" }],
      select: { id: true },
    }),
  ]);
  const canDelete = can(user.role, "content:delete");

  return (
    <>
      <PageHeader
        title="Advertisements"
        description="Admission and recruitment adverts. The newest published advert that hasn’t closed is shown on the homepage."
        actions={<PrimaryLink href="/admin/advertisements/new" icon="upload">New advertisement</PrimaryLink>}
      />
      <DataTable
        caption="Advertisements"
        basePath="/admin/advertisements"
        params={{ ...params, page: win.page }}
        total={total}
        pages={win.pages}
        searchLabel="Search titles"
        filters={<TableFilter name="state" label="State" value={state} options={[{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }]} />}
        columns={[
          { key: "title", label: "Title", sortable: true },
          { key: "test", label: "Test" },
          { key: "file", label: "Advert" },
          { key: "opensOn", label: "Date", sortable: true, className: "whitespace-nowrap" },
          { key: "closesOn", label: "Closes", sortable: true, className: "whitespace-nowrap" },
          { key: "state", label: "State" },
        ]}
        rows={rows.map((a) => ({
          id: a.id,
          cells: {
            title: (
              <>
                <Link href={`/admin/advertisements/${a.id}`} className="font-semibold text-ink hover:text-green-700 hover:underline">
                  {a.title}
                </Link>
                {onHomepage?.id === a.id && <span className="ml-2 rounded-full bg-mint-50 px-2 py-0.5 text-xs font-semibold text-green-800">On homepage</span>}
              </>
            ),
            test: a.test?.code ?? <span className="text-muted">—</span>,
            file: (
              <a href={a.media.url} target="_blank" rel="noopener" className="whitespace-nowrap text-green-700 hover:underline">
                {fileKind(a.media.mime)} · {formatBytes(a.media.size)}
              </a>
            ),
            opensOn: formatDate(toIsoDate(a.opensOn)),
            closesOn: a.closesOn ? formatDate(toIsoDate(a.closesOn)) : <span className="text-muted">—</span>,
            state: <PublishedBadge published={a.published} />,
          },
          actions: (
            <RowActions label={a.title}>
              <Link href={`/admin/advertisements/${a.id}`} className="block rounded px-3 py-2 text-sm hover:bg-mint-50">
                Edit
              </Link>
              <ActionItem run={setAdvertisementPublished.bind(null, { id: a.id, published: !a.published })}>{a.published ? "Unpublish" : "Publish"}</ActionItem>
              {canDelete && (
                <ConfirmAction
                  run={deleteAdvertisement.bind(null, { id: a.id })}
                  label="Delete…"
                  title={`Delete “${a.title}”?`}
                  body="The advert is removed from the website. The file itself stays in the media library."
                />
              )}
            </RowActions>
          ),
        }))}
        empty={{ title: "No advertisements yet.", text: "Upload an admission or recruitment advert.", action: <PrimaryLink href="/admin/advertisements/new">New advertisement</PrimaryLink> }}
      />
    </>
  );
}
