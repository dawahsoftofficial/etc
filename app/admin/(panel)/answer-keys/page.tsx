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
import { deleteAnswerKey, setAnswerKeyPublished } from "./actions";

export const metadata: Metadata = { title: "Answer keys" };

export default async function AnswerKeysPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser("content:write");
  const params = tableParams(await searchParams, ["title", "testDate"], { sort: "testDate", dir: "desc" }, ["test", "state"]);
  const { test, state } = params.extra ?? {};
  const where: Prisma.AnswerKeyWhereInput = {
    ...(params.q ? { OR: [{ title: { contains: params.q } }, { slug: { contains: params.q } }] } : {}),
    ...(test === "other" ? { testId: null } : test ? { testId: Number(test) || -1 } : {}),
    ...(state === "published" ? { published: true } : state === "draft" ? { published: false } : {}),
  };
  const total = await prisma.answerKey.count({ where });
  const win = pageWindow(total, params.page);
  const [rows, tests] = await Promise.all([
    prisma.answerKey.findMany({
      where,
      orderBy: [{ [params.sort!]: params.dir }, { id: "desc" }],
      skip: win.skip,
      take: win.take,
      include: { test: { select: { code: true } }, _count: { select: { files: true } } },
    }),
    prisma.test.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true } }),
  ]);
  const canDelete = can(user.role, "content:delete");

  return (
    <>
      <PageHeader
        title="Answer keys"
        description="Answer key files for each test, shown on the public Answer Keys page so candidates can check their responses."
        actions={<PrimaryLink href="/admin/answer-keys/new">New answer keys</PrimaryLink>}
      />
      <DataTable
        caption="Answer keys"
        basePath="/admin/answer-keys"
        params={{ ...params, page: win.page }}
        total={total}
        pages={win.pages}
        searchLabel="Search titles"
        filters={
          <>
            <TableFilter name="test" label="Test" value={test} options={[...tests.map((t) => ({ value: String(t.id), label: t.code })), { value: "other", label: "Other" }]} />
            <TableFilter name="state" label="State" value={state} options={[{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }]} />
          </>
        }
        columns={[
          { key: "title", label: "Title", sortable: true },
          { key: "test", label: "Test" },
          { key: "testDate", label: "Test date", sortable: true, className: "whitespace-nowrap" },
          { key: "files", label: "Files" },
          { key: "state", label: "State" },
        ]}
        rows={rows.map((k) => ({
          id: k.id,
          cells: {
            title: (
              <div className="min-w-[16rem]">
                <Link href={`/admin/answer-keys/${k.id}`} className="font-semibold text-ink hover:text-green-700 hover:underline">
                  {k.title}
                </Link>
                <span className="block text-xs text-muted">/answer-keys#{k.slug}</span>
              </div>
            ),
            test: k.test?.code ?? <span className="text-muted">Other</span>,
            testDate: formatDate(toIsoDate(k.testDate)),
            files: k._count.files,
            state: <PublishedBadge published={k.published} />,
          },
          actions: (
            <RowActions label={k.title}>
              <Link href={`/admin/answer-keys/${k.id}`} className="block rounded px-3 py-2 text-sm hover:bg-mint-50">
                Edit
              </Link>
              <ActionItem run={setAnswerKeyPublished.bind(null, { id: k.id, published: !k.published })}>{k.published ? "Unpublish" : "Publish"}</ActionItem>
              {k.published && (
                <a href={`/answer-keys#${k.slug}`} target="_blank" rel="noopener" className="block rounded px-3 py-2 text-sm hover:bg-mint-50">
                  View on site
                </a>
              )}
              {canDelete && (
                <ConfirmAction
                  run={deleteAnswerKey.bind(null, { id: k.id })}
                  label="Delete…"
                  title={`Delete “${k.title}”?`}
                  body="These answer keys are removed from the site. The files stay in the media library."
                />
              )}
            </RowActions>
          ),
        }))}
        empty={{ title: "No answer keys yet.", text: "Add the answer keys for a test once it has been held.", action: <PrimaryLink href="/admin/answer-keys/new">New answer keys</PrimaryLink> }}
      />
    </>
  );
}
