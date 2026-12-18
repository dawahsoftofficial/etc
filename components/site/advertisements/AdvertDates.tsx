import type { Advert } from "@/lib/content/advertisements";
import { formatDate } from "@/lib/format";

/** The portal dates as HEC lists them, with no open/closed judgement: "Portal open 5 Oct 2026 to 20 Oct 2026". */
export function AdvertDates({ advert: a }: { advert: Pick<Advert, "opensOn" | "closesOn"> }) {
  return a.closesOn ? (
    <>
      Portal open <time dateTime={a.opensOn}>{formatDate(a.opensOn)}</time> to <time dateTime={a.closesOn}>{formatDate(a.closesOn)}</time>
    </>
  ) : (
    <>
      Advertised <time dateTime={a.opensOn}>{formatDate(a.opensOn)}</time>
    </>
  );
}
