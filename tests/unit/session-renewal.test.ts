import { describe, expect, test } from "vitest";
import { dropSessionCookie, renewsSession } from "@/lib/auth/session-renewal";

describe("session renewal", () => {
  test("page loads and submissions renew the session; background fetches don't", () => {
    expect(renewsSession("GET", "navigate")).toBe(true);
    expect(renewsSession("POST", "cors")).toBe(true);
    expect(renewsSession("GET", "cors")).toBe(false);
    expect(renewsSession("HEAD", "no-cors")).toBe(false);
    expect(renewsSession("GET", null)).toBe(false);
  });

  test("only the session cookie is dropped, in every form it takes", () => {
    const h = new Headers();
    for (const c of ["authjs.session-token=a; Path=/", "__Secure-authjs.session-token=b", "__Secure-authjs.session-token.0=c", "authjs.csrf-token=d", "other=e"])
      h.append("set-cookie", c);
    dropSessionCookie(h);
    expect(h.getSetCookie()).toEqual(["authjs.csrf-token=d", "other=e"]);
  });
});
