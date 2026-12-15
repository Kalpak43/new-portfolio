"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { FaLinkedin, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { LuCheck, LuHeart, LuLink, LuShare2 } from "react-icons/lu";

/** Like and share share one outline icon set, size and stroke so they read as a pair. */
const actionIcon = "size-[15px] shrink-0 stroke-[2.25]";
import { cn } from "@/lib/utils";
import type { Blog } from "@/content/blogs";
import { useBlogStats, type ShareChannel } from "./blog-stats";

const nf = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const pill =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs text-gray-600 transition-colors duration-200 hover:bg-secondary/10 hover:text-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer";

function Count({ n }: { n: number }) {
  return (
    <span className="relative inline-flex min-w-[1ch] overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={n}
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -8, opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {nf.format(n)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function LikeButton({ slug, className }: { slug: string; className?: string }) {
  const { get, toggleLike } = useBlogStats();
  const { likes, liked } = get(slug);
  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      onClick={() => toggleLike(slug)}
      className={cn(pill, liked && "text-rose-500 hover:text-rose-500 hover:bg-rose-500/10", className)}
    >
      <motion.span
        key={String(liked)}
        initial={liked ? { scale: 0.4 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 12 }}
        className="inline-flex"
      >
        <LuHeart aria-hidden className={cn(actionIcon, liked && "fill-current")} />
      </motion.span>
      <Count n={likes} />
    </button>
  );
}

/** Clipboard API with a fallback for browsers/contexts that block it. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {}
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand("copy");
  ta.remove();
  if (!ok) throw new Error("Copy failed");
}

export function shareUrl(blog: Blog) {
  return `${window.location.origin}/b/${blog.slug}`;
}

export function ShareButton({ blog, className }: { blog: Blog; className?: string }) {
  const { get, share } = useBlogStats();
  const { shares } = get(blog.slug);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const run = async (channel: ShareChannel) => {
    const url = shareUrl(blog);
    const text = `${blog.title} by Kalpak Goshikwar`;
    try {
      if (channel === "copy") {
        await copyText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
        share(blog.slug, channel);
        return; // keep the popover open to show "Copied"
      }
      if (channel === "native") {
        await navigator.share({ title: blog.title, text, url });
      } else {
        const targets: Record<string, string> = {
          x: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
          linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
          whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
        };
        window.open(targets[channel], "_blank", "noopener,noreferrer,width=640,height=640");
      }
      share(blog.slug, channel);
    } catch {
      // share sheet dismissed: not a share
    }
    setOpen(false);
  };

  const canNativeShare = typeof navigator !== "undefined" && "share" in navigator;
  const options: { channel: ShareChannel; label: string; icon: React.ReactNode }[] = [
    { channel: "copy", label: copied ? "Copied!" : "Copy link", icon: copied ? <LuCheck /> : <LuLink /> },
    { channel: "x", label: "Share on X", icon: <FaXTwitter /> },
    { channel: "linkedin", label: "Share on LinkedIn", icon: <FaLinkedin /> },
    { channel: "whatsapp", label: "Send on WhatsApp", icon: <FaWhatsapp /> },
    ...(canNativeShare
      ? [{ channel: "native" as const, label: "More options…", icon: <LuShare2 /> }]
      : []),
  ];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger aria-label="Share" className={cn(pill, "h-auto border-0 bg-transparent font-normal", className)}>
        <LuShare2 aria-hidden className={actionIcon} />
        <Count n={shares} />
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={8}
        aria-label={`Share “${blog.title}”`}
        className="z-[60] min-w-48 gap-0 rounded-2xl border border-white/60 bg-white/80 p-1.5 text-sm text-base-font shadow-container backdrop-blur-xl"
      >
        <ul className="flex flex-col">
          {options.map((o) => (
            <li key={o.channel}>
              <button
                type="button"
                onClick={() => run(o.channel)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-secondary/10 hover:text-secondary focus:outline-none focus-visible:bg-secondary/10"
              >
                <span className="text-base text-secondary">{o.icon}</span>
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
