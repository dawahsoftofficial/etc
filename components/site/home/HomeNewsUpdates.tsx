import Link from "next/link";
import { AdvertDates } from "@/components/site/advertisements/AdvertDates";
import { Tabs } from "@/components/site/Tabs";
import { Icon } from "@/components/ui/icon";
import type { Advert } from "@/lib/content/advertisements";
import type { NoticeRow, ResourceCard } from "@/lib/content/types";
import { formatDate } from "@/lib/format";
import { NOTICE_TYPE } from "@/lib/labels";
import { NewBadge } from "@/components/site/StatusChip";

/** Folder-style tabs: the selected tab joins the white panel below it. */
export const FOLDER_TAB =
  "-mb-px whitespace-nowrap rounded-t-lg border border-b-0 border-line bg-mint-50 px-3 py-2.5 text-sm font-semibold text-muted hover:text-green-700 aria-selected:bg-white sm:px-5 aria-selected:text-green-800";
export const PANEL = "rounded-b-xl rounded-tr-xl border border-line bg-white shadow-card";

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-line px-5 py-3 sm:px-6">
      <Link href={href} className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900">
        {children} <Icon name="arrow" className="size-4" />
      </Link>
    </div>
  );
}

function ProjectList({ title, notices, empty, deadline }: { title: string; notices: NoticeRow[]; empty: string; deadline: boolean }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-eyebrow text-gold-600">
        {title} <span className="rounded-full bg-mint-50 px-2 py-0.5 text-xs text-green-800">{notices.length}</span>
      </h3>
      {notices.length ? (
        <ul aria-label={`${title} projects`} className="mt-2 divide-y divide-line">
          {notices.map((n) => (
            <li key={n.slug} className="py-3">
              <Link href={`/news/${n.slug}`} className="font-semibold leading-snug text-ink hover:text-green-700 hover:underline">
                {n.isNew && <NewBadge />}
                {n.title}
              </Link>
              <p className="mt-1 text-sm text-muted">
                {NOTICE_TYPE[n.type].label}
                {n.testCode !== "General" && <> · {n.testCode}</>}
                {deadline && n.deadline ? (
                  <>
                    {" "}· Apply by <time dateTime={n.deadline}>{formatDate(n.deadline)}</time>
                  </>
                ) : (
                  !deadline && <> · Dates to be announced</>
                )}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 py-3 text-sm text-muted">{empty}</p>
      )}
    </div>
  );
}

/** Homepage "News & Updates": Admissions and Notifications tabs, with every advertisement beside them. */
export function HomeNewsUpdates({
  open,
  incoming,
  notifications,
  adverts,
}: {
  open: NoticeRow[];
  incoming: NoticeRow[];
  notifications: ResourceCard[];
  adverts: Advert[];
}) {
  return (
    <section aria-labelledby="home-news-title" className="border-b border-line">
      <div className="mx-auto max-w-site px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <p className="eyebrow">Latest from ETC</p>
        <h1 id="home-news-title" className="mt-3 font-serif text-3xl font-semibold text-green-700 sm:text-4xl">
          News &amp; Updates
        </h1>
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div id="home-news" className="min-w-0 lg:col-span-8">
            <Tabs
              label="News and updates"
              listClassName="flex gap-1"
              tabClassName={FOLDER_TAB}
              panelsClassName={PANEL}
              tabs={[
                {
                  id: "home-admissions",
                  label: "Admissions",
                  panel: (
                    <>
                      <div className="grid max-h-[26rem] gap-6 overflow-y-auto px-5 py-5 sm:px-6">
                        <ProjectList title="Open" notices={open} deadline empty="There are no open applications right now." />
                        <ProjectList title="Incoming" notices={incoming} deadline={false} empty="No incoming projects have been announced yet." />
                      </div>
                      <MoreLink href="/open-applications">All admissions / projects</MoreLink>
                    </>
                  ),
                },
                {
                  id: "home-notifications",
                  label: "Notifications",
                  panel: (
                    <>
                      {notifications.length ? (
                        <ul aria-label="Notifications" className="max-h-[26rem] divide-y divide-line overflow-y-auto px-5 sm:px-6">
                          {notifications.map((r) => (
                            <li key={r.id} className="flex items-start gap-3 py-3">
                              <Icon name="file" className="mt-0.5 size-5 shrink-0 text-gold-500" />
                              <div className="min-w-0">
                                <a href={r.fileUrl} target="_blank" rel="noopener" className="font-semibold leading-snug text-ink hover:text-green-700 hover:underline">
                                  {r.isNew && <NewBadge />}
                                  {r.title}
                                  <span className="sr-only"> ({r.fileKind}, opens in a new tab)</span>
                                </a>
                                <p className="mt-1 text-sm text-muted">
                                  <time dateTime={r.date}>{formatDate(r.date)}</time> · {r.fileKind}, {r.sizeLabel}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="px-5 py-5 text-sm text-muted sm:px-6">No notifications have been published yet.</p>
                      )}
                      <MoreLink href="/resources?type=notification">All notifications</MoreLink>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <aside aria-labelledby="home-adverts-title" className="min-w-0 lg:col-span-4">
            <h2 id="home-adverts-title" className="inline-block rounded-t-lg border border-b-0 border-line bg-white px-5 py-2.5 text-sm font-semibold text-green-800">
              Advertisements
            </h2>
            <div className={`-mt-px ${PANEL}`}>
              {adverts.length ? (
                <ul id="home-adverts" className="max-h-[26rem] divide-y divide-line overflow-y-auto px-5">
                  {adverts.map((a) => (
                    <li key={a.id}>
                      <a href={a.file.url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3 py-4">
                        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-mint-50 text-green-800" title={`Opens the ${a.file.kind}`}>
                          <Icon name={a.file.isImage ? "image" : "file"} className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold leading-snug text-ink group-hover:text-green-700 group-hover:underline">
                            {a.isNew && <NewBadge />}
                            {a.title}
                          </span>
                          <span className="mt-1 block text-sm text-muted">
                            <AdvertDates advert={a} />
                          </span>
                          <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-green-700" aria-hidden="true">
                            Open {a.file.kind} <Icon name="external" className="size-3.5" />
                          </span>
                          <span className="sr-only"> ({a.file.kind}, opens in a new tab)</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-5 text-sm text-muted">No advertisements at the moment.</p>
              )}
              <MoreLink href="/advertisements">All advertisements</MoreLink>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
