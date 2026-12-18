import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { isAdvertOpen, type Advert } from "@/lib/content/advertisements";
import { formatDate } from "@/lib/format";

/** Every published advert beside the homepage results, open ones first; each title opens the advert file. */
export function HomeAdverts({ adverts, today }: { adverts: Advert[]; today: string }) {
  const sorted = [...adverts.filter((a) => isAdvertOpen(a, today)), ...adverts.filter((a) => !isAdvertOpen(a, today))];
  return (
    <aside aria-labelledby="home-adverts-title" className="on-dark relative overflow-hidden rounded-2xl bg-green-900 p-6 text-white sm:p-7">
      <div className="pattern-dots absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative">
        <p className="eyebrow">Jobs &amp; tests</p>
        <h2 id="home-adverts-title" className="mt-3 font-serif text-2xl font-semibold">
          Advertisements
        </h2>
        {sorted.length ? (
          <ul id="home-adverts" className="mt-4">
            {sorted.map((a) => {
              const open = isAdvertOpen(a, today);
              return (
                <li key={a.id} className="flex items-start gap-3 border-b border-white/10 py-3 last:border-0">
                  <Icon name="megaphone" className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug text-white">
                      <a className="hover:underline" href={a.file.url} target="_blank" rel="noopener noreferrer">
                        {a.title}
                        <span className="sr-only"> ({a.file.kind}, opens in a new tab)</span>
                      </a>
                    </p>
                    <p className="mt-0.5 text-sm text-white/70">
                      {open ? (
                        a.closesOn ? <>Apply by {formatDate(a.closesOn)}</> : <>Advertised {formatDate(a.opensOn)}</>
                      ) : (
                        <>Closed{a.closesOn && <> {formatDate(a.closesOn)}</>}</>
                      )}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-white/70">No advertisements at the moment.</p>
        )}
        <Link
          href="/advertisements"
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-green-800 hover:bg-cream-50"
        >
          All advertisements
        </Link>
      </div>
    </aside>
  );
}
