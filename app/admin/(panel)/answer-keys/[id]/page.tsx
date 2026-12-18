import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnswerKeyForm } from "@/components/admin/answer-keys/AnswerKeyForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { formDataToObject } from "@/lib/admin/form-data";
import { toMediaItem } from "@/lib/admin/media";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { toIsoDate } from "@/lib/format";
import { saveAnswerKey } from "../actions";

export const metadata: Metadata = { title: "Edit answer keys" };

export default async function EditAnswerKeyPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("content:write");
  const id = Number((await params).id);
  const [k, tests] = await Promise.all([
    Number.isInteger(id) ? prisma.answerKey.findUnique({ where: { id }, include: { files: { orderBy: { order: "asc" }, include: { media: true } } } }) : null,
    prisma.test.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true } }),
  ]);
  if (!k) notFound();

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveAnswerKey({ ...formDataToObject(fd), id });
  }

  return (
    <>
      <PageHeader title={k.title} description={`Answer keys · ${k.files.length} files`} back={{ href: "/admin/answer-keys", label: "Answer keys" }} />
      <AnswerKeyForm
        action={save}
        tests={tests}
        answerKey={{
          id: k.id,
          slug: k.slug,
          title: k.title,
          testId: k.testId,
          testDate: toIsoDate(k.testDate),
          intro: k.intro,
          published: k.published,
          isNew: k.isNew,
          files: k.files.map((f) => ({ paper: f.paper, label: f.label, media: toMediaItem(f.media) })),
          updatedAt: k.updatedAt.toISOString(),
        }}
      />
    </>
  );
}
