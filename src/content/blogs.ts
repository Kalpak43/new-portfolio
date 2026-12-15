/**
 * Blog registry.
 *
 * - `link` only        → listed, opens the external article in a new tab.
 * - `md`               → read on the site in the reader drawer (no page navigation).
 *     - a file name like "my-post.md" is read from src/content/blogs/
 *     - an http(s) URL (e.g. a GitHub raw link) is fetched and cached for an hour
 * - `link` + `md`      → read on the site; `link` is shown as "Originally published at".
 * - `draft: true`      → only listed in development.
 */
export type Blog = {
  slug: string;
  title: string;
  description: string;
  /** ISO date, e.g. "2025-07-01" */
  publishDate: string;
  tags?: string[];
  link?: string;
  md?: string;
  draft?: boolean;
};

const allBlogs: Blog[] = [
  // {
  //   slug: "in-site-reader-sample",
  //   title: "Sample post: reading blogs right on the site",
  //   description:
  //     "A draft that shows how Markdown posts render in the in-site reader: headings, code, tables and quotes.",
  //   publishDate: "2026-12-05",
  //   tags: ["meta"],
  //   md: "in-site-reader-sample.md",
  //   draft: true,
  // },
  {
    slug: "reusable-carousel-component-in-react",
    title: "Creating a Reusable Carousel Component in React",
    description:
      "Building a barebones carousel component without any external library, ready to be styled for any requirement.",
    publishDate: "2025-07-01",
    tags: ["react", "frontend"],
    link: "https://blogs-by-kalpak.hashnode.dev/creating-a-reusable-carousel-component-in-react",
  },
  {
    slug: "mastering-user-management-in-linux",
    title: "Mastering User Management in Linux",
    description:
      "How multiple users share a single Linux server, and how to create users and hand someone their credentials.",
    publishDate: "2025-04-22",
    tags: ["linux", "devops"],
    link: "https://blogs-by-kalpak.hashnode.dev/mastering-user-management-in-linux",
  },
  {
    slug: "spinning-up-an-ec2-instance",
    title: "A Guide to spinning up an EC2 Instance",
    description:
      "What an EC2 instance is, and how to choose CPU, memory, storage and networking to host your own cloud apps.",
    publishDate: "2025-04-19",
    tags: ["aws", "cloud"],
    link: "https://blogs-by-kalpak.hashnode.dev/a-guide-to-spinning-up-an-ec2-instance",
  },
  {
    slug: "design-a-responsive-website",
    title: "A Guide to Design a responsive website",
    description:
      "Why websites must work on every screen size, and the techniques that make a design truly responsive.",
    publishDate: "2024-03-20",
    tags: ["css", "frontend"],
    link: "https://medium.com/@goshikwarkalpak/a-guide-to-design-a-responsive-website-d271b56aa86f",
  },
];

const showDrafts = process.env.NODE_ENV !== "production";

export const blogs: Blog[] = allBlogs
  .filter((b) => showDrafts || !b.draft)
  .sort((a, b) => b.publishDate.localeCompare(a.publishDate));

export function getBlog(slug: string): Blog | undefined {
  return blogs.find((b) => b.slug === slug);
}

export function isInline(blog: Blog): boolean {
  return Boolean(blog.md);
}

export function formatBlogDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
