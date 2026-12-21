import Link from "next/link";
import { FOLDER_TAB, IconTile, MoreLink, PANEL, ROW } from "@/components/site/home/HomeNewsUpdates";
import { NewBadge } from "@/components/site/StatusChip";
import { Tabs } from "@/components/site/Tabs";
import { Icon, type IconName } from "@/components/ui/icon";
import type { AnswerKeySet } from "@/lib/content/answer-keys";
import type { ResourceCard } from "@/lib/content/types";
import { formatDate } from "@/lib/format";
import { TestChip } from "./Chips";

const LIST = "max-h-[26rem] divide-y divide-line overflow-y-auto px-5 py-2 sm:px-6";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const OTHER: { label: string; href: string; icon: IconName; tone: string; text: string }[] = [
  { label: "Test Calendar", href: "/test-calendar", icon: "calendar", tone: "bg-sky-50 text-sky-800", text: "Dates of ETC’s regular tests this year." },
  { label: "Important Instructions & SOPs / Guidelines", href: "/resources?type=guide", icon: "shield", tone: "bg-amber-50 text-amber-800", text: "Rules, SOPs and guidance for candidates." },
  { label: "FAQs", href: "/faqs", icon: "help", tone: "bg-violet-50 text-violet-800", text: "Answers to common questions." },
];

/** File-kind tint for the icon tile: PDF red, Word blue, anything else green. */
function kindTone(kind: string): string {
  if (kind === "PDF") return "bg-red-50 text-red-800";
  if (kind === "Word") return "bg-blue-50 text-blue-800";
  return "bg-green-100 text-green-800";
}

/** Calendar-leaf tile with the test day and month; the full date is also in the text beside it. */
function DateTile({ date }: { date: string }) {
  const d = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  return (
    <span className="flex w-12 shrink-0 flex-col overflow-hidden rounded-lg text-center ring-1 ring-gold-300/70" aria-hidden="true">
      <span className="bg-green-700 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">{MONTHS[d.getUTCMonth()]}</span>
      <span className="bg-white py-0.5 font-serif text-lg font-semibold leading-tight text-green-800">{d.getUTCDate()}</span>
    </span>
  );
}

function FileList({ label, items, empty }: { label: string; items: ResourceCard[]; empty: string }) {
  return items.length ? (
    <ul aria-label={label} className={LIST}>
      {items.map((r) => (
        <li key={r.id}>
          <a href={r.fileUrl} target="_blank" rel="noopener" className={`group ${ROW}`}>
            <IconTile name="file" tone={kindTone(r.fileKind)} />
            <span className="min-w-0">
              <span className="block font-semibold leading-snug text-ink group-hover:text-green-700 group-hover:underline">
                {r.isNew && <NewBadge />}
                {r.title}
                <span className="sr-only"> ({r.fileKind}, opens in a new tab)</span>
              </span>
              <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-muted">
                <TestChip code={r.testCode} />
                <span className="ml-1">
                  {r.fileKind}, {r.sizeLabel}
                </span>
              </span>
            </span>
          </a>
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
    <section id="resources" aria-labelledby="home-resources-title" className="scroll-mt-24 border-b border-line bg-gradient-to-b from-mint-50 to-white">
      <div className="mx-auto max-w-site px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <p className="eyebrow">Prepare for your test</p>
        <h2 id="home-resources-title" className="mt-3 font-serif text-3xl font-semibold text-green-700 sm:text-4xl">
          Resources
        </h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div id="home-resources" className="min-w-0 lg:col-span-8">
            <Tabs
              label="Resources"
              listClassName="no-scrollbar flex gap-1 overflow-x-auto"
              tabClassName={FOLDER_TAB}
              panelsClassName={PANEL}
              extra={
                <Link
                  href="/roll-no-slip"
                  className="mb-2 inline-flex items-center gap-2 rounded-md bg-gold-500 px-4 py-2 text-sm font-semibold text-green-950 shadow-card transition-colors hover:bg-gold-300"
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
                            <li key={k.id}>
                              <Link href={`/answer-keys#${k.slug}`} className={`group ${ROW}`}>
                                <DateTile date={k.testDate} />
                                <span className="min-w-0">
                                  <span className="block font-semibold leading-snug text-ink group-hover:text-green-700 group-hover:underline">
                                    {k.isNew && <NewBadge />}
                                    {k.title}
                                  </span>
                                  <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-muted">
                                    {k.testCode && <TestChip code={k.testCode} />}
                                    <span className="ml-1">
                                      Test held <time dateTime={k.testDate} className="font-semibold text-ink">{formatDate(k.testDate)}</time> · {k.fileCount}{" "}
                                      {k.fileCount === 1 ? "file" : "files"}
                                    </span>
                                  </span>
                                </span>
                              </Link>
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
            <h3
              id="home-other-resources-title"
              className="inline-block rounded-t-lg border border-b-0 border-line bg-white px-5 py-2.5 text-sm font-semibold text-green-900 shadow-[inset_0_3px_0_var(--color-gold-500)]"
            >
              Other Resources
            </h3>
            <ul className={`-mt-px divide-y divide-line px-5 py-1 ${PANEL}`}>
              {OTHER.map((o) => (
                <li key={o.href}>
                  <Link href={o.href} className={`group ${ROW} py-4`}>
                    <IconTile name={o.icon} tone={o.tone} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug text-ink group-hover:text-green-700 group-hover:underline">{o.label}</span>
                      <span className="mt-0.5 block text-sm text-muted">{o.text}</span>
                    </span>
                    <Icon name="arrow" className="mt-1 size-4 shrink-0 text-gold-600 transition-transform group-hover:translate-x-1" />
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
