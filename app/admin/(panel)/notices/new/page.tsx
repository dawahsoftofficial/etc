import type { Metadata } from "next";
import { NoticeForm } from "@/components/admin/notices/NoticeForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { formDataToObject } from "@/lib/admin/form-data";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import type { SP } from "@/lib/filters";
import { NOTICE_TYPE, STATUS } from "@/lib/labels";
import { todayInKarachi, toIsoDate } from "@/lib/format";
import { saveNotice } from "../actions";

export const metadata: Metadata = { title: "New notice" };

export default async function NewNoticePage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireUser("content:write");
  // ?type=ADMISSION&status=UPCOMING from "New incoming project" in Admissions / Projects
  const sp = await searchParams;
  const presetType = typeof sp.type === "string" && sp.type in NOTICE_TYPE ? sp.type : "";
  const presetStatus = typeof sp.status === "string" && sp.status in STATUS ? sp.status : "OPEN";
  const tests = await prisma.test.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true } });

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveNotice(formDataToObject(fd));
  }

  return (
    <>
      <PageHeader title="New notice" back={{ href: "/admin/notices", label: "Notices" }} />
      <NoticeForm
        action={save}
        tests={tests}
        notice={{
          slug: "",
          title: "",
          type: presetType,
          testId: null,
          status: presetStatus,
          publishedAt: toIsoDate(todayInKarachi()),
          deadline: null,
          summary: "",
          bodyHtml: "",
          published: false,
          isNew: false,
          isSample: false,
          seoTitle: null,
          seoDescription: null,
          attachments: [],
        }}
      />
    </>
  );
}
