import { projects } from "@/content/projects";
import { smaller } from "@/lib/smaller";

/** What the computer, the library and the globe need to know about a project. */
export type Site = {
  slug: string;
  name: string;
  /** Kind of business, e.g. "Youth ministry software". */
  kind: string;
  year: number;
  /** The live website, or our page about the project if it isn't online. */
  url: string;
  /** The desktop screenshot, and a small copy of it for the library. */
  image: string;
  thumb: string;
  /** The taller screenshot the computer scrolls through, and a smaller copy for phones. */
  tall: string;
  tallSmall: string;
  accent: string;
};

/** Every project with a screenshot, in the order they appear in src/content/projects.ts. */
export const sites: Site[] = projects.flatMap((p) => {
  if (!p.image) return [];
  const tall = p.tallImage ?? p.image;
  return [
    {
      slug: p.slug,
      name: p.name,
      kind: p.client,
      year: p.year,
      url: p.url ?? `/work/${p.slug}`,
      image: p.image,
      thumb: smaller(p.image, 640),
      tall,
      tallSmall: smaller(tall, 800),
      accent: p.accent ?? "#e2be74",
    },
  ];
});
