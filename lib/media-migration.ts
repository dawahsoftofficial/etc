// Old CDN addresses, for scripts/copy-media.ts only. The site itself never uses them.
import { mediaUrl } from "./media-path";

const OLD_BASE = "https://sbsi-cdn.sgp1.digitaloceanspaces.com/ETC/";
// The bucket's direct and CDN hostnames; only ETC/ is ours.
const OLD_URL = /https:\/\/sbsi-cdn\.sgp1\.(?:cdn\.)?digitaloceanspaces\.com\/ETC\/([A-Za-z0-9._\/-]*[A-Za-z0-9])/g;

/** Where a media path can be downloaded from. */
export const sourceUrl = (rel: string) => OLD_BASE + rel;

/** "https://…digitaloceanspaces.com/ETC/uploads/x.pdf" → "uploads/x.pdf"; null when it isn't exactly one old address. */
export function oldMediaPath(url: string): string | null {
  const [m] = [...url.matchAll(OLD_URL)];
  return m && m[0] === url ? m[1] : null;
}

/** Replaces every old address inside a link or HTML with its /media/ address, and lists the files involved. */
export function rewriteOldMediaUrls(text: string): { text: string; paths: string[] } {
  const paths: string[] = [];
  const next = text.replace(OLD_URL, (_all, rel: string) => {
    paths.push(rel);
    return mediaUrl(rel);
  });
  return { text: next, paths };
}
