import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogs, getBlog } from "@/content/blogs";
import Redirect from "./redirect";

/**
 * Share landing URL (/b/<slug>). Gives link previews the post's own title and
 * description, then sends people to the home page with the reader open.
 */
export function generateStaticParams() {
  return blogs.map((b) => ({ slug: b.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const blog = getBlog((await params).slug);
  if (!blog) return {};
  const title = `${blog.title} · Kalpak Goshikwar`;
  return {
    title,
    description: blog.description,
    openGraph: { title, description: blog.description, type: "article" },
    twitter: { card: "summary_large_image", title, description: blog.description },
    robots: { index: false, follow: true },
  };
}

export default async function BlogShare({ params }: Props) {
  const blog = getBlog((await params).slug);
  if (!blog) notFound();
  const target = blog.md ? `/?blog=${blog.slug}` : blog.link!;
  return <Redirect to={target} title={blog.title} slug={blog.slug} external={!blog.md} />;
}
