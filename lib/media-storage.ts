// Media files on this server's own disk, in the folder named by UPLOADS_DIR. That folder sits outside the code, so
// deploys and builds never touch it. Node only; also used by scripts/copy-media.ts, so no "server-only" import here.
import { randomUUID } from "node:crypto";
import { constants } from "node:fs";
import { access, mkdir, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { isSafeMediaPath, mediaTypeOf } from "./media-path";
import { assertUploadKey, type UploadMime } from "./upload-rules";

/** Says what is wrong with the storage setup, without giving away server paths. */
export class StorageError extends Error {}

function root(): string {
  const dir = process.env.UPLOADS_DIR?.trim();
  if (!dir) throw new StorageError("UPLOADS_DIR is not set");
  if (!path.isAbsolute(dir)) throw new StorageError("UPLOADS_DIR must be a full path");
  return path.resolve(dir);
}

/** Throws a StorageError unless the folder is set, exists and can be written to. It is never created here. */
export async function assertStorageReady(): Promise<void> {
  const dir = root();
  const info = await stat(dir).catch(() => null);
  if (!info?.isDirectory()) throw new StorageError("the UPLOADS_DIR folder does not exist");
  await access(dir, constants.R_OK | constants.W_OK | constants.X_OK).catch(() => {
    throw new StorageError("the UPLOADS_DIR folder is not writable by the user running the site");
  });
}

function resolveInside(rel: string): string {
  if (!isSafeMediaPath(rel) || !mediaTypeOf(rel)) throw new Error("Refusing unsafe media path");
  const dir = root();
  const full = path.resolve(dir, rel);
  if (!full.startsWith(dir + path.sep)) throw new Error("Refusing unsafe media path");
  return full;
}

const missing = (e: unknown) => ["ENOENT", "ENOTDIR", "EISDIR"].includes((e as NodeJS.ErrnoException).code ?? "");

/** Writes beside the target and then renames, so a half-written file is never served. */
export async function writeMedia(rel: string, body: Uint8Array): Promise<void> {
  const full = resolveInside(rel);
  await assertStorageReady();
  await mkdir(path.dirname(full), { recursive: true });
  const tmp = path.join(path.dirname(full), `.${randomUUID()}.tmp`);
  try {
    await writeFile(tmp, body, { flag: "wx" });
    await rename(tmp, full);
  } catch (e) {
    await rm(tmp, { force: true });
    throw e;
  }
}

/** The file and its type; null when the path isn't allowed or there is no such file. Links leading out of the folder are refused. */
export async function readMedia(rel: string): Promise<{ body: Buffer<ArrayBuffer>; mime: UploadMime } | null> {
  const mime = mediaTypeOf(rel);
  if (!mime || !isSafeMediaPath(rel)) return null;
  const full = resolveInside(rel);
  try {
    const [dir, real] = await Promise.all([realpath(root()), realpath(full)]);
    if (!real.startsWith(dir + path.sep)) return null;
    return { body: await readFile(real), mime };
  } catch (e) {
    if (missing(e)) return null;
    throw e;
  }
}

/** Stores an upload made in the admin panel (uploads/yyyy/mm/… only). */
export async function putUpload(key: string, body: Uint8Array): Promise<void> {
  assertUploadKey(key);
  await writeMedia(key, body);
}

/** Deletes an upload made in the admin panel; one that is already gone is fine. */
export async function deleteUpload(key: string): Promise<void> {
  assertUploadKey(key);
  await rm(resolveInside(key), { force: true });
}
