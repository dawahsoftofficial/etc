import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { RollNoSlipForm } from "@/components/admin/roll-no-slips/RollNoSlipForm";
import { formDataToObject } from "@/lib/admin/form-data";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { toIsoDate } from "@/lib/format";
import { saveRollNoSlip } from "../actions";

export const metadata: Metadata = { title: "Edit roll number slip" };

export default async function EditRollNoSlipPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("content:write");
  const id = Number((await params).id);
  const [r, tests] = await Promise.all([
    Number.isInteger(id) ? prisma.rollNoSlip.findUnique({ where: { id } }) : null,
    prisma.test.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true } }),
  ]);
  if (!r) notFound();

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveRollNoSlip({ ...formDataToObject(fd), id });
  }

  return (
    <>
      <PageHeader title={r.title} back={{ href: "/admin/roll-no-slips", label: "Roll No Slips" }} />
      <RollNoSlipForm
        action={save}
        tests={tests}
        slip={{ id: r.id, title: r.title, testId: r.testId, testDate: toIsoDate(r.testDate), linkUrl: r.linkUrl, published: r.published, isNew: r.isNew, updatedAt: r.updatedAt.toISOString() }}
      />
    </>
  );
}
