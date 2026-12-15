import { blogs } from "@/content/blogs";
import { getBlogCounts, requestInfo } from "@/lib/analytics";
import { redis } from "@/lib/redis";

export const dynamic = "force-dynamic";

/** Like/share/read counts for every blog, plus whether this visitor liked each one. */
export async function GET(req: Request) {
  const { likerId } = requestInfo(req);
  const counts = await getBlogCounts(
    blogs.map((b) => b.slug),
    likerId
  ).catch((err) => {
    console.error("[blogs]", err);
    return {};
  });
  return Response.json(
    { enabled: Boolean(redis), counts },
    { headers: { "Cache-Control": "no-store" } }
  );
}
