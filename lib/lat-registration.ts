// Validation and submission of the LAT registration form (server side; constants live in lib/lat.ts).
import { z } from "zod";
import type { FormState } from "@/components/site/forms/FormShell";
import { isLatFormOpen, LAT_ATTEMPT_LABELS } from "@/lib/lat";
import { email, processSubmission, text, type SubmissionDeps } from "@/lib/validation/forms";

const MAX = 191; // the columns are VARCHAR(191)

const MOBILE_HINT = "Enter a mobile number like 0300 1234567.";

/** "+923001234567" for any usual way of typing a Pakistani mobile; other countries need their code. Null if neither. */
function normalizeMobile(raw: string): string | null {
  const s = raw.replace(/[\s().-]/g, "");
  const pk = /^(?:\+92|0092|92)?0?(3\d{9})$/.exec(s);
  if (pk) return `+92${pk[1]}`;
  const abroad = /^(?:\+|00)([1-9]\d{7,14})$/.exec(s);
  return abroad && !abroad[1].startsWith("92") ? `+${abroad[1]}` : null;
}

/** Ad tracking must never stop someone registering: too long is cut, empty is null. */
const utm = z
  .string()
  .nullish()
  .transform((v) => v?.trim().slice(0, MAX) || null);

export const latInput = z
  .object({
    fullName: text("Full name", MAX),
    mobile: text("Mobile number", 50).transform((v, ctx) => {
      const mobile = normalizeMobile(v);
      if (mobile) return mobile;
      ctx.addIssue({ code: "custom", message: MOBILE_HINT });
      return z.NEVER;
    }),
    email: email("Email", MAX).transform((v) => v.toLowerCase()),
    city: text("City", MAX),
    attempt: z
      .enum([LAT_ATTEMPT_LABELS.NEW, LAT_ATTEMPT_LABELS.RETAKING], "Choose whether you are new to LAT or retaking it.")
      .transform((v) => (v === LAT_ATTEMPT_LABELS.NEW ? ("NEW" as const) : ("RETAKING" as const))),
    utm_source: utm,
    utm_medium: utm,
    utm_campaign: utm,
    utm_content: utm,
  })
  .transform(({ utm_source, utm_medium, utm_campaign, utm_content, ...d }) => ({
    ...d,
    utmSource: utm_source,
    utmMedium: utm_medium,
    utmCampaign: utm_campaign,
    utmContent: utm_content,
  }));
export type LatInput = z.infer<typeof latInput>;

// Whatever goes wrong here, the official application must not wait for it.
export const LAT_CLOSED = "LAT registration closed on Monday 28 December 2026. Your details were not saved.";
export const LAT_STORE_FAILED =
  "Sorry, we couldn't save your details. Please try again, or apply now on the official portal: etc.hec.gov.pk.";
export const LAT_RATE_LIMITED =
  "Too many forms were sent from this connection in the last hour. You don't need to wait: apply now on the official portal, etc.hec.gov.pk.";

type LatDeps = Pick<SubmissionDeps<LatInput>, "ip" | "limiter" | "store" | "salt"> & { now?: Date };

export async function submitLat(fd: FormData, { now, ...deps }: LatDeps): Promise<FormState> {
  if (!isLatFormOpen(now)) return { status: "error", formError: LAT_CLOSED };
  return processSubmission(fd, latInput, {
    ...deps,
    // No email per entry: ads can bring thousands. Staff use the admin list and its export.
    notify: async () => undefined,
    messages: { rateLimited: LAT_RATE_LIMITED, storeFailed: LAT_STORE_FAILED },
  });
}
