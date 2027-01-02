import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { siteUrl } from "@/lib/site-url";

/**
 * The day each page last said something new. Google uses it to decide when to read a page again, for as
 * long as the dates prove true: change one when the page's words, prices or links change, and leave it
 * alone when only the looks do. Projects keep their own date in src/content/projects.ts.
 */
const pages = {
  "": "2026-12-31",
  "/services": "2026-12-30",
  "/work": "2026-12-30",
  "/process": "2026-12-30",
  "/about": "2026-12-30",
  "/faq": "2026-12-30",
  "/contact": "2026-12-30",
  "/book": "2026-12-30",
  "/card": "2027-01-02",
};

/** Every page on the site, for search engines. Project pages are added automatically. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...Object.entries(pages).map(([path, updated]) => ({ url: `${siteUrl}${path}`, lastModified: updated })),
    ...projects.map((p) => ({ url: `${siteUrl}/work/${p.slug}`, lastModified: p.updated })),
  ];
}
