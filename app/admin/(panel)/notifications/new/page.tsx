import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { ResourceForm } from "@/components/admin/resources/ResourceForm";
import { formDataToObject } from "@/lib/admin/form-data";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { todayInKarachi, toIsoDate } from "@/lib/format";
import { saveResource } from "../../resources/actions";

export const metadata: Metadata = { title: "New notification" };

export default async function NewNotificationPage() {
  await requireUser("content:write");
  const tests = await prisma.test.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true } });

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveResource({ ...formDataToObject(fd), type: "NOTIFICATION" });
  }

  return (
    <>
      <PageHeader title="New notification" back={{ href: "/admin/notifications", label: "Notifications" }} />
      <ResourceForm
        notification
        action={save}
        tests={tests}
        resource={{ title: "", type: "NOTIFICATION", testId: null, date: toIsoDate(todayInKarachi()), media: null, published: false, isNew: false, isSample: false }}
      />
    </>
  );
}
