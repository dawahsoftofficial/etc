import NextAuth from "next-auth";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { authConfig } from "./auth.config";
import { dropSessionCookie, renewsSession } from "@/lib/auth/session-renewal";
import { buildCsp, securityHeaders } from "@/lib/csp";
import { MEDIA_PREFIX } from "@/lib/media-path";
import { gate, siteVisibility } from "@/lib/site-gate";

const { auth } = NextAuth(authConfig);

const policy = (nonce: string) => buildCsp(nonce, { dev: process.env.NODE_ENV !== "production" });

function secure(res: NextResponse, csp: string): NextResponse {
  res.headers.set("Content-Security-Policy", csp);
  for (const [k, v] of Object.entries(securityHeaders())) res.headers.set(k, v);
  return res;
}

/** Fresh nonce per request, passed to rendering via request headers (Next applies it to its own scripts). */
function next(req: NextRequest): NextResponse {
  const nonce = btoa(crypto.randomUUID());
  const csp = policy(nonce);
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  return secure(NextResponse.next({ request: { headers } }), csp);
}

/** Pages go to the admin sign-in and come back afterwards; API calls just get a 401. Never cached. */
function signInFirst(req: NextRequest): NextResponse {
  let res: NextResponse;
  if (req.nextUrl.pathname.startsWith("/api/")) {
    res = NextResponse.json({ error: "Sign in required" }, { status: 401 });
  } else {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    url.searchParams.set("callbackUrl", req.nextUrl.href);
    res = NextResponse.redirect(url);
  }
  res.headers.set("Cache-Control", "no-store");
  return secure(res, policy(btoa(crypto.randomUUID())));
}

function act(req: NextRequest, signedIn: boolean): NextResponse {
  const decision = gate(req.nextUrl.pathname, req.method, signedIn, siteVisibility(process.env.SITE_VISIBILITY));
  if (decision.kind === "next") return next(req);
  if (decision.kind === "signin") return signInFirst(req);
  const url = req.nextUrl.clone();
  url.pathname = decision.path;
  if (decision.kind === "redirect") return secure(NextResponse.redirect(url), policy(btoa(crypto.randomUUID())));
  // Serve the public page under /admin/etc without changing the address bar; nonce and CSP as in next().
  const nonce = btoa(crypto.randomUUID());
  const csp = policy(nonce);
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  return secure(NextResponse.rewrite(url, { request: { headers } }), csp);
}

// Auth.js still runs a custom handler when `authorized` says no, so the gate decides here itself.
const guarded = auth((req) => act(req, !!req.auth?.user));

// The tab and home-screen icons (app/favicon.ico, app/icon.png, app/apple-icon.png) show on the sign-in page too.
const ICONS = new Set(["/favicon.ico", "/icon.png", "/apple-icon.png"]);
const isStaticAsset = (path: string) => path.startsWith("/_next/static/") || path.startsWith("/_next/image") || ICONS.has(path);

export default async function middleware(req: NextRequest, ev: NextFetchEvent) {
  const path = req.nextUrl.pathname;
  if (isStaticAsset(path)) return NextResponse.next();
  // Media is open to everyone and cached for a year, so no session lookup: its cookies must never land in a shared cache.
  // The route sets its own security headers.
  if (path.startsWith(MEDIA_PREFIX)) return NextResponse.next();
  // Once the site is public, only the admin panel needs the session lookup.
  if (siteVisibility(process.env.SITE_VISIBILITY) === "public" && !path.startsWith("/admin")) return next(req);
  const res = (await guarded(req, ev as never)) as unknown as Response;
  if (!renewsSession(req.method, req.headers.get("sec-fetch-mode"))) dropSessionCookie(res.headers);
  return res;
}

// Every request passes through, so while the site is admins-only the gate also covers pages, images and downloads.
export const config = { matcher: ["/:path*"] };
