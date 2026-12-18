import type { Media } from "@prisma/client";
import { DOCUMENT_MIMES } from "@/lib/upload-rules";

/** Media as the admin UI sees it (plain JSON). */
export type MediaItem = {
  id: number;
  key: string;
  name: string;
  url: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  alt: string;
  createdAt: string;
};

export const mediaName = (key: string) => {
  const file = key.split("/").pop() ?? key;
  return file.replace(/^[0-9a-f]{8}-/, "");
};

export const toMediaItem = (m: Media): MediaItem => ({
  id: m.id,
  key: m.key,
  name: mediaName(m.key),
  url: m.url,
  mime: m.mime,
  size: m.size,
  width: m.width,
  height: m.height,
  alt: m.alt,
  createdAt: m.createdAt.toISOString(),
});

export const isImage = (mime: string) => mime.startsWith("image/");

/** What a media field or library filter accepts: images, PDFs only, documents (PDF/Word/Excel) or anything. */
export type MediaKind = "image" | "pdf" | "document" | "any";

export const MEDIA_KIND_NOUN: Record<MediaKind, { a: string; noun: string }> = {
  image: { a: "an image", noun: "image" },
  pdf: { a: "a PDF", noun: "PDF" },
  document: { a: "a document", noun: "document" },
  any: { a: "a file", noun: "file" },
};

/** Prisma filter for a media kind (documents are every allowed type that isn't an image). */
export function mediaKindWhere(kind: MediaKind | undefined): { mime?: string | { startsWith: string } | { in: string[] } } {
  if (kind === "image") return { mime: { startsWith: "image/" } };
  if (kind === "pdf") return { mime: "application/pdf" };
  if (kind === "document") return { mime: { in: [...DOCUMENT_MIMES] } };
  return {};
}

export const isMediaKind = (v: unknown): v is MediaKind => v === "image" || v === "pdf" || v === "document" || v === "any";
