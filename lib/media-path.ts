// Where media lives (pure, edge-safe). A file's path inside UPLOADS_DIR, its Media.key and its address all match:
//   uploads/2026/12/ab12-form.pdf  →  $UPLOADS_DIR/uploads/2026/12/ab12-form.pdf  →  /media/uploads/2026/12/ab12-form.pdf
import { UPLOAD_RULES, type UploadMime } from "./upload-rules";

export const MEDIA_PREFIX = "/media/";

/** Letters, digits, dot, dash and underscore only, starting with a letter or digit: no "..", dotfiles or separators. */
const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export function isSafeMediaPath(rel: string): boolean {
  return rel.length <= 512 && rel.split("/").every((s) => SEGMENT.test(s) && !s.includes("..") && !s.endsWith("."));
}

/** Content type from the extension; null for anything that can't be uploaded, which is then never served. */
export function mediaTypeOf(rel: string): UploadMime | null {
  const ext = rel.split(".").pop()?.toLowerCase() ?? "";
  return (Object.keys(UPLOAD_RULES) as UploadMime[]).find((m) => (UPLOAD_RULES[m].exts as readonly string[]).includes(ext)) ?? null;
}

export function mediaUrl(rel: string): string {
  return MEDIA_PREFIX + rel;
}
