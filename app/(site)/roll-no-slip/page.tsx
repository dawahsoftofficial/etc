import type { Metadata } from "next";
import Link from "next/link";
import { DirectoryHeader } from "@/components/site/DirectoryHeader";
import { Icon } from "@/components/ui/icon";
import { getRollNoSlips, longTestDate } from "@/lib/content/roll-no-slips";
import { getSettings } from "@/lib/content/settings";
import { pageMetadata } from "@/lib/seo";
import { NewBadge } from "@/components/site/StatusChip";

const title = "Roll No Slip";
const description = "Tests whose roll number slips have been generated. Download your slip from the official ETC portal and bring it to the test centre.";
export const metadata: Metadata = pageMetadata({ title, description, path: "/roll-no-slip" });

export default async function RollNoSlipPage() {
  const [slips, settings] = await Promise.all([getRollNoSlips(), getSettings()]);
  // "New" for tests in the last two weeks or still to come, like HEC's badge
  const portal = settings.portalAdmitCardUrl.startsWith("https://") ? settings.portalAdmitCardUrl : null;

  return (
    <>
      <DirectoryHeader title={title} description={description} />
      <section aria-labelledby="roll-no-slip-title" className="mx-auto max-w-site px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <h2 id="roll-no-slip-title" className="font-serif text-2xl font-semibold text-green-700 sm:text-3xl">Roll Number Slips Generated</h2>
        {slips.length ? (
          <ul id="roll-no-slips" aria-label="Roll number slips" className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {slips.map((s) => {
              const href = s.linkUrl ?? portal;
              const external = href?.startsWith("https://");
              return (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-green-800">
                      {s.testCode ?? "Admission tests"}
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-ink">
                      {s.isNew && <NewBadge />}
                      {s.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      Scheduled on <time dateTime={s.testDate}>{longTestDate(s.testDate)}</time> · Roll number slips generated
                    </p>
                  </div>
                  {href &&
                    (external ? (
                      <a href={href} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-md bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800">
                        Get roll number slip <Icon name="external" className="size-4" />
                        <span className="sr-only"> for {s.title} (official ETC portal, opens in a new tab)</span>
                      </a>
                    ) : (
                      <Link href={href} className="inline-flex items-center gap-2 rounded-md bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800">
                        Get roll number slip <Icon name="arrow" className="size-4" />
                        <span className="sr-only"> for {s.title}</span>
                      </Link>
                    ))}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-5 rounded-xl border border-line bg-mint-50 p-5 text-muted">No roll number slips have been generated yet.</p>
        )}
        <Link href="/candidate-services#admit-card" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:underline">
          Roll number slip guidance <Icon name="arrow" className="size-4" />
        </Link>
      </section>
    </>
  );
}
