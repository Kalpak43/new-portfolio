/**
 * The site's canonical address. Used for metadata (social previews, canonical
 * link), the sitemap and robots.txt. Override with NEXT_PUBLIC_SITE_URL, e.g.
 * for a staging deployment.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://kalpak.fyi").replace(/\/+$/, "");

/** The résumé, served from S3 through the /media rewrite. */
export const RESUME_PATH = "/media/Kalpak_Goshikwar_FullStack.pdf";
