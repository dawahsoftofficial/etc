import type { Metadata } from "next";
import Link from "next/link";
import { ActionItem } from "@/components/admin/ActionButtons";
import { DataTable, TableFilter } from "@/components/admin/DataTable";
import { PageHeader, PrimaryLink } from "@/components/admin/PageHeader";
import { RowActions } from "@/components/admin/RowActions";
import { PublishedBadge } from "@/components/admin/StatusBadge";
import { StatusChip } from "@/components/site/StatusChip";
import { pageWindow, tableParams } from "@/lib/admin/list";
import { APPLICATION_WHERE, applicationView, type ApplicationView } from "@/lib/applications";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import type { SP } from "@/lib/filters";
import { formatDate, todayInKarachi, toIsoDate } from "@/lib/format";
import { NOTICE_TYPE } from "@/lib/labels";
import { setNoticePublished, setNoticeStatus } from "../notices/actions";

export const metadata: Metadata = { title: "Admissions / Projects" };

type Stage = ApplicationView | "hidden";

/** The homepage and the Admissions / Projects page list Incoming first, then Open, then Past. */
const STAGES: Record<Stage, { label: string; order: number; tone: string; hint: string }> = {
  incoming: { label: "Incoming", order: 0, tone: "bg-status-upcoming/10 text-status-upcoming", hint: "Status Upcoming" },
  new: { label: "Open", order: 1, tone: "bg-status-open/10 text-status-open", hint: "Taking applications" },
  past: { label: "Past", order: 2, tone: "bg-status-closed/10 text-status-closed", hint: "Deadline passed or closed" },
  hidden: { label: "Not listed", order: 3, tone: "bg-mint-50 text-muted", hint: "Publish date still to come" },
};
const STAGE_PARAM: Record<string, Stage> = { incoming: "incoming", open: "new", past: "past" };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireUser("content:write");
  const params = tableParams(await searchParams, [], { sort: "deadline", dir: "asc" }, ["stage", "state"]);
  const { stage, state } = params.extra ?? {};
  const today = toIsoDate(todayInKarachi());

  // Admissions and recruitment notices that can belong on Admissions / Projects.
  const rows = await prisma.notice.findMany({
    where: {
      ...APPLICATION_WHERE,
      ...(params.q ? { title: { contains: params.q } } : {}),
      ...(state === "published" ? { published: true } : state === "draft" ? { published: false } : {}),
    },
    include: { test: { select: { code: true } } },
  });
  const staged = rows
    .map((n) => {
      const deadline = n.deadline ? toIsoDate(n.deadline) : null;
      return { n, deadline, stage: (applicationView({ status: n.status, deadline, publishedAt: toIsoDate(n.publishedAt) }, today) ?? "hidden") as Stage };
    })
    .filter((r) => !stage || r.stage === STAGE_PARAM[stage])
    .sort((a, b) => {
      const byStage = STAGES[a.stage].order - STAGES[b.stage].order;
      if (byStage) return byStage;
      // open: soonest deadline first; past: most recent first; incoming: newest first
      if (a.stage === "new") return (a.deadline ?? "").localeCompare(b.deadline ?? "");
      if (a.stage === "past") return (b.deadline ?? "").localeCompare(a.deadline ?? "");
      return b.n.publishedAt.getTime() - a.n.publishedAt.getTime();
    });
  const win = pageWindow(staged.length, params.page);
  const page = staged.slice(win.skip, win.skip + win.take);

  return (
    <>
      <PageHeader
        title="Admissions / Projects"
        description="Admission and recruitment notices on the homepage and the Admissions / Projects page, listed Incoming, then Open, then Past. Upcoming status puts a project under Incoming; an Open project moves to Past by itself after its deadline."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/notices/new?type=ADMISSION"
              className="inline-flex items-center rounded-md px-4 py-2 text-sm font-semibold text-green-800 ring-1 ring-inset ring-green-700/40 hover:bg-mint-50"
            >
              New open project
            </Link>
            <PrimaryLink href="/admin/notices/new?type=ADMISSION&status=UPCOMING">New incoming project</PrimaryLink>
          </div>
        }
      />
      <DataTable
        caption="Admissions / Projects"
        basePath="/admin/projects"
        params={{ ...params, page: win.page }}
        total={staged.length}
        pages={win.pages}
        searchLabel="Search titles"
        filters={
          <>
            <TableFilter
              name="stage"
              label="List"
              value={stage}
              options={[
                { value: "incoming", label: "Incoming" },
                { value: "open", label: "Open" },
                { value: "past", label: "Past" },
              ]}
            />
            <TableFilter name="state" label="State" value={state} options={[{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }]} />
          </>
        }
        columns={[
          { key: "stage", label: "List" },
          { key: "title", label: "Title" },
          { key: "type", label: "Type" },
          { key: "status", label: "Status" },
          { key: "deadline", label: "Apply by", className: "whitespace-nowrap" },
          { key: "state", label: "State" },
        ]}
        rows={page.map(({ n, deadline, stage: s }) => ({
          id: n.id,
          cells: {
            stage: (
              <span title={STAGES[s].hint} className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${STAGES[s].tone}`}>
                {STAGES[s].label}
              </span>
            ),
            title: (
              <div className="min-w-[16rem]">
                <Link href={`/admin/notices/${n.id}`} className="font-semibold text-ink hover:text-green-700 hover:underline">
                  {n.title}
                </Link>
                <span className="block text-xs text-muted">
                  {n.test?.code ?? "General"} · /news/{n.slug}
                </span>
              </div>
            ),
            type: NOTICE_TYPE[n.type].label,
            status: <StatusChip status={n.status} />,
            deadline: deadline ? formatDate(deadline) : <span className="text-muted">—</span>,
            state: <PublishedBadge published={n.published} />,
          },
          actions: (
            <RowActions label={n.title}>
              <Link href={`/admin/notices/${n.id}`} className="block rounded px-3 py-2 text-sm hover:bg-mint-50">
                Edit
              </Link>
              {n.status !== "UPCOMING" && <ActionItem run={setNoticeStatus.bind(null, { id: n.id, status: "UPCOMING" })}>Move to Incoming</ActionItem>}
              {n.status !== "OPEN" && deadline && deadline >= today && (
                <ActionItem run={setNoticeStatus.bind(null, { id: n.id, status: "OPEN" })}>Move to Open</ActionItem>
              )}
              {n.status !== "CLOSED" && <ActionItem run={setNoticeStatus.bind(null, { id: n.id, status: "CLOSED" })}>Move to Past (closed)</ActionItem>}
              <ActionItem run={setNoticePublished.bind(null, { id: n.id, published: !n.published })}>{n.published ? "Unpublish" : "Publish"}</ActionItem>
              {n.published && (
                <a href={`/news/${n.slug}`} target="_blank" rel="noopener" className="block rounded px-3 py-2 text-sm hover:bg-mint-50">
                  View on site
                </a>
              )}
            </RowActions>
          ),
        }))}
        empty={{
          title: "No admissions or projects",
          text: "Add an incoming project, or an admission or recruitment notice with an apply-by deadline.",
          action: <PrimaryLink href="/admin/notices/new?type=ADMISSION&status=UPCOMING">New incoming project</PrimaryLink>,
        }}
      />
    </>
  );
}
