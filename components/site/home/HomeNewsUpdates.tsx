import Link from "next/link";
import { AdvertDates } from "@/components/site/advertisements/AdvertDates";
import { Tabs } from "@/components/site/Tabs";
import { Icon, type IconName } from "@/components/ui/icon";
import type { Advert } from "@/lib/content/advertisements";
import type { NoticeRow, ResourceCard } from "@/lib/content/types";
import { advertStatus } from "@/lib/deadline-status";
import { formatDate } from "@/lib/format";
import type { SiteSettings } from "@/lib/validation/content";
import { NewBadge } from "@/components/site/StatusChip";
import { AdvertChip, DeadlineChip, TestChip, TypeChip, UpcomingChip } from "./Chips";

/** Folder-style tabs: the selected tab joins the white panel below it and gets a gold top edge. */
export const FOLDER_TAB =
  "-mb-px whitespace-nowrap rounded-t-lg border border-b-0 border-line bg-mint-100 px-3 py-2.5 text-sm font-semibold text-green-800 transition-colors hover:bg-white sm:px-5 aria-selected:bg-white aria-selected:text-green-900 aria-selected:shadow-[inset_0_3px_0_var(--color-gold-500)]";
export const PANEL = "rounded-b-xl rounded-tr-xl border border-line bg-white shadow-lift";
/** A list row that tints on hover. */
export const ROW = "-mx-3 flex items-start gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-mint-50";

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-line bg-mint-50/60 px-5 py-3 sm:px-6">
      <Link href={href} className="group inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900">
        {children} <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

/** A small tinted square holding an icon. */
export function IconTile({ name, tone }: { name: IconName; tone: string }) {
  return (
    <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${tone}`} aria-hidden="true">
      <Icon name={name} className="size-5" />
    </span>
  );
}

type Quick = { label: string; icon: IconName; href: string; external?: boolean };

function quickLinks(settings: SiteSettings): Quick[] {
  return [
    { label: "Find a test", icon: "search", href: "/tests" },
    { label: "Register", icon: "register", href: settings.portalRegistrationUrl, external: true },
    { label: "Roll number slips", icon: "card", href: "/roll-no-slip" },
    { label: "Results", icon: "results", href: "/results" },
    { label: "Test calendar", icon: "calendar", href: "/test-calendar" },
  ];
}

const QUICK =
  "inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-inset ring-white/25 transition-colors hover:bg-gold-300 hover:text-green-950 hover:ring-gold-300 focus-visible:bg-gold-300 focus-visible:text-green-950";

/** The short green band at the top of the homepage; the news cards below pull up over its lower edge. */
function HomeHero({ settings }: { settings: SiteSettings }) {
  return (
    <div className="on-dark relative isolate overflow-hidden bg-green-800 text-white">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative background, same image as the About hero */}
      <img src="/images/about/etc-building-hero.webp" alt="" aria-hidden="true" className="absolute inset-0 -z-20 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-green-900/95 via-green-800/85 to-green-800/60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_24rem_at_85%_-10%,rgba(217,190,124,.28),transparent_60%),radial-gradient(40rem_20rem_at_0%_110%,rgba(46,125,91,.55),transparent_65%)]"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-site px-4 pb-24 pt-10 sm:px-6 sm:pt-12 lg:px-8 lg:pb-40">
        <p className="eyebrow">Higher Education Commission · Pakistan</p>
        <h1 className="mt-3 max-w-3xl font-serif text-3xl font-semibold leading-tight sm:text-4xl">
          Education Testing Council
        </h1>
        <p className="mt-3 max-w-2xl text-white/85 sm:text-lg">
          Standardized, secure and merit-based tests for admissions, scholarships, licensing and careers across Pakistan.
        </p>
        <nav aria-label="Quick links" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {quickLinks(settings).map((q) => (
              <li key={q.label}>
                {q.external ? (
                  <a href={q.href} target="_blank" rel="noopener" className={QUICK}>
                    <Icon name={q.icon} className="size-4" /> {q.label}
                    <span className="sr-only"> (official ETC portal, opens in new tab)</span>
                  </a>
                ) : (
                  <Link href={q.href} className={QUICK}>
                    <Icon name={q.icon} className="size-4" /> {q.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <p className="eyebrow mt-10">Latest from ETC</p>
        <h2 id="home-news-title" className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
          News &amp; Updates
        </h2>
      </div>
    </div>
  );
}

function ProjectList({ title, notices, empty, today, incoming }: { title: string; notices: NoticeRow[]; empty: string; today: string; incoming?: boolean }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-eyebrow text-gold-600">
        {title} <span className="rounded-full bg-gold-100 px-2 py-0.5 text-xs text-gold-600">{notices.length}</span>
      </h3>
      {notices.length ? (
        <ul aria-label={`${title} projects`} className="mt-2 divide-y divide-line">
          {notices.map((n) => (
            <li key={n.slug}>
              <Link href={`/news/${n.slug}`} className={`group ${ROW}`}>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-snug text-ink group-hover:text-green-700 group-hover:underline">
                    {n.isNew && <NewBadge />}
                    {n.title}
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-muted">
                    {incoming ? <UpcomingChip /> : n.deadline && <DeadlineChip deadline={n.deadline} today={today} />}
                    <TypeChip type={n.type} />
                    {n.testCode !== "General" && <TestChip code={n.testCode} />}
                    <span className="ml-1">
                      {!incoming && n.deadline ? (
                        <>
                          Apply by <time dateTime={n.deadline}>{formatDate(n.deadline)}</time>
                        </>
                      ) : (
                        "Dates to be announced"
                      )}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 py-3 text-sm text-muted">{empty}</p>
      )}
    </div>
  );
}

/** Adverts still open (or not open yet) first, closed ones after; each group keeps its newest-first order. */
function sortAdverts(adverts: Advert[], today: string): Advert[] {
  const closed = (a: Advert) => advertStatus(a.opensOn, a.closesOn, today)?.state === "closed";
  return [...adverts.filter((a) => !closed(a)), ...adverts.filter(closed)];
}

/**
 * Homepage hero plus "News & Updates": Admissions and Notifications tabs, with every advertisement beside them.
 * The cards sit half on the hero. `today` is Pakistan's date (ISO), used for the status chips.
 */
export function HomeNewsUpdates({
  open,
  incoming,
  notifications,
  adverts,
  settings,
  today,
}: {
  open: NoticeRow[];
  incoming: NoticeRow[];
  notifications: ResourceCard[];
  adverts: Advert[];
  settings: SiteSettings;
  today: string;
}) {
  return (
    <section aria-labelledby="home-news-title" className="border-b border-line">
      <HomeHero settings={settings} />
      <div className="relative mx-auto -mt-16 max-w-site px-4 pb-14 sm:px-6 lg:-mt-32 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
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
                        <ProjectList title="Open" notices={open} today={today} empty="There are no open applications right now." />
                        <ProjectList title="Incoming" notices={incoming} today={today} incoming empty="No incoming projects have been announced yet." />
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
                        <ul aria-label="Notifications" className="max-h-[26rem] divide-y divide-line overflow-y-auto px-5 py-2 sm:px-6">
                          {notifications.map((r) => (
                            <li key={r.id}>
                              <a href={r.fileUrl} target="_blank" rel="noopener" className={`group ${ROW}`}>
                                <IconTile name="megaphone" tone="bg-gold-100 text-gold-600" />
                                <span className="min-w-0">
                                  <span className="block font-semibold leading-snug text-ink group-hover:text-green-700 group-hover:underline">
                                    {r.isNew && <NewBadge />}
                                    {r.title}
                                    <span className="sr-only"> ({r.fileKind}, opens in a new tab)</span>
                                  </span>
                                  <span className="mt-1 block text-sm text-muted">
                                    <time dateTime={r.date}>{formatDate(r.date)}</time> · {r.fileKind}, {r.sizeLabel}
                                  </span>
                                </span>
                              </a>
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
            <h2
              id="home-adverts-title"
              className="inline-block rounded-t-lg border border-b-0 border-line bg-white px-5 py-2.5 text-sm font-semibold text-green-900 shadow-[inset_0_3px_0_var(--color-gold-500)]"
            >
              Advertisements
            </h2>
            <div className={`-mt-px ${PANEL}`}>
              {adverts.length ? (
                <ul id="home-adverts" className="max-h-[26rem] divide-y divide-line overflow-y-auto px-5 py-1">
                  {sortAdverts(adverts, today).map((a) => {
                    const closed = advertStatus(a.opensOn, a.closesOn, today)?.state === "closed";
                    return (
                      <li key={a.id}>
                        <a href={a.file.url} target="_blank" rel="noopener noreferrer" className={`group ${ROW} py-4`}>
                          <IconTile name={a.file.isImage ? "image" : "file"} tone={closed ? "bg-slate-100 text-slate-600" : "bg-green-100 text-green-800"} />
                          <span className="min-w-0 flex-1">
                            <span className={`block font-semibold leading-snug group-hover:text-green-700 group-hover:underline ${closed ? "text-muted" : "text-ink"}`}>
                              {a.isNew && <NewBadge />}
                              {a.title}
                            </span>
                            <span className="mt-2 flex flex-wrap gap-1.5">
                              <AdvertChip opensOn={a.opensOn} closesOn={a.closesOn} today={today} />
                              {a.testCode && <TestChip code={a.testCode} />}
                            </span>
                            <span className="mt-1.5 block text-sm text-muted">
                              <AdvertDates advert={a} />
                            </span>
                            <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-green-700" aria-hidden="true">
                              Open {a.file.kind} <Icon name="external" className="size-3.5" />
                            </span>
                            <span className="sr-only"> ({a.file.kind}, opens in a new tab)</span>
                          </span>
                        </a>
                      </li>
                    );
                  })}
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
