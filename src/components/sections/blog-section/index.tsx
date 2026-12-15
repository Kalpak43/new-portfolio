"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, type Variants } from "motion/react";
import { FaArrowRight, FaArrowUpRightFromSquare } from "react-icons/fa6";
import Container from "@/components/ui/container";
import { blurFadeIn } from "@/lib/variants";
import { blogs, getBlog, isInline, type Blog } from "@/content/blogs";
import { track } from "@/lib/track";
import { BlogStatsProvider } from "@/components/blog/blog-stats";
import dynamic from "next/dynamic";

// Markdown + syntax highlighting only download when a post is opened.
const BlogReader = dynamic(() => import("@/components/blog/blog-reader"), { ssr: false });

const list: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const row: Variants = {
  hidden: { opacity: 0, y: 16, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    // Drop the filter when done: any filter (even blur(0)) blocks backdrop-blur inside.
    transitionEnd: { filter: "none" },
    transition: { type: "spring", stiffness: 120, damping: 18 },
  },
};

const READER_PARAM = "blog";

function Blogs() {
  const [slug, setSlug] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // Deep links (?blog=slug) and back/forward, without a page navigation.
  useEffect(() => {
    const sync = () => {
      const s = new URLSearchParams(location.search).get(READER_PARAM);
      const b = s ? getBlog(s) : undefined;
      if (b && isInline(b)) {
        setSlug(b.slug);
        setOpen(true);
      } else {
        setOpen(false);
      }
    };
    const initial = new URLSearchParams(location.search).get(READER_PARAM);
    const b = initial ? getBlog(initial) : undefined;
    if (b && isInline(b)) track({ type: "blog_open", slug: b.slug, mode: "inline" });
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const openBlog = useCallback((b: Blog) => {
    setSlug(b.slug);
    setOpen(true);
    track({ type: "blog_open", slug: b.slug, mode: "inline" });
    const url = new URL(location.href);
    url.searchParams.set(READER_PARAM, b.slug);
    url.hash = "";
    history.pushState({ pfBlog: b.slug }, "", url);
  }, []);

  const onOpenChange = useCallback((next: boolean) => {
    if (next) return setOpen(true);
    setOpen(false);
    if (history.state?.pfBlog) {
      history.back();
    } else {
      const url = new URL(location.href);
      url.searchParams.delete(READER_PARAM);
      history.replaceState(null, "", url);
    }
  }, []);

  const active = slug ? getBlog(slug) ?? null : null;

  return (
    <BlogStatsProvider>
      <section id="blogs" className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-8">
        <Container className="col-span-full space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <motion.div
              variants={blurFadeIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
            >
              <h2 className="text-4xl font-[500] text-primary-font">Blogs</h2>
            </motion.div>
          </div>

          <motion.ol
            variants={list}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="relative -mx-2 md:-mx-4"
          >
            {blogs.map((blog, i) => (
              <motion.li key={blog.slug} variants={row} className="group relative">
                {i > 0 && (
                  <div
                    aria-hidden
                    className="absolute top-0 inset-x-3 md:inset-x-4 h-px bg-gradient-to-r from-secondary/20 via-secondary/10 to-transparent"
                  />
                )}
                <BlogRow blog={blog} onOpen={openBlog} />
              </motion.li>
            ))}
          </motion.ol>
        </Container>
      </section>

      {active && <BlogReader blog={active} open={open} onOpenChange={onOpenChange} />}
    </BlogStatsProvider>
  );
}

function BlogRow({ blog, onOpen }: { blog: Blog; onOpen: (b: Blog) => void }) {
  const inline = isInline(blog);
  const Arrow = inline ? FaArrowRight : FaArrowUpRightFromSquare;
  const className =
    "relative flex w-full items-center justify-between gap-4 rounded-2xl px-3 md:px-4 py-4 text-left transition-all duration-300 hover:bg-white/40 hover:shadow-[0px_0px_1px_rgba(0,0,0,0.2),0px_4px_20px_rgba(0,78,146,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer";
  const content = (
    <>
      <span className="text-base md:text-lg font-[400] leading-snug text-primary-font bg-gradient-to-r from-primary to-secondary bg-clip-text transition-colors duration-300 group-hover:text-transparent">
        {blog.title}
      </span>
      <Arrow
        aria-hidden
        className={
          "shrink-0 text-secondary opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 " +
          (inline ? "" : "text-sm")
        }
      />
    </>
  );

  return inline ? (
    <button type="button" onClick={() => onOpen(blog)} className={className}>
      {content}
    </button>
  ) : (
    <a
      href={blog.link}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track({ type: "blog_open", slug: blog.slug, mode: "external" })}
      className={className}
    >
      {content}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export default Blogs;
