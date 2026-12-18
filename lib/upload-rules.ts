// Upload allow-list and key rules (spec §6). Pure: shared by the browser dropzone and the server.
import { slugify } from "./slug";

const MB = 1024 * 1024;

export const WORD_DOC = "application/msword";
export const WORD_DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const EXCEL_XLS = "application/vnd.ms-excel";
export const EXCEL_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export const UPLOAD_RULES = {
  "application/pdf": { ext: "pdf", exts: ["pdf"], max: 15 * MB, kind: "PDF" },
  [WORD_DOC]: { ext: "doc", exts: ["doc"], max: 15 * MB, kind: "Word" },
  [WORD_DOCX]: { ext: "docx", exts: ["docx"], max: 15 * MB, kind: "Word" },
  [EXCEL_XLS]: { ext: "xls", exts: ["xls"], max: 15 * MB, kind: "Excel" },
  [EXCEL_XLSX]: { ext: "xlsx", exts: ["xlsx"], max: 15 * MB, kind: "Excel" },
  "image/jpeg": { ext: "jpg", exts: ["jpg", "jpeg"], max: 5 * MB, kind: "JPG" },
  "image/png": { ext: "png", exts: ["png"], max: 5 * MB, kind: "PNG" },
  "image/webp": { ext: "webp", exts: ["webp"], max: 5 * MB, kind: "WebP" },
} as const;

export type UploadMime = keyof typeof UPLOAD_RULES;

/** Documents (everything that isn't an image): PDF, Word and Excel. */
export const DOCUMENT_MIMES = ["application/pdf", WORD_DOC, WORD_DOCX, EXCEL_XLS, EXCEL_XLSX] as const;
export const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"] as const;

export const ALLOWED_TYPES_TEXT = "PDF, Word, Excel, JPG, PNG or WebP";
const ONLY = `Only ${ALLOWED_TYPES_TEXT} files can be uploaded.`;

const KEY_RE = /^ETC\/uploads\/\d{4}\/\d{2}\/[a-z0-9-]+\.(pdf|docx?|xlsx?|jpg|png|webp)$/;

export function isUploadMime(mime: string): mime is UploadMime {
  return mime in UPLOAD_RULES;
}

/** Short type name for people: "PDF", "Word", "Excel", "JPG"… ("File" for anything else). */
export function fileKind(mime: string): string {
  return isUploadMime(mime) ? UPLOAD_RULES[mime].kind : "File";
}

/**
 * The MIME type to check for a picked file. Browsers sometimes report Office files as "" or
 * application/octet-stream, so those fall back to the extension (the server still checks the content).
 */
export function declaredMime(file: { type: string; name: string }): string {
  if (file.type && file.type !== "application/octet-stream") return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const match = (Object.keys(UPLOAD_RULES) as UploadMime[]).find((m) => (UPLOAD_RULES[m].exts as readonly string[]).includes(ext));
  return match ?? file.type;
}

export function checkUpload({ mime, size, filename }: { mime: string; size: number; filename: string }): { ok: true } | { ok: false; error: string } {
  if (!isUploadMime(mime)) return { ok: false, error: ONLY };
  const rule = UPLOAD_RULES[mime];
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  if (!(rule.exts as readonly string[]).includes(ext)) return { ok: false, error: `The file name doesn’t match its type. ${ONLY}` };
  if (!(size > 0)) return { ok: false, error: "This file is empty." };
  if (size > rule.max) {
    const error = mime === "application/pdf" ? "PDFs must be 15 MB or smaller." : mime.startsWith("image/") ? "Images must be 5 MB or smaller." : `${rule.kind} files must be 15 MB or smaller.`;
    return { ok: false, error };
  }
  return { ok: true };
}

/** ETC/uploads/<yyyy>/<mm>/<id>-<slug>.<ext>; the extension always comes from the checked MIME type. */
export function buildUploadKey(filename: string, mime: string, now: Date, id: string): string {
  if (!isUploadMime(mime)) throw new Error("Unsupported upload type");
  const base = filename.replace(/\.[^.]*$/, "");
  const slug = slugify(base).slice(0, 60).replace(/-+$/, "") || "file";
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `ETC/uploads/${yyyy}/${mm}/${id}-${slug}.${UPLOAD_RULES[mime].ext}`;
}

export function assertEtcUploadKey(key: string): void {
  if (!KEY_RE.test(key) || key.includes("..")) throw new Error("Refusing key outside ETC/uploads/");
}

const startsWith = (b: Uint8Array, sig: number[], at = 0) => sig.every((x, i) => b[at + i] === x);
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));
const utf16 = (s: string) => [...s].flatMap((c) => [c.charCodeAt(0), 0]);

function contains(b: Uint8Array, sig: number[]): boolean {
  outer: for (let i = 0; i + sig.length <= b.length; i++) {
    for (let j = 0; j < sig.length; j++) if (b[i + j] !== sig[j]) continue outer;
    return true;
  }
  return false;
}

const OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const ZIP = [0x50, 0x4b, 0x03, 0x04];

/**
 * The real type from the file's content; null for anything outside the allow-list.
 * Office files are told apart by what they contain: a Word stream or folder versus an Excel workbook.
 */
export function sniffMime(b: Uint8Array): UploadMime | null {
  if (startsWith(b, ascii("%PDF-"))) return "application/pdf";
  if (startsWith(b, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (startsWith(b, ascii("RIFF")) && startsWith(b, ascii("WEBP"), 8)) return "image/webp";
  if (startsWith(b, OLE)) {
    if (contains(b, utf16("WordDocument"))) return WORD_DOC;
    if (contains(b, utf16("Workbook")) || contains(b, utf16("Book"))) return EXCEL_XLS;
    return null;
  }
  if (startsWith(b, ZIP)) {
    if (contains(b, ascii("word/"))) return WORD_DOCX;
    if (contains(b, ascii("xl/"))) return EXCEL_XLSX;
    return null;
  }
  return null;
}
