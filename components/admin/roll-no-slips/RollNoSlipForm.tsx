"use client";

import { AdminForm, Panel, type FormAction } from "@/components/admin/AdminForm";
import { DateField, Select, TextField } from "@/components/admin/fields/TextField";
import { Toggle } from "@/components/admin/fields/Toggle";

export type RollNoSlipFormValues = {
  id?: number;
  title: string;
  testId: number | null;
  testDate: string;
  linkUrl: string | null;
  published: boolean;
  isNew: boolean;
  updatedAt?: string;
};

export function RollNoSlipForm({ action, slip: r, tests }: { action: FormAction; slip: RollNoSlipFormValues; tests: { id: number; code: string }[] }) {
  return (
    <AdminForm
      action={action}
      cancelHref="/admin/roll-no-slips"
      version={r.updatedAt}
      viewHref={r.id && r.published ? "/roll-no-slip" : null}
      aside={
        <Panel title="Publishing">
          <Toggle name="published" label="Published" description="Listed on the Roll No Slip page, newest test first." defaultChecked={r.published} />
          <Toggle name="isNew" label="Mark as new" description="Shows a flashing “New” badge in front of it on the site." defaultChecked={r.isNew} />
        </Panel>
      }
    >
      <Panel title="Roll number slip">
        <TextField name="title" label="Test" required defaultValue={r.title} hint="For example: Law Graduate Assessment Test (LAW-GAT), or HAT & USAT." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            name="testId"
            label="Related test"
            placeholder="None"
            defaultValue={r.testId ? String(r.testId) : ""}
            options={tests.map((t) => ({ value: String(t.id), label: t.code }))}
          />
          <DateField name="testDate" label="Test date" required defaultValue={r.testDate} hint="Shown as “Scheduled on Sunday, 20 December 2026”." />
        </div>
        <TextField
          name="linkUrl"
          label="Link"
          defaultValue={r.linkUrl ?? ""}
          hint="Optional. Where candidates download the slip. Leave empty to use the roll number slip portal from Settings."
        />
      </Panel>
    </AdminForm>
  );
}
