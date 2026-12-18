"use client";

import { useId, useRef, useState } from "react";
import { AdminForm, Panel, type FormAction } from "@/components/admin/AdminForm";
import { Repeater } from "@/components/admin/fields/Repeater";
import { SlugField } from "@/components/admin/fields/SlugField";
import { DateField, Select, TextArea, TextField } from "@/components/admin/fields/TextField";
import { Toggle } from "@/components/admin/fields/Toggle";
import { MediaPicker } from "@/components/admin/media/MediaPicker";
import { Icon } from "@/components/ui/icon";
import type { MediaItem } from "@/lib/admin/media";
import { uploadFile } from "@/lib/admin/upload-client";
import { guessFromFileName } from "@/lib/answer-keys";
import { checkUpload, declaredMime, DOCUMENT_MIMES } from "@/lib/upload-rules";

type FileRow = { paper: string; label: string; media: MediaItem | null };

export type AnswerKeyFormValues = {
  id?: number;
  slug: string;
  title: string;
  testId: number | null;
  testDate: string;
  intro: string;
  published: boolean;
  isNew: boolean;
  files: FileRow[];
  updatedAt?: string;
};

/** Upload several answer key files at once; each becomes a row with its paper and colour guessed from the file name. */
function BulkUpload({ append, room }: { append: (rows: FileRow[]) => void; room: number }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function run(list: FileList | null) {
    if (!list?.length) return;
    const files = [...list].slice(0, room);
    setBusy(true);
    setErrors([]);
    const failed: string[] = [];
    for (const [i, f] of files.entries()) {
      setStatus(`Uploading ${i + 1} of ${files.length}: ${f.name}`);
      const mime = declaredMime(f);
      const check = checkUpload({ mime, size: f.size, filename: f.name });
      if (!check.ok || mime.startsWith("image/")) {
        failed.push(`${f.name}: ${check.ok ? "choose a PDF, Word or Excel file." : check.error}`);
        continue;
      }
      const r = await uploadFile(f, "", () => {});
      if (!r.ok) {
        failed.push(`${f.name}: ${r.formError ?? "upload failed."}`);
        continue;
      }
      append([{ ...guessFromFileName(f.name), media: r.data }]);
    }
    if (list.length > files.length) failed.push(`Only ${room} more files fit in this answer key set.`);
    setStatus(`${files.length - failed.length} of ${files.length} files added. Check each paper name and colour below.`);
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
        Upload many files…
      </label>
      <input
        ref={input}
        id={id}
        type="file"
        multiple
        accept={[...DOCUMENT_MIMES, ".pdf,.doc,.docx,.xls,.xlsx"].join(",")}
        className="sr-only"
        disabled={busy}
        onChange={(e) => void run(e.target.files)}
      />
      <p className="mt-1 text-xs text-muted">Select all the PDF, Word or Excel files for this test at once. Up to 15 MB each.</p>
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

export function AnswerKeyForm({ action, answerKey, tests }: { action: FormAction; answerKey: AnswerKeyFormValues; tests: { id: number; code: string }[] }) {
  return (
    <AdminForm
      action={action}
      cancelHref="/admin/answer-keys"
      version={answerKey.updatedAt}
      viewHref={answerKey.id && answerKey.published ? `/answer-keys#${answerKey.slug}` : null}
      aside={
        <Panel title="Publishing">
          <Toggle name="published" label="Published" description="Shown on the Answer Keys page." defaultChecked={answerKey.published} />
          <Toggle name="isNew" label="Mark as new" description="Shows a flashing “New” badge in front of it on the site." defaultChecked={answerKey.isNew} />
        </Panel>
      }
    >
      <Panel title="Test">
        <TextField name="title" label="Title" required maxLength={191} defaultValue={answerKey.title} placeholder="e.g. Answer keys for HAT-PhD (five categories) held on 13 December 2026" />
        <SlugField name="slug" label="Link name" sourceName="title" prefix="/answer-keys#" defaultValue={answerKey.slug} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            name="testId"
            label="Related test"
            placeholder="Other — not a listed test"
            defaultValue={answerKey.testId ? String(answerKey.testId) : ""}
            options={tests.map((t) => ({ value: String(t.id), label: t.code }))}
          />
          <DateField name="testDate" label="Test date" required defaultValue={answerKey.testDate} hint="For tests over several days, use the first day." />
        </div>
        <TextArea
          name="intro"
          label="Introduction"
          rows={3}
          maxLength={1000}
          defaultValue={answerKey.intro}
          hint="Optional. For example: Select your test category and booklet colour to view the answer key."
        />
      </Panel>
      <Panel title="Answer key files" description="One file per paper and booklet colour. Files with the same paper name are shown together on the site.">
        <Repeater
          name="files"
          legend="Files"
          itemLabel="file"
          initial={answerKey.files}
          blank={{ paper: "", label: "", media: null }}
          max={300}
          tools={(append, room) => <BulkUpload append={append} room={room} />}
          render={(f, prefix) => (
            <div className="grid gap-3 lg:grid-cols-[1fr_10rem]">
              <TextField name={`${prefix}.paper`} label="Paper" defaultValue={f.paper} maxLength={191} placeholder="e.g. Category II, or a post name" hint="Leave empty if the test has one paper." />
              <TextField name={`${prefix}.label`} label="Booklet colour" required defaultValue={f.label} maxLength={191} placeholder="e.g. Blue" />
              <div className="lg:col-span-2">
                <MediaPicker name={`${prefix}.mediaId`} label="File" accept="document" required value={f.media} />
              </div>
            </div>
          )}
        />
      </Panel>
    </AdminForm>
  );
}
