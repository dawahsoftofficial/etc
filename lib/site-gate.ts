// Temporary admins-only preview (edge-safe: imported by middleware.ts). Until SITE_VISIBILITY is "public", the website is
// served inside the admin panel at /admin/etc, only to people signed in there; the old root URLs forward to it.
import { needsSignIn } from "@/auth.config";
import { LAT_FORM_PATH } from "./lat";
import { MEDIA_PREFIX } from "./media-path";
import { inSitePrefix, SITE_PREFIX, withoutSitePrefix } from "./site-path";

export type SiteVisibility = "admins" | "public";

/** Anything but an explicit "public" keeps the site private, so a typo or a missing variable never exposes it. */
export function siteVisibility(raw: string | undefined): SiteVisibility {
  return raw?.trim().toLowerCase() === "public" ? "public" : "admins";
}

const OPEN_PATHS = new Set(["/admin/login", "/api/health", "/favicon.ico", "/icon.png", "/apple-icon.png"]);
const OPEN_PREFIXES = ["/api/auth/", "/brand/", "/_next/", MEDIA_PREFIX];

/**
 * While private, only the sign-in page and what it needs (Auth.js endpoints, crest, scripts), the uptime probe and media
 * files stay open. Media was always reachable by direct address (it used to be on a public CDN): the image optimizer and
 * link previews of the public LAT form fetch it without a session, and nginx may serve it without asking the app.
 */
export function openWhilePrivate(path: string): boolean {
  return OPEN_PATHS.has(path) || OPEN_PREFIXES.some((p) => path.startsWith(p));
}

/** The advertised LAT form is public even while the site is private: this one address, to view (GET) and to submit (POST). */
function isLatForm(path: string, method: string): boolean {
  return path === LAT_FORM_PATH && ["GET", "HEAD", "POST"].includes(method);
}

/** A page address rather than a file or an API: forwarding it is safe. Uploads, images and form posts are not forwarded. */
function isPageRequest(path: string, method: string): boolean {
  if (method !== "GET" && method !== "HEAD") return false;
  if (path.startsWith("/api/")) return false;
  return !path.slice(path.lastIndexOf("/") + 1).includes(".");
}

export type GateAction =
  | { kind: "next" }
  | { kind: "signin" }
  | { kind: "redirect"; path: string }
  | { kind: "rewrite"; path: string };

/** What the middleware does with a request. Query strings are kept by the caller on redirects and rewrites. */
export function gate(path: string, method: string, signedIn: boolean, visibility: SiteVisibility): GateAction {
  if (inSitePrefix(path)) {
    const inner = withoutSitePrefix(path);
    // Admin pages keep their own address; the prefix is only for the public site.
    if (inner === "/admin" || inner.startsWith("/admin/")) return { kind: "redirect", path: inner };
    if (visibility === "public") return { kind: "redirect", path: inner };
    return signedIn ? { kind: "rewrite", path: inner } : { kind: "signin" };
  }
  if (needsSignIn(path)) return signedIn ? { kind: "next" } : { kind: "signin" };
  if (visibility === "public" || openWhilePrivate(path) || isLatForm(path, method)) return { kind: "next" };
  if (isPageRequest(path, method)) return { kind: "redirect", path: path === "/" ? SITE_PREFIX : SITE_PREFIX + path };
  return signedIn ? { kind: "next" } : { kind: "signin" };
}
