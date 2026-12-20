import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { siteUrl } from "@/lib/site-url";

/** Every page on the site, for search engines. Project pages are added automatically. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/services", priority: 0.9 },
    { path: "/work", priority: 0.9 },
    { path: "/contact", priority: 0.8 },
    { path: "/book", priority: 0.8 },
    { path: "/about", priority: 0.7 },
    { path: "/process", priority: 0.7 },
    { path: "/faq", priority: 0.7 },
    ...projects.map((p) => ({ path: `/work/${p.slug}`, priority: 0.6 })),
  ];
  return pages.map(({ path, priority }) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "monthly",
    priority,
  }));
}
