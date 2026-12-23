import type { Metadata } from "next";
import { DataTable, TableFilter } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/PageHeader";
import { Icon } from "@/components/ui/icon";
import { LAT_ATTEMPT_PARAMS, latAttemptFromParam, latWhere } from "@/lib/admin/lat";
import { pageWindow, tableParams } from "@/lib/admin/list";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import type { SP } from "@/lib/filters";
import { LAT_ATTEMPT_LABELS } from "@/lib/lat";

export const metadata: Metadata = { title: "LAT form entries" };

const when = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function LatRegistrationsPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireUser("inbox:work");
  const params = tableParams(await searchParams, ["createdAt", "fullName", "city", "utmSource"], { sort: "createdAt", dir: "desc" }, ["attempt"]);
  const where = latWhere(params.q, latAttemptFromParam(params.extra?.attempt));
  const total = await prisma.latRegistration.count({ where });
  const win = pageWindow(total, params.page);
  const rows = await prisma.latRegistration.findMany({ where, orderBy: [{ [params.sort!]: params.dir }, { id: "desc" }], skip: win.skip, take: win.take });
  const exportQs = new URLSearchParams({ ...(params.q ? { q: params.q } : {}), ...(params.extra?.attempt ? { attempt: params.extra.attempt } : {}) });

  return (
    <>
      <PageHeader
        title="LAT form entries"
        description="People who filled in step 1 at /lat/register. Their official application is on etc.hec.gov.pk."
        actions={
          <a href={`/admin/lat-registrations/export${exportQs.size ? `?${exportQs}` : ""}`} className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold text-green-700 ring-1 ring-green-700/30 hover:bg-mint-50">
            <Icon name="download" className="h-4 w-4" /> Export CSV
          </a>
        }
      />
      <DataTable
        caption="LAT form entries"
        basePath="/admin/lat-registrations"
        params={{ ...params, page: win.page }}
        total={total}
        pages={win.pages}
        searchLabel="Search name, mobile, email, city or ad source"
        filters={
          <TableFilter
            name="attempt"
            label="New or retaking"
            value={params.extra?.attempt}
            options={[
              { value: LAT_ATTEMPT_PARAMS.NEW, label: LAT_ATTEMPT_LABELS.NEW },
              { value: LAT_ATTEMPT_PARAMS.RETAKING, label: LAT_ATTEMPT_LABELS.RETAKING },
            ]}
          />
        }
        columns={[
          { key: "fullName", label: "Name", sortable: true },
          { key: "mobile", label: "Mobile", className: "whitespace-nowrap tabular-nums" },
          { key: "city", label: "City", sortable: true },
          { key: "attempt", label: "New or retaking", className: "whitespace-nowrap" },
          { key: "utmSource", label: "Ad source", sortable: true },
          { key: "createdAt", label: "Received", sortable: true, className: "whitespace-nowrap" },
        ]}
        rows={rows.map((r) => ({
          id: r.id,
          cells: {
            fullName: (
              <div>
                <span className="font-semibold text-ink">{r.fullName}</span>
                <a href={`mailto:${r.email}`} className="block text-xs text-muted hover:underline">
                  {r.email}
                </a>
              </div>
            ),
            mobile: r.mobile,
            city: r.city,
            attempt: LAT_ATTEMPT_LABELS[r.attempt],
            utmSource: (
              <div>
                {[r.utmSource, r.utmMedium].filter(Boolean).join(" / ") || "—"}
                {(r.utmCampaign || r.utmContent) && (
                  <span className="block text-xs text-muted">{[r.utmCampaign, r.utmContent].filter(Boolean).join(" · ")}</span>
                )}
              </div>
            ),
            createdAt: when.format(r.createdAt),
          },
        }))}
        empty={{ title: "No entries yet.", text: "Entries from the LAT registration form will appear here." }}
      />
    </>
  );
}
