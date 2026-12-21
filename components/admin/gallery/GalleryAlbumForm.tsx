"use client";

import { useId, useRef, useState } from "react";
import { AdminForm, Panel, type FormAction } from "@/components/admin/AdminForm";
import { Repeater } from "@/components/admin/fields/Repeater";
import { SlugField } from "@/components/admin/fields/SlugField";
import { DateField, TextArea, TextField } from "@/components/admin/fields/TextField";
import { Toggle } from "@/components/admin/fields/Toggle";
import { MediaPicker } from "@/components/admin/media/MediaPicker";
import { Icon } from "@/components/ui/icon";
import type { MediaItem } from "@/lib/admin/media";
import { uploadFile } from "@/lib/admin/upload-client";
import { checkUpload, declaredMime, IMAGE_MIMES } from "@/lib/upload-rules";

type PhotoRow = { caption: string; media: MediaItem | null };

export type GalleryAlbumFormValues = {
  id?: number;
  slug: string;
  title: string;
  eventDate: string;
  description: string;
  published: boolean;
  isNew: boolean;
  photos: PhotoRow[];
  updatedAt?: string;
};

/** Uploads several photos at once; each becomes a row. Alt text is taken from the album title. */
function BulkPhotoUpload({ append, room }: { append: (rows: PhotoRow[]) => void; room: number }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function run(list: FileList | null) {
    if (!list?.length) return;
    const title = (input.current?.form?.elements.namedItem("title") as HTMLInputElement | null)?.value.trim() ?? "";
    const files = [...list].slice(0, room);
    setBusy(true);
    setErrors([]);
    const failed: string[] = [];
    for (const [i, f] of files.entries()) {
      setStatus(`Uploading ${i + 1} of ${files.length}: ${f.name}`);
      const mime = declaredMime(f);
      const check = checkUpload({ mime, size: f.size, filename: f.name });
      if (!check.ok || !mime.startsWith("image/")) {
        failed.push(`${f.name}: ${check.ok ? "choose a JPG, PNG or WebP image." : check.error}`);
        continue;
      }
      const r = await uploadFile(f, title ? `Photo from ${title}` : "ETC event photo", () => {});
      if (!r.ok) {
        failed.push(`${f.name}: ${r.formError ?? Object.values(r.fieldErrors ?? {})[0] ?? "upload failed."}`);
        continue;
      }
      append([{ caption: "", media: r.data }]);
    }
    if (list.length > files.length) failed.push(`Only ${room} more photos fit in this album.`);
    setStatus(`${files.length - failed.length} of ${files.length} photos added. Use the arrows on each photo to change the order.`);
    setErrors(failed);
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  if (room <= 0) return null;
  return (
    <div className="min-w-0 flex-1">
      <label
        htmlFor={id}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-green-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-green-800 ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <Icon name="upload" className="h-4 w-4" />
        Upload many photos…
      </label>
      <input
        ref={input}
        id={id}
        type="file"
        multiple
        accept={IMAGE_MIMES.join(",")}
        className="sr-only"
        disabled={busy}
        onChange={(e) => void run(e.target.files)}
      />
      <p className="mt-1 text-xs text-muted">Select all the photos for this album at once. JPG, PNG or WebP, up to 5 MB each. Enter the album title first: it becomes each photo’s alt text.</p>
      {status && (
        <p role="status" aria-live="polite" className="mt-2 text-sm text-ink">
          {status}
        </p>
      )}
      {errors.length > 0 && (
        <ul role="alert" className="mt-2 list-disc space-y-0.5 rounded-md bg-red-50 py-2 pl-7 pr-3 text-sm text-red-800">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function GalleryAlbumForm({ action, album }: { action: FormAction; album: GalleryAlbumFormValues }) {
  return (
    <AdminForm
      action={action}
      cancelHref="/admin/gallery"
      version={album.updatedAt}
      viewHref={album.id && album.published ? `/gallery/${album.slug}` : null}
      aside={
        <Panel title="Publishing">
          <Toggle name="published" label="Published" description="Shown on the Gallery page. Needs at least one photo." defaultChecked={album.published} />
          <Toggle name="isNew" label="Mark as new" description="Shows a flashing “New” badge on the album card." defaultChecked={album.isNew} />
        </Panel>
      }
    >
      <Panel title="Album">
        <TextField name="title" label="Title" required maxLength={191} defaultValue={album.title} placeholder="e.g. HEC-ETC and Supreme Court of Pakistan sign MoU" />
        <SlugField name="slug" label="Link name" sourceName="title" prefix="/gallery/" defaultValue={album.slug} required />
        <DateField name="eventDate" label="Event date" required defaultValue={album.eventDate} hint="Albums are listed newest event first." />
        <TextArea name="description" label="Description" rows={4} maxLength={2000} defaultValue={album.description} hint="Optional. A few sentences about the event, shown above the photos." />
      </Panel>
      <Panel title="Photos" description="The first photo is the album cover. Use the arrows to change the order.">
        <Repeater
          name="photos"
          legend="Photos"
          itemLabel="photo"
          initial={album.photos}
          blank={{ caption: "", media: null }}
          max={300}
          tools={(append, room) => <BulkPhotoUpload append={append} room={room} />}
          render={(p, prefix) => (
            <div className="grid gap-3">
              <MediaPicker name={`${prefix}.mediaId`} label="Photo" accept="image" required value={p.media} />
              <TextField name={`${prefix}.caption`} label="Caption" defaultValue={p.caption} maxLength={500} hint="Optional. Shown under the photo in the viewer." />
            </div>
          )}
        />
      </Panel>
    </AdminForm>
  );
}
