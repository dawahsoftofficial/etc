import type { Metadata } from "next";
import { GalleryAlbumForm } from "@/components/admin/gallery/GalleryAlbumForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { formDataToObject } from "@/lib/admin/form-data";
import { requireUser } from "@/lib/auth/session";
import { todayInKarachi, toIsoDate } from "@/lib/format";
import { saveGalleryAlbum } from "../actions";

export const metadata: Metadata = { title: "New album" };

export default async function NewGalleryAlbumPage() {
  await requireUser("content:write");

  async function save(_prev: unknown, fd: FormData) {
    "use server";
    return saveGalleryAlbum(formDataToObject(fd));
  }

  return (
    <>
      <PageHeader title="New album" back={{ href: "/admin/gallery", label: "Gallery" }} />
      <GalleryAlbumForm
        action={save}
        album={{ slug: "", title: "", eventDate: toIsoDate(todayInKarachi()), description: "", published: false, isNew: false, photos: [] }}
      />
    </>
  );
}
