import { NextResponse } from "next/server";
import { toCsv } from "@/lib/admin/csv";
import { latAttemptFromParam, latWhere } from "@/lib/admin/lat";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { todayInKarachi, toIsoDate } from "@/lib/format";
import { LAT_ATTEMPT_LABELS } from "@/lib/lat";
import { can } from "@/lib/rbac";

/** CSV of LAT form entries matching the list's current search and filter. IP hashes are never exported. */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "inbox:work")) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  const sp = new URL(req.url).searchParams;
  const rows = await prisma.latRegistration.findMany({
    where: latWhere(sp.get("q")?.trim() || undefined, latAttemptFromParam(sp.get("attempt") ?? undefined)),
    orderBy: { createdAt: "desc" },
  });
  const csv = toCsv(
    // Without the "+", which the CSV's formula guard would turn into a stray apostrophe.
    rows.map((r) => ({ ...r, mobile: r.mobile.replace("+", ""), attempt: LAT_ATTEMPT_LABELS[r.attempt] })),
    [
      { key: "createdAt", header: "Received" },
      { key: "fullName", header: "Full name" },
      { key: "mobile", header: "Mobile" },
      { key: "email", header: "Email" },
      { key: "city", header: "City" },
      { key: "attempt", header: "New or retaking" },
      { key: "utmSource", header: "Ad source" },
      { key: "utmMedium", header: "Ad medium" },
      { key: "utmCampaign", header: "Ad campaign" },
      { key: "utmContent", header: "Ad content" },
    ],
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lat-form-entries-${toIsoDate(todayInKarachi())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
