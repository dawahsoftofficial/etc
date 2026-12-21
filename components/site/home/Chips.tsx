// Coloured chips for the homepage cards. Every chip carries its meaning in text, never in colour alone;
// each pairing is a -800 text on a -50 tint (or a tested ETC token), well above 4.5:1.
import type { NoticeType } from "@prisma/client";
import { advertStatus, daysLeftLabel, deadlineStatus, type AdvertState, type DeadlineState } from "@/lib/deadline-status";
import { NOTICE_TYPE } from "@/lib/labels";

const CHIP = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset";

const TYPE_TONE: Record<NoticeType, string> = {
  RECRUITMENT: "bg-sky-50 text-sky-800 ring-sky-200",
  ADMISSION: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  RESULT: "bg-blue-50 text-blue-800 ring-blue-200",
  SCHEDULE: "bg-teal-50 text-teal-800 ring-teal-200",
  GENERAL: "bg-slate-100 text-slate-700 ring-slate-200",
};

export function TypeChip({ type }: { type: NoticeType }) {
  return <span className={`${CHIP} ${TYPE_TONE[type]}`}>{NOTICE_TYPE[type].label}</span>;
}

/** Test code (LAT, HAT-General…): ETC gold. */
export function TestChip({ code }: { code: string }) {
  return <span className={`${CHIP} bg-gold-100 text-gold-600 ring-gold-300/60`}>{code}</span>;
}

const STATE_TONE: Record<DeadlineState | AdvertState, string> = {
  upcoming: "bg-status-upcoming/10 text-status-upcoming ring-status-upcoming/30",
  open: "bg-status-open/10 text-status-open ring-status-open/30",
  closing: "bg-status-closing/10 text-status-closing ring-status-closing/30",
  closed: "bg-status-closed/10 text-status-closed ring-status-closed/30",
};

function StateChip({ state, children }: { state: DeadlineState | AdvertState; children: React.ReactNode }) {
  return (
    <span data-state={state} className={`${CHIP} ${STATE_TONE[state]}`}>
      <span className={`size-1.5 rounded-full bg-current ${state === "closing" ? "animate-pulse" : ""}`} aria-hidden="true" />
      {children}
    </span>
  );
}

/** Apply-by status: "Open · 7 days left", "Closing soon · 2 days left", "Closed". */
export function DeadlineChip({ deadline, today }: { deadline: string; today: string }) {
  const { state, daysLeft } = deadlineStatus(deadline, today);
  if (state === "closed") return <StateChip state="closed">Closed</StateChip>;
  return (
    <StateChip state={state}>
      {daysLeft === 0 ? "Closes today" : `${state === "closing" ? "Closing soon" : "Open"} · ${daysLeftLabel(daysLeft)}`}
    </StateChip>
  );
}

export function UpcomingChip() {
  return <StateChip state="upcoming">Upcoming</StateChip>;
}

export function ClosedChip() {
  return <StateChip state="closed">Closed</StateChip>;
}

/** Portal window status for an advertisement; nothing when it has no closing date. */
export function AdvertChip({ opensOn, closesOn, today }: { opensOn: string; closesOn: string | null; today: string }) {
  const s = advertStatus(opensOn, closesOn, today);
  if (!s) return null;
  if (s.state === "upcoming") return <StateChip state="upcoming">Opens soon</StateChip>;
  if (s.state === "closed") return <StateChip state="closed">Closed</StateChip>;
  return (
    <StateChip state={s.state}>
      {s.daysLeft === 0 ? "Closes today" : `${s.state === "closing" ? "Closing soon" : "Portal open"} · ${daysLeftLabel(s.daysLeft ?? 0)}`}
    </StateChip>
  );
}
