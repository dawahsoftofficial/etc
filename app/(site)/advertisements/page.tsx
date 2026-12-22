import type { Metadata } from "next";
import Link from "next/link";
import Image from "@/components/ui/image";
import { ROW_BUTTON, ROW_BUTTON_PRIMARY, ROW_LIST } from "@/components/site/ResourceRow";
import { AdvertDates } from "@/components/site/advertisements/AdvertDates";
import { Icon } from "@/components/ui/icon";
import { getAdvertisements } from "@/lib/content/advertisements";
import { pageMetadata } from "@/lib/seo";
import { NewBadge } from "@/components/site/StatusChip";

export const metadata: Metadata = pageMetadata({
  title: "Advertisements",
  description: "Admission and recruitment test advertisements published by the Education Testing Council.",
  path: "/advertisements",
});

export default async function AdvertisementsPage() {
  const adverts = await getAdvertisements();

  return (
    <>
      <section className="on-dark relative bg-green-900 text-white">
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
          <ul id="advert-list" className={ROW_LIST}>
            {adverts.map((a) => (
              <li key={a.id} className="grid gap-4 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-6">
                <a
                  href={a.file.url}
                  target="_blank"
                  rel="noopener"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="relative hidden h-24 w-[4.5rem] shrink-0 overflow-hidden rounded-lg border border-line bg-cream-50 sm:block"
                >
                  {a.file.isImage ? (
                    <Image src={a.file.url} alt="" fill sizes="72px" className="object-cover object-top" />
                  ) : (
                    <span className="grid h-full place-items-center text-green-800">
                      <Icon name="file" className="size-7" />
                    </span>
                  )}
                </a>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-green-800">{a.testCode ?? "Recruitment"}</p>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-ink sm:text-2xl">
                    {a.isNew && <NewBadge />}
                    {a.title}
                  </h2>
                  <p className="mt-2 font-semibold text-green-800">
                    <AdvertDates advert={a} />
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <a href={a.file.url} target="_blank" rel="noopener" className={ROW_BUTTON}>
                    View advert <Icon name="external" className="size-4" />
                    <span className="sr-only">
                      {" "}
                      {a.title} ({a.file.kind}, opens in a new tab)
                    </span>
                  </a>
                  {a.linkUrl &&
                    (a.linkUrl.startsWith("https://") ? (
                      <a href={a.linkUrl} target="_blank" rel="noopener" className={ROW_BUTTON_PRIMARY}>
                        How to apply <Icon name="external" className="size-4" />
                        <span className="sr-only"> for {a.title} (opens in a new tab)</span>
                      </a>
                    ) : (
                      <Link href={a.linkUrl} className={ROW_BUTTON_PRIMARY}>
                        How to apply <Icon name="arrow" className="size-4" />
                        <span className="sr-only"> for {a.title}</span>
                      </Link>
                    ))}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">No advertisements have been published yet. See <Link href="/news" className="font-semibold text-green-700 hover:underline">all notices</Link>.</p>
        )}
      </div>
    </>
  );
}
