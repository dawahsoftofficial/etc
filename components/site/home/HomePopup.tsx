import Link from "next/link";
import { Tabs, type TabItem } from "@/components/site/Tabs";
import { NewBadge } from "@/components/site/StatusChip";
import { Icon } from "@/components/ui/icon";
import { applicationView } from "@/lib/applications";
import type { AnswerKeySet } from "@/lib/content/answer-keys";
import type { NoticeRow } from "@/lib/content/types";
import { formatDate } from "@/lib/format";
import { TestChip, TypeChip } from "./Chips";
import { FOLDER_TAB, ProjectMeta, ROW } from "./HomeNewsUpdates";
import { PopupDialog } from "./PopupDialog";

// Grows with its items up to a limit, then scrolls. The panels are stacked (see Tabs stackPanels), so every tab
// takes the height of the fullest one and the centred popup doesn't move when switching tabs.
const LIST = "max-h-[min(28rem,55dvh)] divide-y divide-line overflow-y-auto px-5 py-2 sm:px-6";
const TITLE = "block font-semibold leading-snug text-ink group-hover:text-green-700 group-hover:underline";

function Count({ n }: { n: number }) {
  return <span className="ml-1.5 rounded-full bg-gold-100 px-2 py-0.5 text-xs text-gold-600">{n}</span>;
}

/**
 * Homepage popup: tabs of what an admin ticked “Mark as new” (admission projects, answer keys, announcements), and
 * the admin's notice at the bottom. Tabs with nothing in them are left out; with no tabs and no notice it renders nothing.
 */
export function HomePopup({
  projects,
  answerKeys,
  announcements,
  notice,
  today,
}: {
  projects: NoticeRow[];
  answerKeys: AnswerKeySet[];
  announcements: NoticeRow[];
  notice: string;
  today: string;
}) {
  const tabs: TabItem[] = [];

  if (projects.length)
    tabs.push({
      id: "popup-projects",
      label: (
        <>
          Admission Projects
          <Count n={projects.length} />
        </>
      ),
      panel: (
        <ul aria-label="New admission projects" className={LIST}>
          {projects.map((n) => {
            const view = applicationView(n, today);
            return (
              <li key={n.slug}>
                <Link href={`/news/${n.slug}`} className={`group ${ROW}`}>
                  <span className="min-w-0 flex-1">
                    <span className={TITLE}>
                      <NewBadge />
                      {n.title}
                    </span>
                    <ProjectMeta n={n} kind={view === "incoming" ? "incoming" : view === "past" ? "past" : "open"} today={today} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ),
    });

  if (answerKeys.length)
    tabs.push({
      id: "popup-answer-keys",
      label: (
        <>
          Answer Keys
          <Count n={answerKeys.length} />
        </>
      ),
      panel: (
        <ul aria-label="New answer keys" className={LIST}>
          {answerKeys.map((k) => (
            <li key={k.id}>
              <Link href={`/answer-keys#${k.slug}`} className={`group ${ROW}`}>
                <span className="min-w-0 flex-1">
                  <span className={TITLE}>
                    <NewBadge />
                    {k.title}
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-muted">
                    {k.testCode && <TestChip code={k.testCode} />}
                    <span className="ml-1">
                      Test held <time dateTime={k.testDate}>{formatDate(k.testDate)}</time> · {k.fileCount} {k.fileCount === 1 ? "file" : "files"}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ),
    });

  if (announcements.length)
    tabs.push({
      id: "popup-announcements",
      label: (
        <>
          Announcements
          <Count n={announcements.length} />
        </>
      ),
      panel: (
        <ul aria-label="New announcements" className={LIST}>
          {announcements.map((n) => (
            <li key={n.slug}>
              <Link href={`/news/${n.slug}`} className={`group ${ROW}`}>
                <span className="min-w-0 flex-1">
                  <span className={TITLE}>
                    <NewBadge />
                    {n.title}
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-muted">
                    <TypeChip type={n.type} />
                    <time dateTime={n.publishedAt} className="ml-1">
                      {formatDate(n.publishedAt)}
                    </time>
                  </span>
                  {n.summary && <span className="mt-1.5 line-clamp-2 block text-sm text-muted">{n.summary}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ),
    });

  if (!tabs.length && !notice) return null;

  const signature = [...projects.map((n) => n.slug), ...answerKeys.map((k) => k.slug), ...announcements.map((n) => n.slug), notice].join("|");
  const close = (
    <form method="dialog">
      <button type="submit" aria-label="Close" className="grid size-10 place-items-center rounded-md text-green-700 hover:bg-white">
        <Icon name="close" />
      </button>
    </form>
  );

  return (
    <PopupDialog signature={signature} labelledBy="home-popup-title">
      <div className="px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Highlights</p>
            <h2 id="home-popup-title" className="mt-1 font-serif text-2xl font-semibold text-green-800">
              What’s new at ETC
            </h2>
          </div>
          {close}
        </div>
        {tabs.length > 0 && (
          <div className="mt-4">
            <Tabs
              label="What’s new"
              tabs={tabs}
              listClassName="no-scrollbar flex gap-1 overflow-x-auto"
              tabClassName={FOLDER_TAB}
              panelsClassName="rounded-b-xl rounded-tr-xl border border-line bg-white"
              stackPanels
            />
          </div>
        )}
      </div>
      {notice ? (
        <div className="mt-4 border-t border-gold-300/60 bg-gold-100/60 px-4 py-4 sm:px-6">
          <p className="whitespace-pre-line wrap-break-word text-sm leading-relaxed text-ink">
            <span className="font-bold uppercase tracking-eyebrow text-gold-600">Notice:</span> {notice}
          </p>
        </div>
      ) : (
        <div className="h-4 sm:h-6" />
      )}
    </PopupDialog>
  );
}
