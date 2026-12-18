import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { AdvertisementForm } from "@/components/admin/advertisements/AdvertisementForm";
import { formDataToObject } from "@/lib/admin/form-data";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { todayInKarachi, toIsoDate } from "@/lib/format";
import { saveAdvertisement } from "../actions";

export const metadata: Metadata = { title: "New advertisement" };

export default async function NewAdvertisementPage() {
  await requireUser("content:write");
  const tests = await prisma.test.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true } });

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveAdvertisement(formDataToObject(fd));
  }

  return (
    <>
      <PageHeader title="New advertisement" back={{ href: "/admin/advertisements", label: "Advertisements" }} />
      <AdvertisementForm
        action={save}
        tests={tests}
        advert={{ title: "", testId: null, opensOn: toIsoDate(todayInKarachi()), closesOn: null, linkUrl: null, media: null, published: false, isNew: false }}
      />
    </>
  );
}
