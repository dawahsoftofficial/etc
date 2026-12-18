import type { Metadata } from "next";
import { AnswerKeyForm } from "@/components/admin/answer-keys/AnswerKeyForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { formDataToObject } from "@/lib/admin/form-data";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { todayInKarachi, toIsoDate } from "@/lib/format";
import { saveAnswerKey } from "../actions";

export const metadata: Metadata = { title: "New answer keys" };

export default async function NewAnswerKeyPage() {
  await requireUser("content:write");
  const tests = await prisma.test.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true } });

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveAnswerKey(formDataToObject(fd));
  }

  return (
    <>
      <PageHeader title="New answer keys" back={{ href: "/admin/answer-keys", label: "Answer keys" }} />
      <AnswerKeyForm
        action={save}
        tests={tests}
        answerKey={{
          slug: "",
          title: "",
          testId: null,
          testDate: toIsoDate(todayInKarachi()),
          intro: "Select your test category and booklet colour to view the answer key.",
          published: false,
          isNew: false,
          files: [],
        }}
      />
    </>
  );
}
