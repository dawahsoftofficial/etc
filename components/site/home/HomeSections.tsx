// Homepage sections ported from mockup/index.html. Static copy is verbatim; lists come from the database.
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import type { ClientSector } from "@prisma/client";
import type { StatItem } from "@/lib/content/types";
import { Counter } from "../Counter";
import { HELP_DESK_URL } from "@/lib/nav";

const EXPLORE: { label: string; href: string; icon: IconName; text: string; tone: string }[] = [
  { label: "About ETC", href: "/about", icon: "building", text: "Who we are and our mandate.", tone: "bg-green-100 text-green-800" },
  { label: "Tests & Assessments", href: "/tests", icon: "check", text: "Every test ETC conducts.", tone: "bg-sky-50 text-sky-800" },
  { label: "Candidate Services", href: "/candidate-services", icon: "users", text: "Register, slips and results.", tone: "bg-amber-50 text-amber-800" },
  { label: "Institutional Solutions", href: "/institutions", icon: "grid", text: "Testing for your organisation.", tone: "bg-indigo-50 text-indigo-800" },
  { label: "Quality & Methods", href: "/quality", icon: "shield", text: "How we keep tests fair.", tone: "bg-teal-50 text-teal-800" },
  { label: "News & Resources", href: "/news", icon: "megaphone", text: "Notices, keys and papers.", tone: "bg-gold-100 text-gold-600" },
  { label: "Gallery", href: "/gallery", icon: "image", text: "Photos from ETC events.", tone: "bg-violet-50 text-violet-800" },
  { label: "Get in Touch", href: HELP_DESK_URL, icon: "phone", text: "HEC online help desk.", tone: "bg-red-50 text-red-800" },
];

/** Eight boxes linking to the main sections of the site. */
export function ExploreGrid() {
  return (
    <section id="explore" aria-labelledby="explore-title" className="scroll-mt-24 py-14 sm:py-16">
      <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
        <p className="eyebrow">Explore ETC</p>
        <h2 id="explore-title" className="mt-3 font-serif text-3xl font-semibold text-green-700 sm:text-4xl">
          Find your way
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {EXPLORE.map((e) => (
            <li key={e.href}>
              <Link
                href={e.href}
                className="group flex h-full flex-col rounded-xl border border-line bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-lift sm:p-5"
              >
                <span className={`grid size-10 place-items-center rounded-lg ${e.tone}`} aria-hidden="true">
                  <Icon name={e.icon} className="size-5" />
                </span>
                <span className="mt-3 font-semibold leading-snug text-ink group-hover:text-green-700">{e.label}</span>
                <span className="mt-1 text-sm text-muted">{e.text}</span>
                <Icon name="arrow" className="mt-auto size-4 pt-0 text-gold-600 transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Numbers({ stats }: { stats: StatItem[] }) {
  return (
    <section id="numbers" aria-labelledby="numbers-title" className="scroll-mt-24 border-y border-gold-300/50 bg-cream-50">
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
    <section id="partners" aria-labelledby="clients-title" className="scroll-mt-24 overflow-hidden py-16">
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
