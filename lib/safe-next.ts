/**
 * Where to send someone after sign-in: a path on this site only. "//host" and "/\host" would leave the site, control
 * characters can smuggle either past a browser, and the sign-in page itself would loop. Anything else falls back to /admin.
 */
export function safeNext(raw: unknown): string {
  const next = typeof raw === "string" ? raw : "";
  const offSite = !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\") || /[\u0000-\u001f\u007f]/.test(next);
  return offSite || next === "/admin/login" || next.startsWith("/admin/login?") ? "/admin" : next;
}
