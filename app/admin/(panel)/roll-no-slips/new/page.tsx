import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { RollNoSlipForm } from "@/components/admin/roll-no-slips/RollNoSlipForm";
import { formDataToObject } from "@/lib/admin/form-data";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { todayInKarachi, toIsoDate } from "@/lib/format";
import { saveRollNoSlip } from "../actions";

export const metadata: Metadata = { title: "New roll number slip" };

export default async function NewRollNoSlipPage() {
  await requireUser("content:write");
  const tests = await prisma.test.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true } });

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveRollNoSlip(formDataToObject(fd));
  }

  return (
    <>
      <PageHeader title="New roll number slip" back={{ href: "/admin/roll-no-slips", label: "Roll No Slips" }} />
      <RollNoSlipForm action={save} tests={tests} slip={{ title: "", testId: null, testDate: toIsoDate(todayInKarachi()), linkUrl: null, published: false, isNew: false }} />
    </>
  );
}
