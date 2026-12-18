import Link from "next/link";
import { FOLDER_TAB, MoreLink, PANEL } from "@/components/site/home/HomeNewsUpdates";
import { NewBadge } from "@/components/site/StatusChip";
import { Tabs } from "@/components/site/Tabs";
import { Icon, type IconName } from "@/components/ui/icon";
import type { AnswerKeySet } from "@/lib/content/answer-keys";
import type { ResourceCard } from "@/lib/content/types";
import { formatDate } from "@/lib/format";

const LIST = "max-h-[26rem] divide-y divide-line overflow-y-auto px-5 sm:px-6";

const OTHER: { label: string; href: string; icon: IconName; text: string }[] = [
  { label: "Test Calendar", href: "/test-calendar", icon: "calendar", text: "Dates of ETC’s regular tests this year." },
  { label: "Important Instructions & SOPs / Guidelines", href: "/resources?type=guide", icon: "shield", text: "Rules, SOPs and guidance for candidates." },
  { label: "FAQs", href: "/faqs", icon: "help", text: "Answers to common questions." },
];

function FileList({ label, items, empty }: { label: string; items: ResourceCard[]; empty: string }) {
  return items.length ? (
    <ul aria-label={label} className={LIST}>
      {items.map((r) => (
        <li key={r.id} className="flex items-start gap-3 py-3">
          <Icon name="file" className="mt-0.5 size-5 shrink-0 text-gold-500" />
          <div className="min-w-0">
            <a href={r.fileUrl} target="_blank" rel="noopener" className="font-semibold leading-snug text-ink hover:text-green-700 hover:underline">
              {r.isNew && <NewBadge />}
              {r.title}
              <span className="sr-only"> ({r.fileKind}, opens in a new tab)</span>
            </a>
            <p className="mt-1 text-sm text-muted">
              {r.testCode} · {r.fileKind}, {r.sizeLabel}
            </p>
          </div>
        </li>
      ))}
    </ul>
  ) : (
    <p className="px-5 py-5 text-sm text-muted sm:px-6">{empty}</p>
  );
}

/** Homepage "Resources": Answer Keys, Syllabus and Sample Papers tabs with a Roll Number Slips button, and other resources beside them. */
export function HomeResources({ answerKeys, syllabi, samplePapers }: { answerKeys: AnswerKeySet[]; syllabi: ResourceCard[]; samplePapers: ResourceCard[] }) {
  return (
    <section aria-labelledby="home-resources-title" className="border-b border-line">
      <div className="mx-auto max-w-site px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <p className="eyebrow">Prepare for your test</p>
        <h2 id="home-resources-title" className="mt-3 font-serif text-3xl font-semibold text-green-700 sm:text-4xl">
          Resources
        </h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div id="home-resources" className="min-w-0 lg:col-span-8">
            <Tabs
              label="Resources"
              listClassName="flex gap-1"
              tabClassName={FOLDER_TAB}
              panelsClassName={PANEL}
              extra={
                <Link
                  href="/roll-no-slip"
                  className="mb-2 inline-flex items-center gap-2 rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                >
                  <Icon name="card" className="size-4" /> Roll Number Slips
                </Link>
              }
              tabs={[
                {
                  id: "home-answer-keys",
                  label: "Answer Keys",
                  panel: (
                    <>
                      {answerKeys.length ? (
                        <ul aria-label="Answer keys" className={LIST}>
                          {answerKeys.map((k) => (
                            <li key={k.id} className="flex items-start gap-3 py-3">
                              <Icon name="check" className="mt-0.5 size-5 shrink-0 text-gold-500" />
                              <div className="min-w-0">
                                <Link href={`/answer-keys#${k.slug}`} className="font-semibold leading-snug text-ink hover:text-green-700 hover:underline">
                                  {k.isNew && <NewBadge />}
                                  {k.title}
                                </Link>
                                <p className="mt-1 text-sm text-muted">
                                  {k.testCode && <>{k.testCode} · </>}Test held <time dateTime={k.testDate}>{formatDate(k.testDate)}</time> · {k.fileCount}{" "}
                                  {k.fileCount === 1 ? "file" : "files"}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="px-5 py-5 text-sm text-muted sm:px-6">No answer keys have been published yet.</p>
                      )}
                      <MoreLink href="/answer-keys">All answer keys</MoreLink>
                    </>
                  ),
                },
                {
                  id: "home-syllabus",
                  label: "Syllabus",
                  panel: (
                    <>
                      <FileList label="Syllabi" items={syllabi} empty="No syllabi have been published yet." />
                      <MoreLink href="/resources?type=syllabus">All syllabi</MoreLink>
                    </>
                  ),
                },
                {
                  id: "home-sample-papers",
                  label: "Sample Papers",
                  panel: (
                    <>
                      <FileList label="Sample papers" items={samplePapers} empty="No sample papers have been published yet." />
                      <MoreLink href="/resources?type=sample-paper">All sample papers</MoreLink>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <aside aria-labelledby="home-other-resources-title" className="min-w-0 lg:col-span-4">
            <h3 id="home-other-resources-title" className="inline-block rounded-t-lg border border-b-0 border-line bg-white px-5 py-2.5 text-sm font-semibold text-green-800">
              Other Resources
            </h3>
            <ul className={`-mt-px divide-y divide-line px-5 ${PANEL}`}>
              {OTHER.map((o) => (
                <li key={o.href}>
                  <Link href={o.href} className="group flex items-start gap-3 py-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-md bg-mint-50 text-green-800">
                      <Icon name={o.icon} className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug text-ink group-hover:text-green-700 group-hover:underline">{o.label}</span>
                      <span className="mt-0.5 block text-sm text-muted">{o.text}</span>
                    </span>
                    <Icon name="arrow" className="mt-1 size-4 shrink-0 text-gold-500" />
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
