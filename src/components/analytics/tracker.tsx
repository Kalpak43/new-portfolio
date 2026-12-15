"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/track";

/**
 * Cookieless first-party analytics: page views, referrers and UTM tags,
 * sections seen, link/button clicks and engaged time. Mounted once in the
 * root layout. Mark any element with data-track="name" to count its clicks.
 */
export default function Tracker() {
  const pathname = usePathname();

  // Page view
  useEffect(() => {
    // /stats is private; /b/<slug> only forwards share links (see app/b).
    if (pathname.startsWith("/stats") || pathname.startsWith("/b/")) return;
    const params = new URLSearchParams(location.search);
    const via = params.get("via");
    if (via) {
      params.delete("via");
      const qs = params.toString();
      history.replaceState(history.state, "", `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`);
    }
    track({
      type: "pageview",
      path: pathname,
      referrer: via ? `https://${via}` : document.referrer || undefined,
      utm: {
        source: params.get("utm_source") ?? params.get("ref") ?? undefined,
        medium: params.get("utm_medium") ?? undefined,
        campaign: params.get("utm_campaign") ?? undefined,
      },
    });
  }, [pathname]);

  // Sections seen (once each per visit)
  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).id;
          if (e.isIntersecting && id && !seen.has(id)) {
            seen.add(id);
            track({ type: "section", id });
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.3 }
    );
    const observe = () =>
      document.querySelectorAll<HTMLElement>("section[id]").forEach((s) => {
        if (!seen.has(s.id)) io.observe(s);
      });
    observe();
    const t = setTimeout(observe, 1500); // sections that mount late
    return () => {
      clearTimeout(t);
      io.disconnect();
    };
  }, [pathname]);

  // Clicks: anything with data-track, plus every link
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-track], a[href]");
      if (!el) return;
      let target = el.dataset.track;
      if (!target && el instanceof HTMLAnchorElement) {
        const href = el.getAttribute("href") ?? "";
        if (href.startsWith("mailto:")) target = "email";
        else if (href.startsWith("tel:")) target = "phone";
        else {
          try {
            const url = new URL(el.href);
            if (url.origin !== location.origin)
              target = `${url.hostname.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}`;
            else if (/\.(pdf|docx?)$/i.test(url.pathname)) target = `file:${url.pathname}`;
            else if (url.hash) target = `nav:${url.hash}`;
          } catch {}
        }
      }
      if (target) track({ type: "click", target });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // Engaged time: only counts while the tab is visible
  useEffect(() => {
    let start = document.visibilityState === "visible" ? Date.now() : 0;
    let pending = 0;
    const flush = () => {
      if (start) {
        pending += (Date.now() - start) / 1000;
        start = 0;
      }
      if (pending >= 1) track({ type: "engagement", seconds: Math.round(pending) });
      pending = 0;
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
      else start = Date.now();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", flush);
    };
  }, []);

  return null;
}
