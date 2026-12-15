"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/**
 * Forwards share-link visitors. The original referrer host travels along as
 * ?via= so the home page's page view still credits e.g. x.com or linkedin.com.
 */
export default function Redirect({
  to,
  title,
  slug,
  external,
}: {
  to: string;
  title: string;
  slug: string;
  external: boolean;
}) {
  useEffect(() => {
    let via = "";
    try {
      via = document.referrer ? new URL(document.referrer).hostname : "";
    } catch {}
    if (external) {
      track({ type: "blog_open", slug, mode: "external" });
      window.location.replace(to);
      return;
    }
    const url = new URL(to, window.location.origin);
    url.searchParams.set("via", via || "share-link");
    window.location.replace(url.toString());
  }, [to, slug, external]);

  return (
    <main className="min-h-screen grid place-items-center bg-[var(--background-color)] p-6 text-center">
      <p className="text-sm text-gray-600">
        Opening <span className="text-primary-font font-[500]">{title}</span>…{" "}
        <a href={to} className="text-secondary underline">
          Continue
        </a>
      </p>
    </main>
  );
}
