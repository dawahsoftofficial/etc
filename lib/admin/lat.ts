import type { LatAttempt, Prisma } from "@prisma/client";

export const LAT_ATTEMPT_PARAMS: Record<LatAttempt, string> = { NEW: "new", RETAKING: "retaking" };

export function latAttemptFromParam(p: string | undefined): LatAttempt | undefined {
  return (Object.keys(LAT_ATTEMPT_PARAMS) as LatAttempt[]).find((k) => LAT_ATTEMPT_PARAMS[k] === p);
}

/** Search and filter shared by the admin list and its CSV export. */
export function latWhere(q: string | undefined, attempt: LatAttempt | undefined): Prisma.LatRegistrationWhereInput {
  const contains = { contains: q };
  return {
    ...(attempt ? { attempt } : {}),
    ...(q
      ? { OR: [{ fullName: contains }, { mobile: contains }, { email: contains }, { city: contains }, { utmSource: contains }, { utmCampaign: contains }] }
      : {}),
  };
}
