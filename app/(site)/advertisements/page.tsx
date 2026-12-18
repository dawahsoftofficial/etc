import type { Metadata } from "next";
import Link from "next/link";
import { AdvertPoster } from "@/components/site/advertisements/AdvertPoster";
import { StatusChip } from "@/components/site/StatusChip";
import { Icon } from "@/components/ui/icon";
import { getAdvertisements, isAdvertOpen } from "@/lib/content/advertisements";
import { formatDate, todayInKarachi, toIsoDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Advertisements",
  description: "Admission and recruitment test advertisements published by the Education Testing Council.",
  path: "/advertisements",
});

export default async function AdvertisementsPage() {
  const adverts = await getAdvertisements();
  const today = toIsoDate(todayInKarachi());

  return (
    <>
      <section className="on-dark relative bg-green-900 text-white">
        <div className="pattern-dots absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-site px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-white/75">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href="/" className="hover:text-white hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/news" className="hover:text-white hover:underline">News &amp; Notices</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">Advertisements</li>
            </ol>
          </nav>
          <h1 className="mt-5 font-serif text-4xl font-semibold leading-tight sm:text-5xl">Advertisements</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-white/85 sm:text-lg">
            Admission and recruitment tests advertised by ETC, newest first. Open an advert to read who can apply, the test pattern and how to register.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-site px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {adverts.length ? (
          <ul id="advert-list" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {adverts.map((a) => {
              const open = isAdvertOpen(a, today);
              return (
                <li key={a.id} className="flex flex-col rounded-2xl border border-line bg-white p-4 shadow-card">
                  <AdvertPoster advert={a} sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 90vw" />
                  <div className="mt-4 flex flex-1 flex-col">
                    <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-eyebrow text-gold-600">
                      {a.testCode ?? "Recruitment"} · <time dateTime={a.opensOn}>{formatDate(a.opensOn)}</time>
                    </p>
                    <h2 className="mt-2 font-serif text-lg font-semibold leading-snug text-green-800">{a.title}</h2>
                    <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
                      <StatusChip status={open ? "OPEN" : "CLOSED"} />
                      {a.closesOn && (
                        <span>
                          {open ? "Apply by" : "Closed"} <time dateTime={a.closesOn}>{formatDate(a.closesOn)}</time>
                        </span>
                      )}
                    </p>
                    {a.linkUrl && (
                      <p className="mt-auto pt-4">
                        {a.linkUrl.startsWith("https://") ? (
                          <a href={a.linkUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:underline">
                            Details &amp; how to apply <Icon name="external" className="size-4" />
                          </a>
                        ) : (
                          <Link href={a.linkUrl} className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:underline">
                            Details &amp; how to apply <Icon name="arrow" className="size-4" />
                          </Link>
                        )}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-muted">No advertisements have been published yet. See <Link href="/news" className="font-semibold text-green-700 hover:underline">all notices</Link>.</p>
        )}
      </div>
    </>
  );
}
