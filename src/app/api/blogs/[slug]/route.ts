import { readFile } from "node:fs/promises";
import path from "node:path";
import { getBlog } from "@/content/blogs";
import {
  addShare,
  allowed,
  getBlogCounts,
  requestInfo,
  setLike,
  SHARE_CHANNELS,
  type ShareChannel,
} from "@/lib/analytics";

type Ctx = { params: Promise<{ slug: string }> };

const CONTENT_DIR = path.join(process.cwd(), "src/content/blogs");

/** Returns a blog's Markdown, from the repo or its remote URL (cached 1h). */
export async function GET(_req: Request, { params }: Ctx) {
  const blog = getBlog((await params).slug);
  if (!blog?.md) return Response.json({ error: "Not found" }, { status: 404 });

  try {
    let markdown: string;
    if (/^https?:\/\//.test(blog.md)) {
      const res = await fetch(blog.md, { next: { revalidate: 3600 } });
      if (!res.ok) throw new Error(`Remote markdown ${res.status}`);
      markdown = await res.text();
    } else {
      const file = path.join(CONTENT_DIR, path.basename(blog.md));
      markdown = await readFile(file, "utf8");
    }
    return Response.json(
      { markdown },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    );
  } catch (err) {
    console.error("[blog markdown]", blog.slug, err);
    return Response.json({ error: "Could not load this post" }, { status: 502 });
  }
}

/** Like, unlike or share. Body: { action: "like" | "unlike" | "share", channel? } */
export async function POST(req: Request, { params }: Ctx) {
  const blog = getBlog((await params).slug);
  if (!blog) return Response.json({ error: "Not found" }, { status: 404 });

  const info = requestInfo(req);
  if (info.isBot) return Response.json({ error: "Forbidden" }, { status: 403 });
  if (!(await allowed("blog", info.likerId))) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    channel?: string;
  };

  if (body.action === "like" || body.action === "unlike") {
    await setLike(blog.slug, info.likerId, body.action === "like");
  } else if (body.action === "share") {
    const channel = SHARE_CHANNELS.includes(body.channel as ShareChannel)
      ? (body.channel as ShareChannel)
      : "copy";
    await addShare(blog.slug, channel);
  } else {
    return Response.json({ error: "Unknown action" }, { status: 400 });
  }

  const counts = await getBlogCounts([blog.slug], info.likerId);
  return Response.json(counts[blog.slug], { headers: { "Cache-Control": "no-store" } });
}
