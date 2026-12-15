import "server-only";
import { createHash, createHmac } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { k, redis } from "./redis";

/* ------------------------------------------------------------------ */
/* Request context                                                     */
/* ------------------------------------------------------------------ */

const SECRET =
  process.env.ANALYTICS_SALT ??
  process.env.UPSTASH_REDIS_REST_TOKEN ??
  process.env.KV_REST_API_TOKEN ??
  "dev-salt";

const DAY_TTL = 60 * 60 * 24 * 400; // keep daily keys ~13 months

export const today = (d = new Date()) => d.toISOString().slice(0, 10);

const BOT_RE =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|quora link|whatsapp|telegram|discord|vercel-screenshot|monitor|uptime/i;

export type RequestInfo = {
  ip: string;
  ua: string;
  isBot: boolean;
  country: string;
  city: string;
  /** Rotates daily: counts unique visitors per day without cookies. */
  visitorId: string;
  /** Stable, salted: dedupes likes. Not reversible to an IP. */
  likerId: string;
};

export function requestInfo(req: Request): RequestInfo {
  const h = req.headers;
  const ip =
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "0.0.0.0";
  const ua = h.get("user-agent") ?? "";
  const daySalt = createHmac("sha256", SECRET).update(today()).digest("hex");
  const hash = (salt: string) =>
    createHash("sha256").update(`${salt}|${ip}|${ua}`).digest("hex").slice(0, 32);
  let city = h.get("x-vercel-ip-city") ?? "";
  try {
    city = decodeURIComponent(city);
  } catch {}
  return {
    ip,
    ua,
    isBot: !ua || BOT_RE.test(ua),
    country: h.get("x-vercel-ip-country") ?? "Unknown",
    city: city || "Unknown",
    visitorId: hash(daySalt),
    likerId: hash(`${SECRET}:likes`),
  };
}

/* ------------------------------------------------------------------ */
/* User agent parsing (small and dependency free)                      */
/* ------------------------------------------------------------------ */

export function parseUA(ua: string) {
  const device = /ipad|tablet|playbook|silk/i.test(ua)
    ? "Tablet"
    : /mobi|iphone|ipod|android.*mobile|windows phone/i.test(ua)
      ? "Mobile"
      : "Desktop";
  const browser = /edg\//i.test(ua)
    ? "Edge"
    : /opr\/|opera/i.test(ua)
      ? "Opera"
      : /samsungbrowser/i.test(ua)
        ? "Samsung Internet"
        : /firefox|fxios/i.test(ua)
          ? "Firefox"
          : /chrome|crios|chromium/i.test(ua)
            ? "Chrome"
            : /safari/i.test(ua)
              ? "Safari"
              : "Other";
  const os = /windows/i.test(ua)
    ? "Windows"
    : /iphone|ipad|ipod/i.test(ua)
      ? "iOS"
      : /android/i.test(ua)
        ? "Android"
        : /cros/i.test(ua)
          ? "ChromeOS"
          : /mac os x|macintosh/i.test(ua)
            ? "macOS"
            : /linux/i.test(ua)
              ? "Linux"
              : "Other";
  return { device, browser, os };
}

/* ------------------------------------------------------------------ */
/* Rate limiting                                                       */
/* ------------------------------------------------------------------ */

const limiters = redis
  ? {
      track: new Ratelimit({
        redis,
        prefix: k("rl", "track"),
        limiter: Ratelimit.slidingWindow(120, "1 m"),
      }),
      blog: new Ratelimit({
        redis,
        prefix: k("rl", "blog"),
        limiter: Ratelimit.slidingWindow(30, "1 m"),
      }),
    }
  : null;

export async function allowed(kind: "track" | "blog", id: string) {
  if (!limiters) return true;
  const { success } = await limiters[kind].limit(id);
  return success;
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

export type TrackEvent =
  | {
      type: "pageview";
      path: string;
      referrer?: string;
      utm?: { source?: string; medium?: string; campaign?: string };
    }
  | { type: "section"; id: string }
  | { type: "click"; target: string }
  | { type: "blog_open"; slug: string; mode: "inline" | "external" }
  | { type: "blog_complete"; slug: string }
  | { type: "engagement"; seconds: number };

const str = (v: unknown, max = 120) =>
  typeof v === "string" && v.length > 0 ? v.slice(0, max) : undefined;

/** Validates untrusted JSON into a TrackEvent, or null. */
export function parseEvent(body: unknown, validSlugs: Set<string>): TrackEvent | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  switch (b.type) {
    case "pageview": {
      const path = str(b.path, 200);
      if (!path?.startsWith("/")) return null;
      const u = (b.utm ?? {}) as Record<string, unknown>;
      return {
        type: "pageview",
        path,
        referrer: str(b.referrer, 300),
        utm: { source: str(u.source, 60), medium: str(u.medium, 60), campaign: str(u.campaign, 60) },
      };
    }
    case "section": {
      const id = str(b.id, 40);
      return id && /^[\w-]+$/.test(id) ? { type: "section", id } : null;
    }
    case "click": {
      const target = str(b.target, 160);
      return target ? { type: "click", target } : null;
    }
    case "blog_open": {
      const slug = str(b.slug, 120);
      const mode = b.mode === "external" ? "external" : "inline";
      return slug && validSlugs.has(slug) ? { type: "blog_open", slug, mode } : null;
    }
    case "blog_complete": {
      const slug = str(b.slug, 120);
      return slug && validSlugs.has(slug) ? { type: "blog_complete", slug } : null;
    }
    case "engagement": {
      const s = Number(b.seconds);
      return Number.isFinite(s) && s > 0
        ? { type: "engagement", seconds: Math.min(Math.round(s), 1800) }
        : null;
    }
  }
  return null;
}

function referrerHost(ref: string | undefined, selfHost: string | null) {
  if (!ref) return "Direct";
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    if (selfHost && host === selfHost.replace(/^www\./, "")) return null; // internal
    return host || "Direct";
  } catch {
    return "Direct";
  }
}

export async function recordEvent(ev: TrackEvent, info: RequestInfo, selfHost: string | null) {
  if (!redis || info.isBot) return;
  const d = today();
  const p = redis.pipeline();
  const zinc = (dim: string, member: string) => p.zincrby(k("z", dim), 1, member);

  switch (ev.type) {
    case "pageview": {
      const { device, browser, os } = parseUA(info.ua);
      p.incr(k("pv"));
      p.incr(k("pv", "d", d));
      p.expire(k("pv", "d", d), DAY_TTL);
      p.pfadd(k("uv"), info.visitorId);
      p.pfadd(k("uv", "d", d), info.visitorId);
      p.expire(k("uv", "d", d), DAY_TTL);
      zinc("path", ev.path);
      zinc("country", info.country);
      zinc("city", info.city === "Unknown" ? "Unknown" : `${info.city}, ${info.country}`);
      zinc("device", device);
      zinc("browser", browser);
      zinc("os", os);
      const ref = referrerHost(ev.referrer, selfHost);
      if (ref) zinc("referrer", ref);
      if (ev.utm?.source)
        zinc("utm", [ev.utm.source, ev.utm.medium, ev.utm.campaign].filter(Boolean).join(" / "));
      break;
    }
    case "section":
      zinc("section", ev.id);
      break;
    case "click":
      zinc("click", ev.target);
      break;
    case "blog_open":
      p.hincrby(k("blog", ev.slug), "reads", 1);
      p.hincrby(k("blog", ev.slug), `reads_${ev.mode}`, 1);
      p.incr(k("blogreads", "d", d));
      p.expire(k("blogreads", "d", d), DAY_TTL);
      break;
    case "blog_complete":
      p.hincrby(k("blog", ev.slug), "completes", 1);
      break;
    case "engagement":
      p.hincrby(k("eng"), "seconds", ev.seconds);
      p.hincrby(k("eng"), "samples", 1);
      break;
  }
  await p.exec();
}

/* ------------------------------------------------------------------ */
/* Blog likes and shares                                               */
/* ------------------------------------------------------------------ */

export type BlogCounts = { likes: number; shares: number; reads: number; liked: boolean };

export const SHARE_CHANNELS = ["copy", "x", "linkedin", "whatsapp", "native"] as const;
export type ShareChannel = (typeof SHARE_CHANNELS)[number];

export async function getBlogCounts(
  slugs: string[],
  likerId: string
): Promise<Record<string, BlogCounts>> {
  const out: Record<string, BlogCounts> = {};
  for (const s of slugs) out[s] = { likes: 0, shares: 0, reads: 0, liked: false };
  if (!redis || slugs.length === 0) return out;
  const p = redis.pipeline();
  for (const s of slugs) {
    p.scard(k("likes", s));
    p.sismember(k("likes", s), likerId);
    p.hmget(k("blog", s), "shares", "reads");
  }
  const res = await p.exec();
  slugs.forEach((s, i) => {
    const likes = Number(res[i * 3] ?? 0);
    const liked = Number(res[i * 3 + 1] ?? 0) === 1;
    const h = (res[i * 3 + 2] ?? {}) as Record<string, unknown> | null;
    out[s] = {
      likes,
      liked,
      shares: Number(h?.shares ?? 0),
      reads: Number(h?.reads ?? 0),
    };
  });
  return out;
}

export async function setLike(slug: string, likerId: string, liked: boolean) {
  if (!redis) return;
  if (liked) await redis.sadd(k("likes", slug), likerId);
  else await redis.srem(k("likes", slug), likerId);
}

export async function addShare(slug: string, channel: ShareChannel) {
  if (!redis) return;
  const p = redis.pipeline();
  p.hincrby(k("blog", slug), "shares", 1);
  p.hincrby(k("blog", slug), `share_${channel}`, 1);
  await p.exec();
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export type Ranked = { name: string; value: number }[];

async function top(dim: string, n = 10): Promise<Ranked> {
  if (!redis) return [];
  const raw = (await redis.zrange(k("z", dim), 0, n - 1, {
    rev: true,
    withScores: true,
  })) as (string | number)[];
  const out: Ranked = [];
  for (let i = 0; i < raw.length; i += 2) out.push({ name: String(raw[i]), value: Number(raw[i + 1]) });
  return out;
}

export async function getDashboard(blogSlugs: string[]) {
  if (!redis) return null;
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - (29 - i));
    return today(d);
  });

  const p = redis.pipeline();
  for (const d of days) p.get(k("pv", "d", d));
  for (const d of days) p.pfcount(k("uv", "d", d));
  for (const d of days) p.get(k("blogreads", "d", d));
  p.get(k("pv"));
  p.pfcount(k("uv"));
  p.hgetall(k("eng"));
  for (const s of blogSlugs) {
    p.hgetall(k("blog", s));
    p.scard(k("likes", s));
  }
  const r = await p.exec();
  let i = 0;
  const take = () => r[i++];

  const pv = days.map(() => Number(take() ?? 0));
  const uv = days.map(() => Number(take() ?? 0));
  const reads = days.map(() => Number(take() ?? 0));
  const totalPv = Number(take() ?? 0);
  const totalUv = Number(take() ?? 0);
  const eng = (take() ?? {}) as Record<string, unknown>;
  const blogs = blogSlugs.map((slug) => {
    const h = (take() ?? {}) as Record<string, unknown>;
    const likes = Number(take() ?? 0);
    const n = (f: string) => Number(h?.[f] ?? 0);
    return {
      slug,
      reads: n("reads"),
      inline: n("reads_inline"),
      external: n("reads_external"),
      completes: n("completes"),
      likes,
      shares: n("shares"),
      byChannel: Object.fromEntries(SHARE_CHANNELS.map((c) => [c, n(`share_${c}`)])),
    };
  });

  // Unique visitors over a window: union of the daily HyperLogLogs.
  const [uv7, uv30] = await Promise.all([
    redis.pfcount(...(days.slice(-7).map((d) => k("uv", "d", d)) as [string, ...string[]])),
    redis.pfcount(...(days.map((d) => k("uv", "d", d)) as [string, ...string[]])),
  ]);

  const [country, city, referrer, utm, device, browser, os, path, section, click] =
    await Promise.all(
      ["country", "city", "referrer", "utm", "device", "browser", "os", "path", "section", "click"].map(
        (d) => top(d)
      )
    );

  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const engSeconds = Number(eng.seconds ?? 0);
  const engSamples = Number(eng.samples ?? 0);

  return {
    days,
    series: { pv, uv, reads },
    kpi: {
      visitorsToday: uv[uv.length - 1],
      visitors7: uv7,
      visitors30: uv30,
      visitorsTotal: totalUv,
      viewsToday: pv[pv.length - 1],
      views7: sum(pv.slice(-7)),
      views30: sum(pv),
      viewsTotal: totalPv,
      avgEngagement: engSamples ? Math.round(engSeconds / engSamples) : 0,
    },
    top: { country, city, referrer, utm, device, browser, os, path, section, click },
    blogs,
  };
}

export type Dashboard = NonNullable<Awaited<ReturnType<typeof getDashboard>>>;
