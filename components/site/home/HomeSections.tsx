// Homepage sections ported from mockup/index.html. Static copy is verbatim; lists come from the database.
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import type { ClientSector } from "@prisma/client";
import type { NoticeRow as NoticeRowData, ScheduleItem as ScheduleItemData, StatItem } from "@/lib/content/types";
import { NoticeRow } from "../NoticeRow";
import { ScheduleItem } from "../ScheduleItem";
import { Counter } from "../Counter";

const CANDIDATE_LINKS: { href: string; label: string; icon: IconName; accent: string }[] = [
  { href: "/open-applications", label: "Open Applications", icon: "register", accent: "bg-mint-100 text-green-800" },
  { href: "/candidates", label: "List of Candidates", icon: "users", accent: "bg-blue-50 text-blue-800" },
  { href: "/results", label: "All Results", icon: "results", accent: "bg-gold-100 text-gold-600" },
];

export function CandidateLinks() {
  return (
    <nav aria-label="Candidate shortcuts" className="bg-mint-50">
      <ul className="mx-auto grid max-w-site gap-2 px-4 pb-1 pt-5 sm:grid-cols-3 sm:gap-3 sm:px-6 sm:pt-7 lg:px-8">
        {CANDIDATE_LINKS.map(({ href, label, icon, accent }) => (
          <li key={href}>
            <Link href={href} className="group flex h-full min-h-14 items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 font-semibold text-green-800 shadow-card hover:border-green-700 hover:bg-cream-50 sm:px-4">
              <span className={`grid size-9 shrink-0 place-items-center rounded-full ${accent}`}><Icon name={icon} className="size-4" /></span>
              <span className="flex-1">{label}</span>
              <Icon name="arrow" className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Results take two thirds of the row; the advertisements box (passed in) takes the rest. */
export function HomeResults({ notices, aside }: { notices: NoticeRowData[]; aside: React.ReactNode }) {
  return (
    <section id="results" aria-labelledby="home-results-title" className="scroll-mt-40 border-b border-line">
      <div className="mx-auto grid max-w-site gap-12 px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-12 lg:px-8">
        <div className="min-w-0 lg:col-span-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Test results</p>
              <h1 id="home-results-title" className="mt-3 font-serif text-3xl font-semibold text-green-700 sm:text-4xl">
                Results
              </h1>
            </div>
            <Link href="/results" className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900">
              View all results <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          {notices.length ? (
            <ul id="home-results" aria-label="Result notices" className="mt-6 border-t border-line">
              {notices.map((n) => (
                <NoticeRow key={n.slug} notice={n} />
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-muted">No results have been published yet.</p>
          )}
        </div>
        <div className="min-w-0 lg:col-span-4">{aside}</div>
      </div>
    </section>
  );
}

export function Announcements({ notices, schedule }: { notices: NoticeRowData[]; schedule: ScheduleItemData[] }) {
  return (
    <section aria-labelledby="news-title" className="mx-auto max-w-site px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8" data-reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">News &amp; Notices</p>
              <h2 id="news-title" className="mt-3 font-serif text-3xl font-semibold text-green-700 sm:text-4xl">
                Latest Announcements
              </h2>
            </div>
            <Link href="/news" className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900">
              View all notices <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          <ul id="home-notices" className="mt-6 border-t border-line">
            {notices.map((n) => (
              <NoticeRow key={n.slug} notice={n} />
            ))}
          </ul>
        </div>
        <aside className="lg:col-span-4" data-reveal aria-labelledby="dates-title">
          <div className="on-dark relative overflow-hidden rounded-2xl bg-green-900 p-7 text-white lg:sticky lg:top-40">
            <div className="pattern-dots absolute inset-0 opacity-70" aria-hidden="true" />
            <div className="relative">
              <p className="eyebrow">Plan ahead</p>
              <h2 id="dates-title" className="mt-3 font-serif text-2xl font-semibold">
                Upcoming Test Dates
              </h2>
              <ul id="home-schedule" className="mt-4">
                {schedule.slice(0, 4).map((s) => (
                  <ScheduleItem key={s.session} item={s} />
                ))}
              </ul>
              <p className="mt-4 text-xs text-white/60">Official dates are confirmed in each test notice.</p>
              <Link
                href="/candidate-services#schedule"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-green-800 hover:bg-cream-50"
              >
                Full schedule
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export function Numbers({ stats }: { stats: StatItem[] }) {
  return (
    <section aria-labelledby="numbers-title" className="border-y border-gold-300/50 bg-cream-50">
      <div className="mx-auto max-w-site px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4" data-reveal>
          <div>
            <p className="eyebrow">ETC at a glance</p>
            <h2 id="numbers-title" className="mt-3 font-serif text-3xl font-semibold text-green-700 sm:text-4xl">
              Our Record in Numbers
            </h2>
          </div>
          <p className="text-sm text-muted">Candidates tested since 2017; project and development figures since 1 July 2021, as recorded in ETC’s institutional data.</p>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4">
          {stats.map((s, k) => (
            <div key={s.label} className={`flex flex-col px-2 lg:px-6 ${k % 4 ? "lg:border-l lg:border-gold-300/50" : "lg:pl-0"}`}>
              <dt className="order-2 text-sm font-medium text-muted">{s.label}</dt>
              <dd className="order-1 font-serif text-3xl font-semibold text-green-700 sm:text-[2.6rem]">
                <Counter value={s.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const SECTOR_ORDER: ClientSector[] = ["FEDERAL", "UNIVERSITY", "PROVINCIAL", "OTHER"];

export function ClientsMarquee({ clients }: { clients: Record<ClientSector, string[]> }) {
  const names = SECTOR_ORDER.flatMap((s) => clients[s]);
  const item = (n: string, k: number, hidden: boolean) => (
    <li key={`${hidden ? "b" : "a"}${k}`} className="flex items-center gap-10 font-serif text-lg text-ink/70" aria-hidden={hidden || undefined}>
      {n}
      <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
    </li>
  );
  return (
    <section aria-labelledby="clients-title" className="overflow-hidden py-16">
      <div className="mx-auto max-w-site px-4 text-center sm:px-6 lg:px-8">
        <p className="eyebrow justify-center">Track record</p>
        <h2 id="clients-title" className="mt-3 font-serif text-2xl font-semibold text-green-700 sm:text-3xl">
          Trusted by Institutions Across Pakistan
        </h2>
      </div>
      <div className="marquee relative mt-10" tabIndex={0} aria-label="Client institutions (scrolling list)" role="region">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-white to-transparent" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-white to-transparent" aria-hidden="true" />
        <ul className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
          {names.map((n, k) => item(n, k, false))}
          {names.map((n, k) => item(n, k, true))}
        </ul>
      </div>
      <p className="mt-8 text-center">
        <Link href="/institutions#clients" className="text-sm font-semibold text-green-700 hover:text-green-900">
          See all clients and partners
        </Link>
      </p>
    </section>
  );
}
