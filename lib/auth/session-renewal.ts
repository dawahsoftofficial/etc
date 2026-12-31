// Which responses may carry a renewed session cookie (edge-safe: imported by middleware.ts).
// Auth.js renews the cookie on every request. A link prefetch still in flight when someone signs out would then deliver a
// valid cookie after sign-out cleared it, and sign them back in. So only opening a page and submitting something renew it.

/** True for full page loads and submissions; false for what the browser fetches in the background. */
export function renewsSession(method: string, secFetchMode: string | null): boolean {
  // Next hides its own prefetch headers from middleware, so this relies on the browser's Sec-Fetch-Mode.
  return (method !== "GET" && method !== "HEAD") || secFetchMode === "navigate";
}

/** Removes the session cookie (all its chunks) from a response's Set-Cookie headers and leaves other cookies alone. */
export function dropSessionCookie(headers: Headers): void {
  const cookies = headers.getSetCookie();
  headers.delete("set-cookie");
  for (const c of cookies) if (!/^(__Secure-)?authjs\.session-token(\.\d+)?=/.test(c)) headers.append("set-cookie", c);
}
