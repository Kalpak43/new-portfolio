import { blogs } from "@/content/blogs";
import { allowed, parseEvent, recordEvent, requestInfo } from "@/lib/analytics";

const validSlugs = new Set(blogs.map((b) => b.slug));

/** Receives analytics beacons. Always 204 so the client never retries or errors. */
export async function POST(req: Request) {
  try {
    const info = requestInfo(req);
    if (info.isBot || !(await allowed("track", info.visitorId))) {
      return new Response(null, { status: 204 });
    }
    const body = await req.json().catch(() => null);
    const events = Array.isArray(body) ? body.slice(0, 20) : [body];
    const selfHost = req.headers.get("host")?.split(":")[0] ?? null;
    for (const raw of events) {
      const ev = parseEvent(raw, validSlugs);
      if (ev) await recordEvent(ev, info, selfHost);
    }
  } catch (err) {
    console.error("[track]", err);
  }
  return new Response(null, { status: 204 });
}
