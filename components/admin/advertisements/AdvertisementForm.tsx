"use client";

import { AdminForm, Panel, type FormAction } from "@/components/admin/AdminForm";
import { DateField, Select, TextField } from "@/components/admin/fields/TextField";
import { Toggle } from "@/components/admin/fields/Toggle";
import { MediaPicker } from "@/components/admin/media/MediaPicker";
import type { MediaItem } from "@/lib/admin/media";

export type AdvertisementFormValues = {
  id?: number;
  title: string;
  testId: number | null;
  opensOn: string;
  closesOn: string | null;
  linkUrl: string | null;
  media: MediaItem | null;
  published: boolean;
  isNew: boolean;
  updatedAt?: string;
};

export function AdvertisementForm({ action, advert: a, tests }: { action: FormAction; advert: AdvertisementFormValues; tests: { id: number; code: string }[] }) {
  return (
    <AdminForm
      action={action}
      cancelHref="/admin/advertisements"
      version={a.updatedAt}
      viewHref={a.id && a.published ? "/advertisements" : null}
      aside={
        <Panel title="Publishing">
          <Toggle
            name="published"
            label="Published"
            description="Listed on the Advertisements page and in the homepage box, with its portal dates."
            defaultChecked={a.published}
          />
          <Toggle name="isNew" label="Mark as new" description="Shows a flashing “New” badge in front of it on the site." defaultChecked={a.isNew} />
        </Panel>
      }
    >
      <Panel title="Advertisement">
        <TextField name="title" label="Title" required defaultValue={a.title} hint="For example: LAT – Law Admission Test, registration open till 28 December 2026." />
        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            name="testId"
            label="Related test"
            placeholder="None — e.g. a recruitment test"
            defaultValue={a.testId ? String(a.testId) : ""}
            options={tests.map((t) => ({ value: String(t.id), label: t.code }))}
          />
          <DateField name="opensOn" label="Advert date" required defaultValue={a.opensOn} hint="Newest first." />
          <DateField name="closesOn" label="Closing date" defaultValue={a.closesOn ?? ""} hint="Last day the portal is open, shown as “Portal open … to …”." />
        </div>
        <MediaPicker name="mediaId" label="Advert" accept="any" required value={a.media} hint="The poster image (JPG, PNG or WebP) or a PDF." />
        <TextField
          name="linkUrl"
          label="Details link"
          defaultValue={a.linkUrl ?? ""}
          hint="Optional. The full notice or the application portal, e.g. /news/… or https://etc.hec.gov.pk."
        />
      </Panel>
    </AdminForm>
  );
}
