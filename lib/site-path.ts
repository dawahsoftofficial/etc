// While the website is admins-only it is served inside the admin panel, at /admin/etc. Client-safe: no server imports.
export const SITE_PREFIX = "/admin/etc";

export function inSitePrefix(path: string): boolean {
  return path === SITE_PREFIX || path.startsWith(SITE_PREFIX + "/");
}

/** "/admin/etc/tests/usat" → "/tests/usat"; any other path is returned unchanged. */
export function withoutSitePrefix(path: string): string {
  return inSitePrefix(path) ? path.slice(SITE_PREFIX.length) || "/" : path;
}
