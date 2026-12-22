import { Icon } from "@/components/ui/icon";
import { formatDate } from "@/lib/format";
import { RESOURCE_TYPE } from "@/lib/labels";
import type { ResourceCard as ResourceCardData } from "@/lib/content/types";
import { NewBadge, SampleChip } from "./StatusChip";

/** Shared look for one-per-line lists (Open Applications, Resources, Advertisements): a bordered list with dividers. */
export const ROW_LIST = "divide-y divide-line overflow-hidden rounded-xl border border-line bg-white";
export const ROW = "grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6";
export const ROW_BUTTON = "inline-flex items-center gap-2 rounded-md border border-line px-4 py-2.5 text-sm font-semibold text-green-800 hover:bg-mint-50";
export const ROW_BUTTON_PRIMARY = "inline-flex items-center gap-2 rounded-md bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800";

/** One downloadable document as a full-width row, laid out like the Open Applications list. */
export function ResourceRow({ resource: r }: { resource: ResourceCardData }) {
  return (
    <li className={ROW}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-green-800">{RESOURCE_TYPE[r.type].label}</span>
          {r.testCode && <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-600">{r.testCode}</span>}
          {r.isSample && <SampleChip />}
        </div>
        <h3 className="mt-2 font-serif text-xl font-semibold text-ink">
          {r.isNew && <NewBadge />}
          {r.title}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {r.fileKind} · {r.sizeLabel} · Updated <time dateTime={r.date}>{formatDate(r.date)}</time>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:justify-end">
        <a href={r.fileUrl} target="_blank" rel="noopener" className={ROW_BUTTON}>
          View <Icon name="external" className="size-4" />
          <span className="sr-only">
            {" "}
            {r.title} ({r.fileKind}, opens in a new tab)
          </span>
        </a>
        <a href={r.fileUrl} download className={ROW_BUTTON_PRIMARY}>
          Download <Icon name="download" className="size-4" />
          <span className="sr-only">
            {" "}
            {r.title} ({r.fileKind}, {r.sizeLabel})
          </span>
        </a>
      </div>
    </li>
  );
}
