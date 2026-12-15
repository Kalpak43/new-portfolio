"use client";

import { motion, type Variants } from "motion/react";
import Container from "@/components/ui/container";
import { blurFadeIn } from "@/lib/variants";
import { cn } from "@/lib/utils";

type Role = {
  title: string;
  company: string;
  period: string;
  current?: boolean;
};

/** Oldest first, so the timeline reads left to right up to today. */
const roles: Role[] = [
  {
    title: "Full-Stack Developer Intern",
    company: "Alhansat Solutions",
    period: "Sep 2023 – Oct 2023",
  },
  {
    title: "Web Developer Intern",
    company: "GBJ Buzz Pvt. Ltd.",
    period: "Mar 2024 – Aug 2024",
  },
  {
    title: "Full Stack Developer Intern",
    company: "Wiingy Pvt. Ltd.",
    period: "Aug 2025 – Jan 2026",
  },
  {
    title: "Frontend Developer",
    company: "Wiingy Pvt. Ltd.",
    period: "Feb 2026 – Present",
    current: true,
  },
];

const list: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const itemIn: Variants = {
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

function Experience() {
  return (
    <section id="experience" className="grid grid-cols-1">
      <Container className="space-y-8">
        <motion.h2
          variants={blurFadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="text-4xl font-[500] text-primary-font"
        >
          Experience
        </motion.h2>

        {/* Horizontal (oldest → newest) on large screens; vertical below, newest on top. */}
        <motion.ol
          variants={list}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="relative flex flex-col-reverse gap-2 lg:grid lg:grid-cols-4 lg:gap-4"
        >
          {/* The rail */}
          <motion.div
            aria-hidden
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.6 } } }}
            className="absolute left-[5px] top-3 bottom-3 w-[3px] rounded-full bg-gradient-to-t from-primary/30 to-primary lg:left-3 lg:right-3 lg:top-[5px] lg:bottom-auto lg:h-[3px] lg:w-auto lg:bg-gradient-to-r"
          />
          {roles.map((role) => (
            <motion.li key={`${role.company}-${role.period}`} variants={itemIn} className="group relative pl-7 lg:pl-0 lg:pt-8">
              {/* Dot on the rail */}
              <span
                aria-hidden
                className={cn(
                  "absolute left-0 top-4 size-[13px] rounded-full border-2 border-primary shadow-[0px_0px_2px_rgba(0,0,0,0.56),0px_0px_6px_rgba(44,44,44,0.61)] transition-shadow duration-300 group-hover:ring-4 group-hover:ring-secondary/15 lg:left-3 lg:top-0",
                  role.current ? "bg-gradient-to-br from-secondary to-[var(--gradient-color-4)]" : "bg-secondary"
                )}
              />
              <div className="h-full rounded-2xl px-3 py-3 transition-all duration-300 group-hover:bg-white/40 group-hover:shadow-[0px_0px_1px_rgba(0,0,0,0.2),0px_4px_20px_rgba(0,78,146,0.08)]">
                <p className="text-xs font-[500] text-gray-700 font-[family-name:var(--font-ibm-mono)]">{role.period}</p>
                <h3 className="mt-1.5 font-[500] leading-snug text-primary-font bg-gradient-to-r from-primary to-secondary bg-clip-text transition-colors duration-300 group-hover:text-transparent">
                  {role.title}
                </h3>
                <p className="text-sm text-gray-600">{role.company}</p>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </Container>
    </section>
  );
}

export default Experience;
