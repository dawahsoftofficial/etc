import type { Metadata } from "next";
import { LatForm } from "@/components/site/forms/LatForm";
import { Icon } from "@/components/ui/icon";
import Image from "@/components/ui/image";
import type { SP } from "@/lib/filters";
import { adSource, isLatFormOpen, LAT_DEADLINE, LAT_FORM_PATH, LAT_HELPLINES, LAT_PORTAL_URL } from "@/lib/lat";
import { pageMetadata } from "@/lib/seo";
import { submitLatRegistration } from "./actions";

export const metadata: Metadata = pageMetadata({
  title: "LAT registration",
  description: `Law Admission Test (LAT): registration closes ${LAT_DEADLINE}. Start here, then submit your application on etc.hec.gov.pk.`,
  path: LAT_FORM_PATH,
});

// Outside the (site) layout on purpose: this page is public while the rest of the site is private, so it has no menu,
// news ticker or links into it, and it reads nothing from the database.
export default async function LatRegisterPage({ searchParams }: { searchParams: Promise<SP> }) {
  const open = isLatFormOpen();
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-2xl items-center gap-2.5 px-4 sm:px-6">
          <Image src="/brand/etc-crest.png" alt="" width={428} height={480} priority className="h-11 w-auto shrink-0" />
          <p className="min-w-0 leading-tight">
            <span className="block truncate font-serif text-[17px] font-semibold text-green-700">Education Testing Council</span>
            <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">HEC · Pakistan</span>
          </p>
        </div>
      </header>
      <main id="main" className="min-h-[70vh] bg-mint-50">
        <section className="on-dark bg-green-900 text-white">
          <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
            <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">Law Admission Test (LAT) registration</h1>
            <p className="mt-2 text-white/80">For admission to the four-year LLB programme.</p>
            <p className="mt-5 flex items-center gap-2 font-semibold text-gold-300">
              <Icon name="clock" className="h-5 w-5 shrink-0" />
              {open ? `Closes ${LAT_DEADLINE}, 24:00` : `Closed on ${LAT_DEADLINE}`}
            </p>
          </div>
        </section>
        <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-8">{open ? <OpenForm source={adSource(await searchParams)} /> : <Closed />}</div>
      </main>
      <footer className="on-dark bg-green-900 px-4 py-6 text-center text-sm text-white/80">
        <Helpline className="text-white" />
      </footer>
    </>
  );
}

function OpenForm({ source }: { source: Record<string, string> }) {
  return (
    <>
      <h2 className="font-serif text-2xl font-semibold text-green-700">Step 1 of 2: your details</h2>
      <p className="mt-2 text-ink/80">
        This form is not your application. In step 2 you apply on <strong className="text-ink">etc.hec.gov.pk</strong>, and only an application{" "}
        <strong className="text-ink">SUBMITTED</strong> there counts.
      </p>
      <div className="mt-5">
        <LatForm action={submitLatRegistration} source={source} />
      </div>
      {/* Wording to be approved by ETC. */}
      <p className="mt-4 text-sm text-muted">
        Privacy: the Education Testing Council (ETC) holds these details to help you with your LAT registration and to see which adverts bring candidates here.
      </p>
    </>
  );
}

function Closed() {
  return (
    <>
      <h2 className="font-serif text-2xl font-semibold text-green-700">LAT registration has closed</h2>
      <p className="mt-2 text-ink/80">This form no longer accepts details. If you have already applied, check your application on the official portal.</p>
      <a
        href={LAT_PORTAL_URL}
        className="mt-5 inline-flex items-center gap-2 rounded-md bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800"
      >
        Go to etc.hec.gov.pk <Icon name="external" className="h-4 w-4" />
      </a>
    </>
  );
}

function Helpline({ className }: { className: string }) {
  return (
    <p>
      Helpline:{" "}
      {LAT_HELPLINES.map((h, i) => (
        <span key={h.href}>
          {i > 0 && " · "}
          <a href={h.href} className={`whitespace-nowrap font-semibold underline ${className}`}>
            {h.label}
          </a>
        </span>
      ))}
    </p>
  );
}
