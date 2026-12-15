"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";
import { LuArrowUpRight, LuChevronDown } from "react-icons/lu";
import { SiChartdotjs, SiDaisyui } from "react-icons/si";
import Container from "@/components/ui/container";
import { blurFadeIn } from "@/lib/variants";
import { cn } from "@/lib/utils";
import { projectLink, projects, type Project } from "@/content/projects";

const list: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const rowIn: Variants = {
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

const CARD_W = 340;
const CARD_H = 210; // screenshot card height, used to keep it on screen

function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "200px" });
  const [active, setActive] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  // Cursor-following preview: smooth, overdamped follow (no overshoot, no tilt).
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 300, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 300, damping: 40, mass: 0.5 });
  const left = useTransform(sx, (v) =>
    typeof window !== "undefined" && v + 36 + CARD_W > window.innerWidth ? v - CARD_W - 36 : v + 36
  );
  const top = useTransform(sy, (v) =>
    typeof window === "undefined" ? v : Math.min(Math.max(v - CARD_H / 2, 12), window.innerHeight - CARD_H - 12)
  );

  const place = (cx: number, cy: number, jump: boolean) => {
    x.set(cx);
    y.set(cy);
    if (jump) {
      sx.jump(cx);
      sy.jump(cy);
    }
  };

  return (
    <section ref={sectionRef} id="projects" className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-8">
      <Container className="col-span-full space-y-6">
        <motion.h2
          variants={blurFadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="text-4xl font-[500] text-primary-font"
        >
          Projects
        </motion.h2>

        <motion.ol
          variants={list}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="group/list relative -mx-2 md:-mx-4"
          onPointerEnter={(e) => e.pointerType === "mouse" && place(e.clientX, e.clientY, active === null)}
          onPointerMove={(e) => e.pointerType === "mouse" && place(e.clientX, e.clientY, false)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        >
          {projects.map((p, i) => (
            <motion.li key={p.title} variants={rowIn} className="relative">
              {i > 0 && (
                <div
                  aria-hidden
                  className="absolute top-0 inset-x-3 md:inset-x-4 h-px bg-gradient-to-r from-secondary/20 via-secondary/10 to-transparent"
                />
              )}
              <ProjectRow
                project={p}
                index={i}
                active={active === i}
                expanded={expanded === i}
                onHover={() => setActive(i)}
                onFocusRow={(el) => {
                  const r = el.getBoundingClientRect();
                  place(r.right - CARD_W - 120, r.top + r.height / 2, active === null);
                  setActive(i);
                }}
                onBlurRow={() => setActive(null)}
                onToggle={() => setExpanded((e) => (e === i ? null : i))}
              />
            </motion.li>
          ))}
        </motion.ol>
      </Container>

      {/* Floating preview (mouse and keyboard only) */}
      {inView && (
        <motion.div
          aria-hidden
          style={{ left, top }}
          initial={false}
          animate={{ opacity: active === null ? 0 : 1, scale: active === null ? 0.97 : 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="pointer-events-none fixed z-40 hidden pointer-fine:block"
        >
          <div
            className="rounded-2xl border border-white/60 bg-white/70 p-2 shadow-[0_20px_50px_-12px_rgba(0,4,40,0.35)] backdrop-blur-xl"
            style={{ width: CARD_W }}
          >
            {/* Screenshots stacked like a slot reel: rows above wipe up, rows below wipe down. */}
            <div className="relative aspect-video overflow-hidden rounded-xl bg-secondary/10">
              {projects.map((p, i) => {
                const state = active === null ? "below" : i === active ? "shown" : i < active ? "above" : "below";
                return (
                  <motion.div
                    key={p.title}
                    className="absolute inset-0"
                    initial={false}
                    animate={{
                      clipPath:
                        state === "shown"
                          ? "inset(0% 0% 0% 0%)"
                          : state === "above"
                            ? "inset(0% 0% 100% 0%)"
                            : "inset(100% 0% 0% 0%)",
                    }}
                    transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
                  >
                    <motion.div
                      className="absolute inset-0"
                      initial={false}
                      animate={{ scale: state === "shown" ? 1 : 1.04 }}
                      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Image
                        src={p.thumbnail}
                        alt=""
                        fill
                        sizes={`${CARD_W}px`}
                        loading="eager"
                        className="object-cover object-top"
                      />
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}

/** Logos for the stack names in content/projects.ts. */
const STACK_ICONS: Record<string, string | React.ReactNode> = {
  React: "/assets/icons/react.svg",
  "Redux Toolkit": "/assets/icons/redux.svg",
  Redux: "/assets/icons/redux.svg",
  "Node.js": "/assets/icons/nodejs.svg",
  MongoDB: "/assets/icons/mongodb.svg",
  LangChain: "/assets/icons/langchain.svg",
  Tailwind: "/assets/icons/tailwindcss.svg",
  Firebase: "/assets/icons/firebase.svg",
  "Next.js": "/assets/icons/nextjs.svg",
  Supabase: "/assets/icons/supabase.svg",
  TypeScript: "/assets/icons/typescript.svg",
  Docker: "/assets/icons/docker.svg",
  Python: "/assets/icons/python.svg",
  PostgreSQL: "/assets/icons/postgresql.svg",
  Gemini: "/assets/icons/gemini.svg",
  "Chart.js": <SiChartdotjs className="size-full text-[#FF6384]" />,
  daisyUI: <SiDaisyui className="size-full text-[#5A0EF8]" />,
};

/** The overlapping logo bubbles from the old project cards; they fan out on row hover. */
function StackBadges({ stack }: { stack: string[] }) {
  return (
    <div className="mt-2 md:mt-0 flex shrink-0 items-center">
      <span className="sr-only">Built with {stack.join(", ")}</span>
      {stack.map((name, i) => {
        const icon = STACK_ICONS[name];
        return (
          <span
            key={name}
            aria-hidden
            title={name}
            className={cn(
              "relative grid size-7 place-items-center rounded-full border border-secondary/30 bg-[#e6edf1] p-1.5 shadow-[0px_0px_1px_rgba(0,0,0,0.36),0px_0px_4px_rgba(44,44,44,0.21)]",
              "transition-[margin] duration-300",
              i !== stack.length - 1 && "-mr-1.5 group-hover/row:mr-1 group-focus-within/row:mr-1"
            )}
          >
            {typeof icon === "string" ? (
              <Image src={icon} alt="" width={16} height={16} className="size-full object-contain" />
            ) : icon ? (
              icon
            ) : (
              <span className="text-[9px] font-[500] text-secondary">{name[0]}</span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function ProjectRow({
  project,
  index,
  active,
  expanded,
  onHover,
  onFocusRow,
  onBlurRow,
  onToggle,
}: {
  project: Project;
  index: number;
  active: boolean;
  expanded: boolean;
  onHover: () => void;
  onFocusRow: (el: HTMLElement) => void;
  onBlurRow: () => void;
  onToggle: () => void;
}) {
  const { href, label } = projectLink(project);
  const panelId = `project-preview-${index}`;

  return (
    <div
      className={cn(
        "group/row relative transition-opacity duration-300",
        "pointer-fine:group-hover/list:opacity-45 pointer-fine:hover:opacity-100",
        active && "opacity-100!"
      )}
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover()}
    >
      <div className="relative flex items-center gap-3 md:gap-5 rounded-2xl px-3 md:px-4 py-4 transition-all duration-300 group-hover/row:bg-white/40 group-hover/row:shadow-[0px_0px_1px_rgba(0,0,0,0.2),0px_4px_20px_rgba(0,78,146,0.08)]">
        <div className="min-w-0 flex-1 md:flex md:items-center md:justify-between md:gap-6">
          <div className="min-w-0">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            data-track={`project:${project.title}`}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && onFocusRow(e.currentTarget)}
            onBlur={onBlurRow}
            className="block text-base md:text-lg font-[400] leading-snug text-primary-font bg-gradient-to-r from-primary to-secondary bg-clip-text transition-all duration-300 group-hover/row:text-transparent focus:outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            {project.title}
            <span className="sr-only"> ({label}, opens in a new tab)</span>
          </a>
          <p className="mt-1 text-sm leading-relaxed text-gray-600 line-clamp-2 md:line-clamp-1">
            {project.description}
          </p>
          </div>
          <StackBadges stack={project.stack} />
        </div>

        <LuArrowUpRight
          aria-hidden
          className="size-4 shrink-0 text-secondary transition-all duration-300 pointer-fine:opacity-0 pointer-fine:-translate-x-1 pointer-fine:translate-y-1 group-hover/row:opacity-100 group-hover/row:translate-x-0 group-hover/row:translate-y-0 group-focus-within/row:opacity-100"
        />

        {/* Touch screens: no hover, so the preview expands inline */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={`${expanded ? "Hide" : "Show"} preview of ${project.title}`}
          className="relative z-10 hidden pointer-coarse:inline-flex size-8 shrink-0 items-center justify-center rounded-full text-secondary hover:bg-secondary/10"
        >
          <LuChevronDown className={cn("size-4 transition-transform duration-300", expanded && "rotate-180")} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden pointer-fine:hidden"
          >
            <div className="space-y-3 px-3 pb-4">
              <motion.div
                initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
                animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
                className="relative aspect-video overflow-hidden rounded-xl bg-secondary/10"
              >
                <Image src={project.thumbnail} alt={`${project.title} screenshot`} fill sizes="100vw" className="object-cover object-top" />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Projects;
