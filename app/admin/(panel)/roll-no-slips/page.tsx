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
import { deleteRollNoSlip, setRollNoSlipPublished } from "./actions";

export const metadata: Metadata = { title: "Roll No Slips" };

export default async function RollNoSlipsAdminPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser("content:write");
  const params = tableParams(await searchParams, ["title", "testDate"], { sort: "testDate", dir: "desc" }, ["state"]);
  const { state } = params.extra ?? {};
  const where: Prisma.RollNoSlipWhereInput = {
    ...(params.q ? { title: { contains: params.q } } : {}),
    ...(state === "published" ? { published: true } : state === "draft" ? { published: false } : {}),
  };
  const total = await prisma.rollNoSlip.count({ where });
  const win = pageWindow(total, params.page);
  const rows = await prisma.rollNoSlip.findMany({
    where,
    orderBy: [{ [params.sort!]: params.dir }, { id: "desc" }],
    skip: win.skip,
    take: win.take,
    include: { test: { select: { code: true } } },
  });
  const canDelete = can(user.role, "content:delete");

  return (
    <>
      <PageHeader
        title="Roll No Slips"
        description="Tests whose roll number slips have been generated. Every published entry is listed on the Roll No Slip page, newest test first."
        actions={<PrimaryLink href="/admin/roll-no-slips/new" icon="upload">New roll number slip</PrimaryLink>}
      />
      <DataTable
        caption="Roll number slips"
        basePath="/admin/roll-no-slips"
        params={{ ...params, page: win.page }}
        total={total}
        pages={win.pages}
        searchLabel="Search titles"
        filters={<TableFilter name="state" label="State" value={state} options={[{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }]} />}
        columns={[
          { key: "title", label: "Test", sortable: true },
          { key: "test", label: "Related test" },
          { key: "testDate", label: "Test date", sortable: true, className: "whitespace-nowrap" },
          { key: "link", label: "Link" },
          { key: "state", label: "State" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          cells: {
            title: (
              <Link href={`/admin/roll-no-slips/${r.id}`} className="font-semibold text-ink hover:text-green-700 hover:underline">
                {r.title}
              </Link>
            ),
            test: r.test?.code ?? <span className="text-muted">—</span>,
            testDate: formatDate(toIsoDate(r.testDate)),
            link: r.linkUrl ? <span className="break-all">{r.linkUrl}</span> : <span className="text-muted">Portal from Settings</span>,
            state: <PublishedBadge published={r.published} />,
          },
          actions: (
            <RowActions label={r.title}>
              <Link href={`/admin/roll-no-slips/${r.id}`} className="block rounded px-3 py-2 text-sm hover:bg-mint-50">
                Edit
              </Link>
              <ActionItem run={setRollNoSlipPublished.bind(null, { id: r.id, published: !r.published })}>{r.published ? "Unpublish" : "Publish"}</ActionItem>
              {canDelete && (
                <ConfirmAction
                  run={deleteRollNoSlip.bind(null, { id: r.id })}
                  label="Delete…"
                  title={`Delete “${r.title}”?`}
                  body="The entry is removed from the Roll No Slip page."
                />
              )}
            </RowActions>
          ),
        }))}
        empty={{ title: "No roll number slips yet.", text: "Add a test whose roll number slips have been generated.", action: <PrimaryLink href="/admin/roll-no-slips/new">New roll number slip</PrimaryLink> }}
      />
    </>
  );
}
