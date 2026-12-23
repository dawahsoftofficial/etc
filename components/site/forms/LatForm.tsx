"use client";

import { Icon } from "@/components/ui/icon";
import { LAT_ATTEMPT_LABELS, LAT_DEADLINE, LAT_HELPLINES, LAT_PORTAL_URL } from "@/lib/lat";
import { FormShell, type FormAction } from "./FormShell";

function NextStep() {
  return (
    <>
      <p className="mt-2 text-ink/80">
        <strong className="text-ink">You have not applied yet.</strong> Finish your application on the official ETC portal. It counts only once it
        is <strong className="text-ink">SUBMITTED</strong> there, not just saved.
      </p>
      <a
        href={LAT_PORTAL_URL}
        target="_blank"
        rel="noopener"
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-green-700 px-6 py-4 text-center font-semibold text-white hover:bg-green-800"
      >
        Go to step 2: etc.hec.gov.pk <Icon name="external" className="h-4 w-4 shrink-0" />
        <span className="sr-only"> (opens in new tab)</span>
      </a>
      <div className="mt-6 border-t border-green-700/20 pt-5 text-sm text-ink/80">
        <p className="font-semibold text-ink">Portal not opening?</p>
        <p className="mt-1">
          We still have your details, so you don’t need to fill in this form again. Try etc.hec.gov.pk again a little later, before 24:00 on {LAT_DEADLINE}, or
          call the helpline:{" "}
          {LAT_HELPLINES.map((h, i) => (
            <span key={h.href}>
              {i > 0 && " or "}
              <a href={h.href} className="whitespace-nowrap font-semibold text-green-700 underline">
                {h.label}
              </a>
            </span>
          ))}
          .
        </p>
      </div>
    </>
  );
}

export function LatForm({ action, source }: { action: FormAction; source: Record<string, string> }) {
  return (
    <FormShell
      action={action}
      className="relative rounded-2xl border border-line bg-white p-5 shadow-card sm:p-8"
      submitLabel="Save and continue to step 2"
      successTitle="Your details are received"
      successBody={<NextStep />}
      hidden={source}
      fields={[
        { name: "fullName", label: "Full name", required: true, autoComplete: "name", wide: true },
        { name: "mobile", label: "Mobile number", type: "tel", required: true, autoComplete: "tel", placeholder: "0300 1234567" },
        { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
        { name: "city", label: "City", required: true, autoComplete: "address-level2" },
        {
          name: "attempt",
          label: "New or retaking?",
          type: "select",
          required: true,
          options: Object.values(LAT_ATTEMPT_LABELS),
          placeholder: "Choose one",
        },
      ]}
    />
  );
}
