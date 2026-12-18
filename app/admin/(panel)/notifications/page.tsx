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
import { formatBytes, formatDate, toIsoDate } from "@/lib/format";
import { can } from "@/lib/rbac";
import { fileKind } from "@/lib/upload-rules";
import { deleteResource, setResourcePublished } from "../resources/actions";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsAdminPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser("content:write");
  const params = tableParams(await searchParams, ["title", "date"], { sort: "date", dir: "desc" }, ["state"]);
  const { state } = params.extra ?? {};
  const where: Prisma.ResourceWhereInput = {
    type: "NOTIFICATION",
    ...(params.q ? { title: { contains: params.q } } : {}),
    ...(state === "published" ? { published: true } : state === "draft" ? { published: false } : {}),
  };
  const total = await prisma.resource.count({ where });
  const win = pageWindow(total, params.page);
  const rows = await prisma.resource.findMany({
    where,
    orderBy: [{ [params.sort!]: params.dir }, { id: "desc" }],
    skip: win.skip,
    take: win.take,
    include: { test: { select: { code: true } }, media: { select: { size: true, url: true, mime: true } } },
  });
  const canDelete = can(user.role, "content:delete");

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Official ETC notifications. Published ones are listed on the homepage Notifications tab and in the resource library, newest first."
        actions={<PrimaryLink href="/admin/notifications/new" icon="upload">New notification</PrimaryLink>}
      />
      <DataTable
        caption="Notifications"
        basePath="/admin/notifications"
        params={{ ...params, page: win.page }}
        total={total}
        pages={win.pages}
        searchLabel="Search titles"
        filters={<TableFilter name="state" label="State" value={state} options={[{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }]} />}
        columns={[
          { key: "title", label: "Title", sortable: true },
          { key: "test", label: "Test" },
          { key: "file", label: "File" },
          { key: "date", label: "Date", sortable: true, className: "whitespace-nowrap" },
          { key: "state", label: "State" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          cells: {
            title: (
              <Link href={`/admin/notifications/${r.id}`} className="font-semibold text-ink hover:text-green-700 hover:underline">
                {r.title}
              </Link>
            ),
            test: r.test?.code ?? <span className="text-muted">General</span>,
            file: (
              <a href={r.media.url} target="_blank" rel="noopener" className="whitespace-nowrap text-green-700 hover:underline">
                {fileKind(r.media.mime)} · {formatBytes(r.media.size)}
              </a>
            ),
            date: formatDate(toIsoDate(r.date)),
            state: <PublishedBadge published={r.published} />,
          },
          actions: (
            <RowActions label={r.title}>
              <Link href={`/admin/notifications/${r.id}`} className="block rounded px-3 py-2 text-sm hover:bg-mint-50">
                Edit
              </Link>
              <ActionItem run={setResourcePublished.bind(null, { id: r.id, published: !r.published })}>{r.published ? "Unpublish" : "Publish"}</ActionItem>
              {canDelete && (
                <ConfirmAction
                  run={deleteResource.bind(null, { id: r.id })}
                  label="Delete…"
                  title={`Delete “${r.title}”?`}
                  body="The notification is removed from the website. The file itself stays in the media library."
                />
              )}
            </RowActions>
          ),
        }))}
        empty={{ title: "No notifications yet.", text: "Upload an official ETC notification.", action: <PrimaryLink href="/admin/notifications/new">New notification</PrimaryLink> }}
      />
    </>
  );
}
