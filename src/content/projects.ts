export type Project = {
  title: string;
  description: string;
  thumbnail: string;
  stack: string[];
  /** Live site / package page. Preferred over `github` when present. */
  deploy?: string;
  github?: string;
};

export const projects: Project[] = [
  {
    title: "KeyVi",
    description:
      "Describe a video, get a real MP4: an AI agent writes motion graphics as code and renders them with narration and music. Edit by pointing at a frame, region or span on the timeline.",
    thumbnail: "https://raw.githubusercontent.com/Kalpak43/KeyVi/main/docs/media/keyvi-launch.jpg",
    stack: ["Next.js", "TypeScript", "Python", "Gemini", "PostgreSQL", "Docker"],
    github: "https://github.com/Kalpak43/KeyVi",
  },
  {
    title: "J.A.C.A. — Just Another Chat Application",
    description:
      "An AI chat application on the MERN stack, with LangChain orchestrating AI workflows and the Gemini API for language understanding and generation.",
    thumbnail: "/assets/images/projects/project.webp",
    stack: ["React", "Redux Toolkit", "Node.js", "MongoDB", "LangChain"],
    github: "https://github.com/Kalpak43/chatbot",
    deploy: "https://chatbot-two-gules.vercel.app/",
  },
  {
    title: "react-chartjs-sunburst",
    description:
      "A React component for drawing sunburst charts with Chart.js, published as an npm package.",
    thumbnail: "/assets/images/projects/sunburst.webp",
    stack: ["React", "Chart.js", "Tailwind"],
    github: "https://github.com/Kalpak43/react-chartjs-sunburst",
    deploy: "https://www.npmjs.com/package/react-chartjs-sunburst",
  },
  {
    title: "AI Trip Planner",
    description:
      "Plans trips end to end: suggests areas to visit and places to stay, combining Gemini with Google Maps APIs to build the itinerary.",
    thumbnail: "/assets/images/projects/project-2.webp",
    stack: ["React", "Redux Toolkit", "Node.js", "Firebase"],
    github: "https://github.com/Kalpak43/AI_TRIP_PLANNER",
    deploy: "https://ai-trip-planner-eight-ebon.vercel.app/",
  },
  {
    title: "Sports Connect",
    description:
      "A place for sports enthusiasts to find and connect with each other, built on Next.js and Firebase with daisyUI.",
    thumbnail: "/assets/images/projects/project-3.webp",
    stack: ["Next.js", "Firebase", "daisyUI"],
    github: "https://github.com/Kalpak43/Sports-Site",
  },
  {
    title: "GDSC GHRCE Website",
    description:
      "Landing page for the GDSC GHRCE community, showcasing its events and team.",
    thumbnail: "/assets/images/projects/gdsc1.png",
    stack: ["React", "Tailwind"],
    deploy: "https://gdscghrce.in/",
  },
  {
    title: "HRMS Platform UI",
    description:
      "A UI concept for an HRMS platform, with screens for each module of a typical HR system.",
    thumbnail: "/assets/images/projects/hrms.webp",
    stack: ["React", "Redux", "Tailwind", "Supabase"],
    deploy: "https://hr-clone.vercel.app/",
  },
];

/** The link a project row opens: the live link if there is one, else GitHub. */
export function projectLink(p: Project): { href: string; label: string; kind: "live" | "npm" | "github" } {
  if (p.deploy) {
    const npm = p.deploy.includes("npmjs.com");
    return { href: p.deploy, label: npm ? "npm" : "Live", kind: npm ? "npm" : "live" };
  }
  return { href: p.github!, label: "GitHub", kind: "github" };
}
