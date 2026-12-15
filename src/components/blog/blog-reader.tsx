"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeHighlight from "rehype-highlight";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerTitle,
} from "@ui-sdk/react/drawer";
import { FaArrowUpRightFromSquare, FaXmark } from "react-icons/fa6";
import type { Blog } from "@/content/blogs";
import { track } from "@/lib/track";
import { LikeButton, ShareButton } from "./blog-actions";

type Loaded = { slug: string; markdown: string } | { slug: string; error: string };

const cache = new Map<string, Loaded>();

function useMarkdown(blog: Blog | null) {
  const [state, setState] = useState<Loaded | null>(null);
  useEffect(() => {
    if (!blog) return;
    const hit = cache.get(blog.slug);
    if (hit) return setState(hit);
    setState(null);
    let alive = true;
    fetch(`/api/blogs/${blog.slug}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "Could not load this post");
        return { slug: blog.slug, markdown: stripLeadingTitle(d.markdown) };
      })
      .catch((e: Error) => ({ slug: blog.slug, error: e.message }))
      .then((res) => {
        if (!("error" in res)) cache.set(blog.slug, res);
        if (alive) setState(res);
      });
    return () => {
      alive = false;
    };
  }, [blog]);
  return state && blog && state.slug === blog.slug ? state : null;
}

/** The reader shows the title itself, so drop a duplicate leading "# Title". */
function stripLeadingTitle(md: string) {
  return md.replace(/^\s*#\s+.+\n+/, "");
}

const hostName = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** Phones get a swipeable sheet; everything wider gets a full-height page. */
function useIsMobile() {
  const query = "(max-width: 767.98px)";
  const [mobile, setMobile] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMobile(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return mobile;
}

/* Warm "paper" palette: easier on the eyes for long reads than the site's blue tint. */
const paper =
  "bg-[#fbf6ea] text-[#2b2720] border-[#ece2cc] shadow-[0_10px_60px_rgba(40,30,10,0.25)]";

type PartComponent = ComponentType<{ className?: string; children?: ReactNode; "aria-label"?: string }>;
type Parts = { Close: PartComponent; Title: PartComponent; Description: PartComponent };

export default function BlogReader({
  blog,
  open,
  onOpenChange,
}: {
  blog: Blog | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const mobile = useIsMobile();
  const data = useMarkdown(open ? blog : null) ?? (blog ? cache.get(blog.slug) ?? null : null);

  // Portal to <body>: keeps the overlay out of the page's layout (e.g. space-y margins).
  return createPortal(
    mobile ? (
      <Drawer
        open={open}
        onOpenChange={(o) => onOpenChange(o)}
        side="bottom"
        snapPoints={[0.75, 1]}
        defaultSnapPoint={0.75}
      >
        <DrawerBackdrop className="m-0 bg-[#2b2720]/30" />
        <DrawerContent
          className={`h-dvh max-h-dvh w-full max-w-none gap-0 p-0 overflow-clip rounded-t-[1.75rem] border-x-0 border-b-0 border-t ${paper}`}
        >
          <DrawerHandle
            aria-label="Resize"
            className="mx-auto mt-2 mb-0 h-1.5 w-12 shrink-0 rounded-full border-0 bg-[#d9ccb0] p-0"
          />
          {blog && (
            <ReaderBody
              blog={blog}
              data={data}
              open={open}
              parts={{ Close: DrawerClose, Title: DrawerTitle, Description: DrawerDescription }}
            />
          )}
        </DrawerContent>
      </Drawer>
    ) : (
      <Dialog open={open} onOpenChange={(o) => onOpenChange(o)}>
        <DialogBackdrop className="m-0 bg-[#2b2720]/30 backdrop-blur-sm" />
        <DialogContent
          className={`my-0 h-dvh max-h-dvh w-[min(820px,100%)] gap-0 p-0 overflow-clip rounded-none border-x border-y-0 animate-[reader-in_0.4s_cubic-bezier(0.2,0.8,0.2,1)] ${paper}`}
        >
          {blog && (
            <ReaderBody
              blog={blog}
              data={data}
              open={open}
              parts={{ Close: DialogClose, Title: DialogTitle, Description: DialogDescription }}
            />
          )}
        </DialogContent>
      </Dialog>
    ),
    document.body
  );
}

function ReaderBody({
  blog,
  data,
  open,
  parts: { Close, Title, Description },
}: {
  blog: Blog;
  data: Loaded | null;
  open: boolean;
  parts: Parts;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const completed = useRef<string | null>(null);

  useEffect(() => {
    if (open) scrollRef.current?.scrollTo({ top: 0 });
  }, [blog.slug, open]);

  // Counts a read as finished near the end; no visible progress bar.
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el || completed.current === blog.slug || !data || "error" in data) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0 || el.scrollTop / max > 0.9) {
      completed.current = blog.slug;
      track({ type: "blog_complete", slug: blog.slug });
    }
  };

  return (
    <>
      {/* Top bar */}
      <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-[#ece2cc] px-4 md:px-6 py-2.5 md:py-3 bg-[#fbf6ea]/90 backdrop-blur-xl">
        <Close
          aria-label="Close"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border-0 bg-transparent p-0 text-[#6b5d43] transition-colors hover:bg-[#efe5cf] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9b48a]"
        >
          <FaXmark aria-hidden />
        </Close>
        <div className="flex items-center gap-1">
          <LikeButton slug={blog.slug} />
          <ShareButton blog={blog} />
        </div>
      </div>

      <div ref={scrollRef} onScroll={onScroll} className="flex-1 overflow-y-auto overscroll-contain">
        <article className="mx-auto max-w-[680px] px-5 md:px-10 pt-8 md:pt-12 pb-16">
          <header className="space-y-3 pb-8 mb-8 border-b border-[#e3d6b9]">
            <Title className="m-0 text-3xl md:text-4xl font-[400] leading-tight text-[#1f1b15]">
              {blog.title}
            </Title>
            <Description className="m-0 text-base text-[#6b6150]">{blog.description}</Description>
            {blog.link && (
              <a
                href={blog.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#8a6d2f] hover:underline"
              >
                Originally published on {hostName(blog.link)} <FaArrowUpRightFromSquare aria-hidden />
              </a>
            )}
          </header>

          {!data ? (
            <div className="space-y-4 animate-pulse" aria-label="Loading post">
              {[92, 100, 84, 96, 60, 100, 88, 72].map((w, i) => (
                <div key={i} className="h-3.5 rounded-full bg-[#efe5cf]" style={{ width: `${w}%` }} />
              ))}
            </div>
          ) : "error" in data ? (
            <div className="rounded-2xl border border-[#e3d6b9] bg-[#fffdf7] p-6 text-sm text-[#6b6150] space-y-2">
              <p>{data.error}.</p>
              {blog.link && (
                <a href={blog.link} target="_blank" rel="noopener noreferrer" className="text-[#8a6d2f] underline">
                  Read it on {hostName(blog.link)} instead
                </a>
              )}
            </div>
          ) : (
            <div className="prose prose-stone max-w-none prose-p:text-[#3a342a] prose-li:text-[#3a342a] prose-headings:font-[500] prose-headings:text-[#1f1b15] prose-headings:scroll-mt-6 prose-a:text-[#8a5a12] prose-a:underline-offset-2 prose-strong:text-[#1f1b15] prose-code:before:content-none prose-code:after:content-none prose-code:rounded-md prose-code:bg-[#f1e7d0] prose-code:px-1.5 prose-code:py-0.5 prose-code:font-normal prose-code:text-[#5b4521] prose-pre:rounded-2xl prose-pre:border prose-pre:border-[#e8dcc2] prose-pre:bg-[#fffdf7] prose-pre:text-[13px] prose-pre:text-[#24292e] prose-blockquote:border-l-[#d4b77a] prose-blockquote:text-[#6b6150] prose-img:rounded-2xl prose-th:text-[#1f1b15] prose-hr:border-[#e3d6b9] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[#24292e]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeSlug, [rehypeHighlight, { detect: true, ignoreMissing: true }]]}
                components={{
                  a: ({ href, children, ...props }) => {
                    const external = href?.startsWith("http");
                    return (
                      <a href={href} {...props} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {children}
                      </a>
                    );
                  },
                }}
              >
                {data.markdown}
              </ReactMarkdown>
            </div>
          )}

          {data && !("error" in data) && (
            <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e8dcc2] bg-[#f6eedb] px-5 py-4">
              <p className="text-sm text-[#6b6150]">Enjoyed this post?</p>
              <div className="flex items-center gap-1">
                <LikeButton slug={blog.slug} />
                <ShareButton blog={blog} />
              </div>
            </footer>
          )}
        </article>
      </div>
    </>
  );
}
