import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { AdvertisementForm } from "@/components/admin/advertisements/AdvertisementForm";
import { formDataToObject } from "@/lib/admin/form-data";
import { toMediaItem } from "@/lib/admin/media";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { toIsoDate } from "@/lib/format";
import { saveAdvertisement } from "../actions";

export const metadata: Metadata = { title: "Edit advertisement" };

export default async function EditAdvertisementPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("content:write");
  const id = Number((await params).id);
  const [a, tests] = await Promise.all([
    Number.isInteger(id) ? prisma.advertisement.findUnique({ where: { id }, include: { media: true } }) : null,
    prisma.test.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true } }),
  ]);
  if (!a) notFound();

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveAdvertisement({ ...formDataToObject(fd), id });
  }

  return (
    <>
      <PageHeader title={a.title} back={{ href: "/admin/advertisements", label: "Advertisements" }} />
      <AdvertisementForm
        action={save}
        tests={tests}
        advert={{
          id: a.id,
          title: a.title,
          testId: a.testId,
          opensOn: toIsoDate(a.opensOn),
          closesOn: a.closesOn ? toIsoDate(a.closesOn) : null,
          linkUrl: a.linkUrl,
          media: toMediaItem(a.media),
          published: a.published,
          isNew: a.isNew,
          updatedAt: a.updatedAt.toISOString(),
        }}
      />
    </>
  );
}
