import type { MetadataRoute } from "next";
import { RESUME_PATH, SITE_URL } from "@/lib/site";

/** Only real, indexable URLs: the one-page site and the résumé. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}${RESUME_PATH}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];
}
