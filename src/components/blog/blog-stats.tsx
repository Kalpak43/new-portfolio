"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type BlogCounts = { likes: number; shares: number; reads: number; liked: boolean };
export type ShareChannel = "copy" | "x" | "linkedin" | "whatsapp" | "native";

type Ctx = {
  /** False when no database is configured: counts stay local to the page. */
  enabled: boolean;
  get: (slug: string) => BlogCounts;
  toggleLike: (slug: string) => void;
  share: (slug: string, channel: ShareChannel) => void;
};

const EMPTY: BlogCounts = { likes: 0, shares: 0, reads: 0, liked: false };
const BlogStatsContext = createContext<Ctx | null>(null);

export function BlogStatsProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [counts, setCounts] = useState<Record<string, BlogCounts>>({});

  useEffect(() => {
    fetch("/api/blogs")
      .then((r) => r.json())
      .then((d: { enabled: boolean; counts: Record<string, BlogCounts> }) => {
        setEnabled(d.enabled);
        setCounts(d.counts ?? {});
      })
      .catch(() => {});
  }, []);

  const get = useCallback((slug: string) => counts[slug] ?? EMPTY, [counts]);

  const post = useCallback(
    async (slug: string, body: object) => {
      if (!enabled) return;
      try {
        const r = await fetch(`/api/blogs/${slug}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (r.ok) {
          const next = (await r.json()) as BlogCounts;
          setCounts((c) => ({ ...c, [slug]: next }));
        }
      } catch {}
    },
    [enabled]
  );

  const toggleLike = useCallback(
    (slug: string) => {
      const cur = counts[slug] ?? EMPTY;
      const liked = !cur.liked;
      setCounts((c) => ({
        ...c,
        [slug]: { ...cur, liked, likes: Math.max(0, cur.likes + (liked ? 1 : -1)) },
      }));
      void post(slug, { action: liked ? "like" : "unlike" });
    },
    [counts, post]
  );

  const share = useCallback(
    (slug: string, channel: ShareChannel) => {
      setCounts((c) => {
        const cur = c[slug] ?? EMPTY;
        return { ...c, [slug]: { ...cur, shares: cur.shares + 1 } };
      });
      void post(slug, { action: "share", channel });
    },
    [post]
  );

  const value = useMemo(() => ({ enabled, get, toggleLike, share }), [enabled, get, toggleLike, share]);
  return <BlogStatsContext.Provider value={value}>{children}</BlogStatsContext.Provider>;
}

export function useBlogStats() {
  const ctx = useContext(BlogStatsContext);
  if (!ctx) throw new Error("useBlogStats must be used inside BlogStatsProvider");
  return ctx;
}
