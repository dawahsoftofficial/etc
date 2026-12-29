// Brings the site's media onto this server: downloads every file the database refers to from the old public CDN into
// UPLOADS_DIR, and rewrites old CDN addresses in the database to /media/…. Also fetches the starter images and sample
// PDF after a fresh seed. It only reads from the CDN (plain public downloads, no keys): the bucket is shared with other
// projects and is never changed. Safe to run again: files already here and rows already rewritten are left alone, and a
// row is only rewritten once its file is on this server's disk.
//
// Usage: npm run media:copy               (dry run: shows what would happen, changes nothing)
//        npm run media:copy -- --apply    (downloads and rewrites)
// Run it as the user that runs the site. Afterwards run `node scripts/clear-data-cache.mjs` and restart the app, so
// cached pages pick up the new addresses.
import { existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { oldMediaPath, rewriteOldMediaUrls, sourceUrl } from "../lib/media-migration";
import { isSafeMediaPath, MEDIA_PREFIX, mediaTypeOf, mediaUrl } from "../lib/media-path";
import { assertStorageReady, readMedia, writeMedia } from "../lib/media-storage";
import { DEFAULT_OG_IMAGE } from "../lib/seo";
import { sniffMime, UPLOAD_RULES } from "../lib/upload-rules";

if (existsSync(".env")) process.loadEnvFile(".env"); // never overrides variables that are already set
const apply = process.argv.includes("--apply");
const prisma = new PrismaClient();

type Fetched = "present" | "downloaded" | "available";

/** Makes sure one file is on disk. Throws with a plain reason when it can't be. */
async function ensureFile(rel: string): Promise<Fetched> {
  const mime = mediaTypeOf(rel);
  if (!isSafeMediaPath(rel) || !mime) throw new Error("file name or type not allowed");
  if (await readMedia(rel)) return "present";
  const res = await fetch(sourceUrl(rel), { method: apply ? "GET" : "HEAD", redirect: "error", signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`the CDN answered ${res.status}`);
  if (!apply) return "available";
  const body = new Uint8Array(await res.arrayBuffer());
  const expected = res.headers.get("content-length");
  if (!res.headers.get("content-encoding") && expected && Number(expected) !== body.byteLength) throw new Error("the download was cut short");
  if (body.byteLength > UPLOAD_RULES[mime].max) throw new Error("the file is larger than uploads may be");
  if (sniffMime(body) !== mime) throw new Error("the contents don’t match the file type");
  await writeMedia(rel, body);
  return "downloaded";
}

async function main() {
  const db = new URL(process.env.DATABASE_URL ?? "").pathname.slice(1);
  console.log(`${apply ? "Copying media" : "Dry run (nothing is changed)"}: database ${db}`);
  await assertStorageReady();

  const media = await prisma.media.findMany({ select: { id: true, key: true, url: true } });

  // Links typed into content. Each entry knows how to save its rewritten value.
  const texts: { where: string; value: string; save: (v: string) => Promise<unknown> }[] = [];
  const add = (where: string, value: string | null, save: (v: string) => Promise<unknown>) => {
    if (value && rewriteOldMediaUrls(value).paths.length) texts.push({ where, value, save });
  };
  for (const n of await prisma.notice.findMany({ select: { id: true, slug: true, bodyHtml: true } }))
    add(`Notice ${n.slug}`, n.bodyHtml, (bodyHtml) => prisma.notice.update({ where: { id: n.id }, data: { bodyHtml } }));
  for (const l of await prisma.leader.findMany({ select: { id: true, role: true, messageHtml: true } }))
    add(`Leader ${l.role}`, l.messageHtml, (messageHtml) => prisma.leader.update({ where: { id: l.id }, data: { messageHtml } }));
  for (const a of await prisma.advertisement.findMany({ select: { id: true, linkUrl: true } }))
    add(`Advertisement ${a.id}`, a.linkUrl, (linkUrl) => prisma.advertisement.update({ where: { id: a.id }, data: { linkUrl } }));
  for (const r of await prisma.rollNoSlip.findMany({ select: { id: true, linkUrl: true } }))
    add(`Roll number slip ${r.id}`, r.linkUrl, (linkUrl) => prisma.rollNoSlip.update({ where: { id: r.id }, data: { linkUrl } }));
  for (const h of await prisma.heroSlide.findMany({ select: { id: true, cta1Href: true, cta2Href: true } })) {
    add(`Hero slide ${h.id} button 1`, h.cta1Href, (cta1Href) => prisma.heroSlide.update({ where: { id: h.id }, data: { cta1Href } }));
    add(`Hero slide ${h.id} button 2`, h.cta2Href, (cta2Href) => prisma.heroSlide.update({ where: { id: h.id }, data: { cta2Href } }));
  }

  // Every file needed on disk, once each.
  const pathOf = (url: string) => oldMediaPath(url) ?? (url.startsWith(MEDIA_PREFIX) ? url.slice(MEDIA_PREFIX.length) : null);
  const wanted = new Set<string>([DEFAULT_OG_IMAGE.slice(MEDIA_PREFIX.length)]);
  for (const m of media) {
    const rel = pathOf(m.url);
    if (rel) wanted.add(rel);
  }
  for (const t of texts) for (const rel of rewriteOldMediaUrls(t.value).paths) wanted.add(rel);

  const ready = new Set<string>();
  const count = { present: 0, downloaded: 0, available: 0 };
  const failed: string[] = [];
  const queue = [...wanted];
  const worker = async () => {
    for (let rel = queue.shift(); rel !== undefined; rel = queue.shift()) {
      try {
        const outcome = await ensureFile(rel);
        count[outcome]++;
        ready.add(rel);
        if (outcome !== "present") console.log(`  ${apply ? "downloaded" : "would download"} ${rel}`);
      } catch (e) {
        failed.push(`${rel}: ${e instanceof Error ? e.message : "unknown error"}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));

  let rows = 0;
  for (const m of media) {
    const rel = oldMediaPath(m.url);
    if (!rel || !ready.has(rel)) continue;
    // Uploads used to be keyed ETC/uploads/…; the key now matches the path on disk.
    const key = m.key.replace(/^ETC\/uploads\//, "uploads/");
    if (apply) await prisma.media.update({ where: { id: m.id }, data: { url: mediaUrl(rel), key } });
    rows++;
  }
  for (const t of texts) {
    const { text, paths } = rewriteOldMediaUrls(t.value);
    if (!paths.every((p) => ready.has(p))) continue;
    if (apply) await t.save(text);
    rows++;
    console.log(`  ${apply ? "rewrote" : "would rewrite"} links in ${t.where}`);
  }

  console.log(
    `Files: ${count.present} already here, ${apply ? `${count.downloaded} downloaded` : `${count.available} to download`}, ${failed.length} failed. ` +
      `Database: ${rows} address${rows === 1 ? "" : "es"} ${apply ? "rewritten" : "to rewrite"}.`,
  );
  if (failed.length) {
    console.error(`These files could not be copied; their database rows were left as they were:\n${failed.map((f) => `  ${f}`).join("\n")}`);
    process.exitCode = 1;
  }
  if (apply) await reportLeftovers();
}

/** Looks through every text column for old addresses this script doesn't rewrite, so nothing is missed silently. */
async function reportLeftovers() {
  const columns = await prisma.$queryRaw<{ t: string; c: string }[]>`
    SELECT TABLE_NAME AS t, COLUMN_NAME AS c FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND DATA_TYPE IN ('varchar', 'text', 'mediumtext', 'longtext', 'json')`;
  const left: string[] = [];
  for (const { t, c } of columns) {
    if (t.toLowerCase() === "auditlog" || t.startsWith("_")) continue; // history stays as written
    const [{ n }] = await prisma.$queryRawUnsafe<{ n: bigint }[]>(`SELECT COUNT(*) AS n FROM \`${t}\` WHERE \`${c}\` LIKE '%digitaloceanspaces.com%'`);
    if (n) left.push(`  ${t}.${c}: ${n}`);
  }
  if (left.length) console.warn(`Rows that still mention the old CDN (check these by hand):\n${left.join("\n")}`);
  else console.log("No old CDN addresses are left in the database.");
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
