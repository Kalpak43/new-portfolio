"use client";

/** Client-side event types; the server validates everything again. */
export type ClientEvent =
  | { type: "pageview"; path: string; referrer?: string; utm?: Record<string, string | undefined> }
  | { type: "section"; id: string }
  | { type: "click"; target: string }
  | { type: "blog_open"; slug: string; mode: "inline" | "external" }
  | { type: "blog_complete"; slug: string }
  | { type: "engagement"; seconds: number };

/** Fire-and-forget beacon. Survives page unloads, never throws. */
export function track(event: ClientEvent) {
  try {
    const body = JSON.stringify(event);
    if (navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) return;
    void fetch("/api/track", {
      method: "POST",
      body,
      headers: { "Content-Type": "application/json" },
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
