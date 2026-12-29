import { securityHeaders } from "@/lib/csp";
import { readMedia } from "@/lib/media-storage";

export const dynamic = "force-dynamic";

const fail = (status: number, text: string) =>
  new Response(text, { status, headers: { ...securityHeaders(), "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

/**
 * Serves media from UPLOADS_DIR. Every upload gets a new name, so files are cached for a year. Open to everyone, even
 * while the site is admins-only (see middleware.ts). nginx may serve the same folder at /media/ instead.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const rel = (await params).path.join("/");
  try {
    const file = await readMedia(rel);
    if (!file) return fail(404, "Not found");
    return new Response(file.body, {
      headers: {
        ...securityHeaders(),
        "Content-Type": file.mime,
        "Content-Length": String(file.body.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (e) {
    console.error("[media] cannot read files:", e instanceof Error ? e.message : "unknown");
    return fail(503, "File storage is not available");
  }
}
