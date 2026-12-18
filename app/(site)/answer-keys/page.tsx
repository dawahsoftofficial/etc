import type { Metadata } from "next";
import Link from "next/link";
import { AnswerKeyTable } from "@/components/site/answer-keys/AnswerKeyTable";
import { PortalLink } from "@/components/site/PortalLink";
import { getAnswerKeys } from "@/lib/content/answer-keys";
import { getSettings } from "@/lib/content/settings";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { NewBadge } from "@/components/site/StatusChip";

export const metadata: Metadata = pageMetadata({
  title: "Answer Keys",
  description: "Answer keys for tests conducted by the Education Testing Council, by test category and booklet colour.",
  path: "/answer-keys",
});

export default async function AnswerKeysPage() {
  const [sets, settings] = await Promise.all([getAnswerKeys(), getSettings()]);

  return (
    <>
      <section className="on-dark relative bg-green-900 text-white">
        <div className="relative mx-auto max-w-site px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-white/75">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href="/" className="hover:text-white hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/candidate-services" className="hover:text-white hover:underline">Candidate Services</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">Answer Keys</li>
            </ol>
          </nav>
          <h1 className="mt-5 font-serif text-4xl font-semibold leading-tight sm:text-5xl">Answer Keys</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-white/85 sm:text-lg">
            For transparency, ETC publishes the answer keys after each test. Find your test, then your category and booklet colour, and compare the key with the
            carbon copy of your OMR answer sheet.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {settings.portalResultsUrl.startsWith("https://") && (
              <PortalLink which="results" settings={settings} className="inline-flex items-center gap-2 rounded-md bg-gold-300 px-4 py-2.5 font-semibold text-green-950 hover:bg-gold-100">
                Check your result
              </PortalLink>
            )}
            <Link href="/results" className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">
              Result notices
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-site px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {sets.length ? (
          <>
            {sets.length > 1 && (
              <nav aria-labelledby="ak-jump" className="rounded-xl border border-line bg-mint-50 p-5">
                <h2 id="ak-jump" className="text-xs font-semibold uppercase tracking-eyebrow text-gold-600">
                  Tests with Answer Keys
                </h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {sets.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.slug}`} className="font-semibold text-green-800 hover:underline">
                        {s.isNew && <NewBadge />}
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <div className="mt-10 space-y-14">
              {sets.map((s) => (
                <section key={s.id} id={s.slug} aria-labelledby={`${s.slug}-h`} className="scroll-mt-40">
                  <p className="text-xs font-semibold uppercase tracking-eyebrow text-gold-600">
                    {s.testCode ?? "Test"} · Held {formatDate(s.testDate)} · {s.fileCount} {s.fileCount === 1 ? "file" : "files"}
                  </p>
                  <h2 id={`${s.slug}-h`} className="mt-2 font-serif text-2xl font-semibold text-green-800 sm:text-3xl">
                    {s.isNew && <NewBadge />}
                    {s.title}
                  </h2>
                  {s.intro && <p className="mt-3 max-w-3xl leading-relaxed text-ink/80">{s.intro}</p>}
                  <div className="mt-6">
                    <AnswerKeyTable set={s} />
                  </div>
                </section>
              ))}
            </div>
          </>
        ) : (
          <p className="rounded-xl border border-line bg-mint-50 p-5 text-muted">No answer keys have been published yet.</p>
        )}
      </div>
    </>
  );
}
