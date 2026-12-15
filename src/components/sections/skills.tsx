"use client";

import Container from "@/components/ui/container";
import Image from "next/image";
import { motion, type Variants } from "motion/react";
import { blurFadeIn } from "@/lib/variants";

const skills = {
  frontend: [
    {
      name: "HTML",
      logo: "/assets/icons/html.svg",
    },
    {
      name: "CSS",
      logo: "/assets/icons/css.svg",
    },
    {
      name: "JavaScript",
      logo: "/assets/icons/javascript.svg",
    },
    {
      name: "TypeScript",
      logo: "/assets/icons/typescript.svg",
    },
    {
      name: "React",
      logo: "/assets/icons/react.svg",
    },
    {
      name: "Next.js",
      logo: "/assets/icons/nextjs.svg",
    },
    {
      name: "Tailwind CSS",
      logo: "/assets/icons/tailwindcss.svg",
    },
    {
      name: "Redux Toolkit",
      logo: "/assets/icons/redux.svg",
    },
    {
      name: "Recoil.js",
      logo: "/assets/icons/recoil.svg",
    },
    {
      name: "Material UI",
      logo: "/assets/icons/material.svg",
    },
  ],
  backend: [
    {
      name: "Firebase",
      logo: "/assets/icons/firebase.svg",
    },
    {
      name: "Supabase",
      logo: "/assets/icons/supabase.svg",
    },
    {
      name: "Node.js",
      logo: "/assets/icons/nodejs.svg",
    },
    {
      name: "Python",
      logo: "/assets/icons/python.svg",
    },
    {
      name: "Express.js",
      logo: "/assets/icons/express.svg",
    },
    {
      name: "LangChain",
      logo: "/assets/icons/langchain.svg",
    },
    {
      name: "Gemini",
      logo: "/assets/icons/gemini.svg",
    },
  ],
  databases: [
    {
      name: "MongoDB",
      logo: "/assets/icons/mongodb.svg",
    },
    {
      name: "PostgreSQL",
      logo: "/assets/icons/postgresql.svg",
    },
    {
      name: "Qdrant",
      logo: "/assets/icons/qdrant.svg",
    },
    {
      name: "Chroma",
      logo: "/assets/icons/chroma.webp",
    },
  ],
  tools: [
    {
      name: "Docker",
      logo: "/assets/icons/docker.svg",
    },
    {
      name: "VS Code",
      logo: "/assets/icons/vs-code.svg",
    },
    {
      name: "Git",
      logo: "/assets/icons/git.svg",
    },
    {
      name: "GitHub",
      logo: "/assets/icons/github.svg",
    },
    {
      name: "Figma",
      logo: "/assets/icons/figma.svg",
    },
  ],
};

/** One board, no categories. */
const allSkills = [...skills.frontend, ...skills.backend, ...skills.databases, ...skills.tools];

/* Pin-board layout: a staggered grid (odd rows shifted half a column) so badges
   line up diagonally, each with a small fixed tilt and nudge, like pins on a wall. */
const TILTS = [-8, 6, -3, 9, -6, 4, -10, 7, -2, 5, -7, 3, 8];
const NUDGES = [
  [0.12, -0.1], [-0.1, 0.08], [0.14, 0.04], [-0.06, -0.12], [0.1, 0.12],
  [-0.14, 0.0], [0.06, 0.1], [-0.1, -0.06], [0.12, -0.1], [0.0, 0.12], [-0.08, 0.06],
];

/** Positions as fractions of the board's width; `ratio` is height / width. */
function pinLayout(n: number, cols: number) {
  const rows: number[] = [];
  for (let left = n, r = 0; left > 0; r++) {
    const cap = r % 2 === 0 ? cols : cols - 1;
    rows.push(Math.min(cap, left));
    left -= cap;
  }
  const cell = 1 / cols;
  const rowGap = cell * 0.9;
  const ratio = rows.length * rowGap + cell * 0.1;
  const pins: { x: number; y: number }[] = [];
  rows.forEach((count, r) => {
    const cap = r % 2 === 0 ? cols : cols - 1;
    // Odd rows sit half a column in (the diagonal); a short last row is centred.
    const shift = (r % 2 === 1 ? cell / 2 : 0) + ((cap - count) * cell) / 2;
    for (let c = 0; c < count; c++) {
      const [nx, ny] = NUDGES[pins.length % NUDGES.length];
      pins.push({
        x: shift + (c + 0.5) * cell + nx * cell * 0.6,
        y: (r + 0.5) * rowGap + cell * 0.05 + ny * cell * 0.6,
      });
    }
  });
  return { pins, ratio, size: cell * 0.74 };
}

const BOARDS = [
  { cols: 14, className: "hidden lg:block" },
  { cols: 9, className: "hidden sm:block lg:hidden" },
  { cols: 6, className: "sm:hidden" },
];

const list: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.035, delayChildren: 0.1 } },
};

const badgeIn: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 260, damping: 24 } },
};

function PinBoard({ cols, className }: { cols: number; className: string }) {
  const { pins, ratio, size } = pinLayout(allSkills.length, cols);
  return (
    <motion.ul
      variants={list}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className={`relative w-full ${className}`}
      style={{ paddingTop: `${ratio * 100}%` }}
    >
      {allSkills.map((skill, i) => {
        const pin = pins[i];
        return (
          <li
            key={skill.name}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${pin.x * 100}%`, top: `${(pin.y / ratio) * 100}%`, width: `${size * 100}%` }}
          >
            <motion.div variants={badgeIn}>
              <div
                title={skill.name}
                style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}
                className="aspect-square w-full rounded-full border border-secondary/40 bg-primary/10 p-[20%] shadow-[0px_0px_2px_rgba(0,0,0,0.36),0px_0px_6px_rgba(44,44,44,0.21)] backdrop-blur-md transition-[rotate,translate,scale,box-shadow] duration-300 hover:rotate-0! hover:-translate-y-1 hover:scale-105 hover:shadow-[0px_0px_2px_rgba(0,0,0,0.36),0px_8px_16px_rgba(0,78,146,0.25)]"
              >
                <Image src={skill.logo} alt={skill.name} width={64} height={64} className="size-full object-contain" />
              </div>
            </motion.div>
          </li>
        );
      })}
    </motion.ul>
  );
}

function Skills() {
  return (
    <section id="skills" className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-8">
      <Container className="col-span-full space-y-6">
        <motion.h2
          variants={blurFadeIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="text-4xl font-[500] text-primary-font"
        >
          Skills
        </motion.h2>
        {/* Same badges, reflowed per screen width (only one board is shown). */}
        {BOARDS.map((b) => (
          <PinBoard key={b.cols} cols={b.cols} className={b.className} />
        ))}
      </Container>
    </section>
  );
}

export default Skills;
