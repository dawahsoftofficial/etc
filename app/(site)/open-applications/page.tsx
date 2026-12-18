import type { Metadata } from "next";
import Link from "next/link";
import { DirectoryHeader } from "@/components/site/DirectoryHeader";
import { PortalLink } from "@/components/site/PortalLink";
import { NewBadge, SampleChip, StatusChip } from "@/components/site/StatusChip";
import { Icon } from "@/components/ui/icon";
import { getApplicationNotices } from "@/lib/content/notices";
import { getSettings } from "@/lib/content/settings";
import { applicationView, applicationViewParam, type ApplicationView } from "@/lib/applications";
import { first, type SP } from "@/lib/filters";
import { formatDate, todayInKarachi, toIsoDate } from "@/lib/format";
import { NOTICE_TYPE } from "@/lib/labels";
import { pageMetadata } from "@/lib/seo";

const title = "Open Applications";
const description = "New, incoming and past ETC admission and recruitment projects, with application deadlines and instructions for applying.";
export const metadata: Metadata = pageMetadata({ title, description, path: "/open-applications" });

const VIEWS: { view: ApplicationView; label: string; href: string; empty: string }[] = [
  { view: "new", label: "New projects", href: "/open-applications", empty: "There are no open applications right now. Check this page again for new notices." },
  { view: "incoming", label: "Incoming projects", href: "/open-applications?status=incoming", empty: "No incoming projects have been announced yet." },
  { view: "past", label: "Past projects", href: "/open-applications?status=closed", empty: "There are no closed application notices yet." },
];

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const [params, notices, settings] = await Promise.all([searchParams, getApplicationNotices(), getSettings()]);
  const view = applicationViewParam(first(params.status));
  const current = VIEWS.find((v) => v.view === view)!;
  const today = toIsoDate(todayInKarachi());
  const applications = notices.filter((n) => applicationView(n, today) === view);
  if (view !== "incoming") {
    const byDeadline = (a: string | null, b: string | null) => (a ?? "").localeCompare(b ?? "");
    applications.sort((a, b) => (view === "past" ? byDeadline(b.deadline, a.deadline) : byDeadline(a.deadline, b.deadline)));
  }

  return (
    <>
      <DirectoryHeader title={title} description={description} />
      <section aria-label="Application notices" className="mx-auto max-w-site px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <nav aria-label="Application status" className="flex flex-wrap gap-2 border-b border-line pb-4">
          {VIEWS.map((v) => (
            <Link key={v.view} href={v.href} aria-current={v.view === view ? "page" : undefined} className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-green-800 hover:bg-mint-50 aria-[current=page]:border-green-700 aria-[current=page]:bg-green-700 aria-[current=page]:text-white">
              {v.label}
            </Link>
          ))}
        </nav>
        {applications.length ? (
          <ul aria-label={current.label} className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {applications.map((notice) => (
              <li key={notice.slug} className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-green-800">{NOTICE_TYPE[notice.type].label}</span>
                    <StatusChip status={view === "past" ? "CLOSED" : notice.status} />
                    {notice.isSample && <SampleChip />}
                  </div>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-ink sm:text-2xl">
                    {notice.isNew && <NewBadge />}
                    {notice.title}
                  </h2>
                  {notice.deadline ? (
                    <p className="mt-2 font-semibold text-green-800">Application deadline <time dateTime={notice.deadline}>{formatDate(notice.deadline)}</time></p>
                  ) : (
                    <p className="mt-2 font-semibold text-green-800">Application dates to be announced</p>
                  )}
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{notice.summary}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <Link href={`/news/${notice.slug}`} className="inline-flex items-center gap-2 rounded-md border border-line px-4 py-2.5 text-sm font-semibold text-green-800 hover:bg-mint-50">
                    View notice <Icon name="arrow" className="size-4" />
                    <span className="sr-only"> for {notice.title}</span>
                  </Link>
                  {view === "new" && !notice.isSample && settings.portalRegistrationUrl.startsWith("https://") && (
                    <PortalLink which="registration" settings={settings} className="inline-flex items-center gap-2 rounded-md bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800">
                      Apply on ETC portal <span className="sr-only"> for {notice.title}</span>
                    </PortalLink>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 rounded-xl border border-line bg-mint-50 p-5 text-muted">{current.empty}</p>
        )}
      </section>
    </>
  );
}
