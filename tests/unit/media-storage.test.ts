import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { GET } from "@/app/media/[...path]/route";
import { oldMediaPath, rewriteOldMediaUrls } from "@/lib/media-migration";
import { isSafeMediaPath, mediaTypeOf } from "@/lib/media-path";
import { assertStorageReady, deleteUpload, putUpload, readMedia, writeMedia } from "@/lib/media-storage";

const KEY = "uploads/2026/12/ab12-form.pdf";
const PDF = new TextEncoder().encode("%PDF-1.7 test");
const TRAVERSAL = ["../secret.pdf", "uploads/../../secret.pdf", "/etc/x.pdf", "C:/x.pdf", "..\\secret.pdf", "uploads//x.pdf", "uploads/./x.pdf", ".hidden.pdf", "uploads/%2e%2e/x.pdf", "uploads/x.pdf\0.png", "a..b.pdf", ""];

let base: string;
let dir: string;
beforeEach(() => {
  base = mkdtempSync(path.join(tmpdir(), "etc-media-"));
  dir = path.join(base, "files");
  mkdirSync(dir);
  writeFileSync(path.join(base, "secret.pdf"), "secret");
  vi.stubEnv("UPLOADS_DIR", dir);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  rmSync(base, { recursive: true, force: true });
});

describe("storage folder", () => {
  test("says clearly what is wrong with the setup", async () => {
    await expect(assertStorageReady()).resolves.toBeUndefined();
    vi.stubEnv("UPLOADS_DIR", "");
    await expect(assertStorageReady()).rejects.toThrow("UPLOADS_DIR is not set");
    vi.stubEnv("UPLOADS_DIR", "uploads");
    await expect(assertStorageReady()).rejects.toThrow("must be a full path");
    vi.stubEnv("UPLOADS_DIR", path.join(base, "nope"));
    await expect(putUpload(KEY, PDF)).rejects.toThrow("does not exist");
    expect(existsSync(path.join(base, "nope"))).toBe(false);
  });
});

describe("files", () => {
  test("are written, read back and deleted, leaving no temporary files", async () => {
    await putUpload(KEY, PDF);
    expect(readFileSync(path.join(dir, KEY), "utf8")).toBe("%PDF-1.7 test");
    expect(readdirSync(path.join(dir, "uploads/2026/12"))).toEqual(["ab12-form.pdf"]);
    expect((await readMedia(KEY))?.mime).toBe("application/pdf");
    await deleteUpload(KEY);
    expect(await readMedia(KEY)).toBeNull();
    await expect(deleteUpload(KEY)).resolves.toBeUndefined();
  });

  test("paths that could leave the folder are refused everywhere", async () => {
    for (const bad of TRAVERSAL) {
      expect(isSafeMediaPath(bad), bad).toBe(false);
      expect(await readMedia(bad), bad).toBeNull();
      await expect(writeMedia(bad, PDF), bad).rejects.toThrow("Refusing");
      await expect(deleteUpload(bad), bad).rejects.toThrow("Refusing");
    }
    expect(readFileSync(path.join(base, "secret.pdf"), "utf8")).toBe("secret");
  });

  test("a link inside the folder can't lead out of it", async () => {
    mkdirSync(path.join(base, "outside"));
    writeFileSync(path.join(base, "outside", "x.pdf"), "secret");
    symlinkSync(path.join(base, "outside"), path.join(dir, "linked"), "junction");
    expect(await readMedia("linked/x.pdf")).toBeNull();
  });

  test("the admin panel can't delete or replace the site's starter images", async () => {
    await expect(deleteUpload("mockup/images/hero-law.jpg")).rejects.toThrow("Refusing key outside uploads/");
    await expect(putUpload("mockup/images/hero-law.jpg", PDF)).rejects.toThrow("Refusing key outside uploads/");
  });

  test("only allowed types have a content type", () => {
    expect(mediaTypeOf("a/b.JPEG")).toBe("image/jpeg");
    for (const bad of ["a.html", "a.svg", "a.js", "a", "a.pdf.exe"]) expect(mediaTypeOf(bad), bad).toBeNull();
  });
});

describe("GET /media/…", () => {
  const get = (rel: string) => GET(new Request("http://x/"), { params: Promise.resolve({ path: rel.split("/") }) });

  test("serves a file with its type, nosniff and a year of caching", async () => {
    await putUpload(KEY, PDF);
    const res = await get(KEY);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("%PDF-1.7 test");
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(res.headers.get("content-length")).toBe(String(PDF.byteLength));
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
  });

  test("missing files, folders, other types and escapes are a 404 that isn't cached", async () => {
    await putUpload(KEY, PDF);
    writeFileSync(path.join(dir, "page.html"), "<script>");
    mkdirSync(path.join(dir, "folder.pdf"));
    for (const rel of ["uploads/none.pdf", "uploads/2026", "folder.pdf", "page.html", ...TRAVERSAL]) {
      const res = await get(rel);
      expect(res.status, rel).toBe(404);
      expect(res.headers.get("cache-control"), rel).toBe("no-store");
    }
  });

  test("is a 503 when storage isn't set up", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("UPLOADS_DIR", "");
    expect((await get(KEY)).status).toBe(503);
  });
});

describe("old CDN addresses", () => {
  const OLD = "https://sbsi-cdn.sgp1.digitaloceanspaces.com";
  test("map to paths only under ETC/", () => {
    expect(oldMediaPath(`${OLD}/ETC/uploads/2026/11/ab-x.pdf`)).toBe("uploads/2026/11/ab-x.pdf");
    expect(oldMediaPath("https://sbsi-cdn.sgp1.cdn.digitaloceanspaces.com/ETC/mockup/a.jpg")).toBe("mockup/a.jpg");
    for (const other of [`${OLD}/other/a.jpg`, "/media/mockup/a.jpg", "https://hec.gov.pk/ETC/a.jpg", `${OLD}/ETC/a.jpg?x=1`]) expect(oldMediaPath(other), other).toBeNull();
  });
  test("are rewritten inside HTML, and nothing else is", () => {
    const html = `<p>See <a href="${OLD}/ETC/uploads/2026/11/ab-x.pdf">form</a>, ${OLD}/ETC/mockup/a.jpg. ${OLD}/other/b.jpg</p>`;
    const r = rewriteOldMediaUrls(html);
    expect(r.text).toBe(`<p>See <a href="/media/uploads/2026/11/ab-x.pdf">form</a>, /media/mockup/a.jpg. ${OLD}/other/b.jpg</p>`);
    expect(r.paths).toEqual(["uploads/2026/11/ab-x.pdf", "mockup/a.jpg"]);
    expect(rewriteOldMediaUrls(r.text).paths).toEqual([]);
  });
});
