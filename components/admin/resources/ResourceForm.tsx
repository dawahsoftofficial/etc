"use client";

import { AdminForm, Panel, type FormAction } from "@/components/admin/AdminForm";
import { DateField, Select, TextField } from "@/components/admin/fields/TextField";
import { Toggle } from "@/components/admin/fields/Toggle";
import { MediaPicker } from "@/components/admin/media/MediaPicker";
import type { MediaItem } from "@/lib/admin/media";
import { RESOURCE_TYPE } from "@/lib/labels";

export type ResourceFormValues = {
  id?: number;
  title: string;
  type: string;
  testId: number | null;
  date: string;
  media: MediaItem | null;
  published: boolean;
  isNew: boolean;
  isSample: boolean;
  updatedAt?: string;
};

/** With `notification`, the type is fixed to Notification and images are allowed as well as documents. */
export function ResourceForm({
  action,
  resource: r,
  tests,
  notification = false,
}: {
  action: FormAction;
  resource: ResourceFormValues;
  tests: { id: number; code: string }[];
  notification?: boolean;
}) {
  return (
    <AdminForm
      action={action}
      cancelHref={notification ? "/admin/notifications" : "/admin/resources"}
      version={r.updatedAt}
      viewHref={r.id && r.published ? (notification ? "/resources?type=notification" : "/resources") : null}
      aside={
        <Panel title="Publishing">
          <Toggle name="published" label="Published" description="Listed in the resource library and on its test page." defaultChecked={r.published} />
          <Toggle name="isNew" label="Mark as new" description="Shows a flashing “New” badge in front of it on the site." defaultChecked={r.isNew} />
          <Toggle name="isSample" label="Sample content" description="Shows a “Sample” label until ETC replaces it." defaultChecked={r.isSample} />
        </Panel>
      }
    >
      <Panel title={notification ? "Notification" : "Resource"}>
        <TextField name="title" label="Title" required defaultValue={r.title} />
        <div className={`grid gap-4 ${notification ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
          {notification ? (
            <input type="hidden" name="type" value="NOTIFICATION" />
          ) : (
            <Select
              name="type"
              label="Resource type"
              required
              placeholder="Choose a type"
              defaultValue={r.type}
              options={Object.entries(RESOURCE_TYPE)
                .filter(([value]) => value !== "NOTIFICATION")
                .map(([value, t]) => ({ value, label: t.label }))}
            />
          )}
          <Select
            name="testId"
            label="Related test"
            placeholder="General — no specific test"
            defaultValue={r.testId ? String(r.testId) : ""}
            options={tests.map((t) => ({ value: String(t.id), label: t.code }))}
          />
          <DateField name="date" label="Document date" required defaultValue={r.date} hint="Shown as “Updated …”." />
        </div>
        {notification ? (
          <MediaPicker name="mediaId" label="File" accept="any" required value={r.media} hint="The notification as a PDF, Word file or image." />
        ) : (
          <MediaPicker name="mediaId" label="File" accept="document" required value={r.media} hint="PDF, Word or Excel." />
        )}
      </Panel>
    </AdminForm>
  );
}
