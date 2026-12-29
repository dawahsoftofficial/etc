import { describe, expect, test } from "vitest";
import { gate, openWhilePrivate, siteVisibility } from "@/lib/site-gate";
import { withoutSitePrefix } from "@/lib/site-path";
import { safeNext } from "@/lib/safe-next";

describe("siteVisibility", () => {
  test("only an explicit 'public' opens the site", () => {
    expect(siteVisibility("public")).toBe("public");
    expect(siteVisibility(" Public ")).toBe("public");
    for (const raw of [undefined, "", "admins", "publik", "true", "1"]) expect(siteVisibility(raw), String(raw)).toBe("admins");
  });
});

describe("gate (admins-only)", () => {
  const as = (path: string, signedIn: boolean, method = "GET") => gate(path, method, signedIn, "admins");

  test("the website is served at /admin/etc to signed-in users only", () => {
    expect(as("/admin/etc", true)).toEqual({ kind: "rewrite", path: "/" });
    expect(as("/admin/etc/tests/usat", true)).toEqual({ kind: "rewrite", path: "/tests/usat" });
    expect(as("/admin/etc/contact", true, "POST")).toEqual({ kind: "rewrite", path: "/contact" });
    expect(as("/admin/etc", false)).toEqual({ kind: "signin" });
    expect(as("/admin/etc/news", false)).toEqual({ kind: "signin" });
  });

  test("old page addresses forward into /admin/etc, signed in or not", () => {
    for (const signedIn of [true, false]) {
      expect(as("/", signedIn)).toEqual({ kind: "redirect", path: "/admin/etc" });
      expect(as("/tests/usat", signedIn)).toEqual({ kind: "redirect", path: "/admin/etc/tests/usat" });
    }
  });

  test("files, APIs and form posts outside the prefix need a session but are not forwarded", () => {
    for (const [path, method] of [["/img/x.jpg", "GET"], ["/sitemap.xml", "GET"], ["/robots.txt", "GET"], ["/api/admin/uploads", "POST"], ["/contact", "POST"]]) {
      expect(as(path, false, method), path).toEqual({ kind: "signin" });
      expect(as(path, true, method), path).toEqual({ kind: "next" });
    }
  });

  test("the admin panel keeps its own addresses and its own guard", () => {
    expect(as("/admin", false)).toEqual({ kind: "signin" });
    expect(as("/admin/tests", true)).toEqual({ kind: "next" });
    expect(as("/admin/etc/admin/tests", true)).toEqual({ kind: "redirect", path: "/admin/tests" });
    expect(as("/admin/etcetera", false)).toEqual({ kind: "signin" });
  });

  test("the sign-in page, what it loads, and the health check stay open", () => {
    for (const path of ["/admin/login", "/api/auth/session", "/api/auth/callback/credentials", "/brand/etc-crest.png", "/_next/static/a.js", "/favicon.ico", "/icon.png", "/apple-icon.png", "/api/health", "/media/uploads/2026/12/ab-form.pdf"]) {
      expect(openWhilePrivate(path), path).toBe(true);
      expect(as(path, false), path).toEqual({ kind: "next" });
    }
  });

  test("the LAT form alone is open to everyone, to view and to submit", () => {
    for (const signedIn of [true, false])
      for (const method of ["GET", "HEAD", "POST"]) expect(as("/lat/register", signedIn, method), method).toEqual({ kind: "next" });
    for (const method of ["PUT", "DELETE", "PATCH"]) expect(as("/lat/register", false, method), method).toEqual({ kind: "signin" });
  });

  test("nothing around the LAT form opens with it", () => {
    for (const path of ["/lat", "/lat/registerx", "/lat/register/x", "/LAT/register", "/tests/lat", "/", "/contact", "/news"]) {
      expect(as(path, false), path).toEqual({ kind: "redirect", path: path === "/" ? "/admin/etc" : "/admin/etc" + path });
      expect(as(path, false, "POST"), path).toEqual({ kind: "signin" });
    }
    for (const path of ["/admin/lat-registrations", "/admin/lat-registrations/export", "/admin/etc/lat/register"])
      expect(as(path, false), path).toEqual({ kind: "signin" });
  });

  test("look-alike paths are not mistaken for open ones", () => {
    for (const path of ["/api/healthz", "/api/authx", "/brandx/a.png", "/media", "/mediax/a.png", "/api/health/x"]) expect(openWhilePrivate(path), path).toBe(false);
  });
});

describe("gate (public)", () => {
  const pub = (path: string, signedIn = false) => gate(path, "GET", signedIn, "public");
  test("the site is at the root for everyone and /admin/etc forwards back to it", () => {
    expect(pub("/")).toEqual({ kind: "next" });
    expect(pub("/tests/usat")).toEqual({ kind: "next" });
    expect(pub("/admin/etc")).toEqual({ kind: "redirect", path: "/" });
    expect(pub("/admin/etc/news")).toEqual({ kind: "redirect", path: "/news" });
  });
  test("the admin panel still needs a session", () => {
    expect(pub("/admin")).toEqual({ kind: "signin" });
    expect(pub("/admin/news", true)).toEqual({ kind: "next" });
    expect(pub("/admin/login")).toEqual({ kind: "next" });
  });
});

describe("withoutSitePrefix", () => {
  test("strips only the site prefix", () => {
    expect(withoutSitePrefix("/admin/etc")).toBe("/");
    expect(withoutSitePrefix("/admin/etc/tests/usat")).toBe("/tests/usat");
    expect(withoutSitePrefix("/admin/etcetera")).toBe("/admin/etcetera");
    expect(withoutSitePrefix("/tests")).toBe("/tests");
  });
});

describe("safeNext", () => {
  test("keeps paths on this site, public pages included", () => {
    expect(safeNext("/")).toBe("/");
    expect(safeNext("/tests/usat")).toBe("/tests/usat");
    expect(safeNext("/news?category=results")).toBe("/news?category=results");
    expect(safeNext("/admin/tests")).toBe("/admin/tests");
  });

  test("anything that could leave the site, or loop, falls back to /admin", () => {
    for (const raw of [null, undefined, "", "https://evil.example", "//evil.example", "/\\evil.example", "/\tevil", "evil", "/admin/login", "/admin/login?callbackUrl=/"])
      expect(safeNext(raw), String(raw)).toBe("/admin");
  });
});
