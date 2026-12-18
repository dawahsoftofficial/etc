// Homepage sections ported from mockup/index.html. Static copy is verbatim; lists come from the database.
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import type { ClientSector } from "@prisma/client";
import type { StatItem } from "@/lib/content/types";
import { Counter } from "../Counter";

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
