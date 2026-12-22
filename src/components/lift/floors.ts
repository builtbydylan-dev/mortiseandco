import { projects } from "@/content/projects";
import { bookingHref, site } from "@/content/site";

/** A page of the site. */
export type Place = { name: string; href: string };

/** The floors the lift stops at, from the lobby up. */
export const floors: (Place & { floor: string })[] = [
  { name: "Home", href: "/" },
  ...site.nav.map(({ label, href }) => ({ name: label, href })),
  { name: "Contact", href: "/contact" },
  ...(bookingHref.startsWith("/") ? [{ name: "Book", href: bookingHref }] : []),
].map((place, i) => ({ ...place, floor: i ? String(i) : "L" }));

/** Other words that people use for a page, or look for on it. */
const otherWords: Record<string, string> = {
  "/": "index main homepage",
  "/services":
    "service pricing prices price cost costs packages package plans estimate quote website websites design seo hosting maintenance care branding logo logos",
  "/work": "portfolio project projects examples example clients case-studies",
  "/process": "how-it-works how-we-work steps timeline",
  "/about": "about-us about-me dylan dylan-hovanec team our-story who-we-are",
  "/faq": "faqs questions question answers help support",
  "/contact": "contact-us contacts email hire talk lets-talk",
  "/book": "booking bookings book-now book-a-call schedule signup sign-up appointment",
};

const known = [
  ...projects.map(({ name, slug }) => ({
    name,
    href: `/work/${slug}`,
    words: [slug, slug.replace(/-/g, ""), ...slug.split("-").filter((word) => word.length > 4)],
  })),
  ...floors.map(({ name, href }) => ({
    name,
    href,
    words: [href.slice(1) || "home", ...(otherWords[href]?.split(" ") ?? [])],
  })),
];

/** How many letters to add, drop, change or swap to make one word out of the other. */
function apart(a: string, b: string) {
  const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    rows[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      const change = rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, change);
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      if (swapped) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  }
  return rows[a.length][b.length];
}

/** The page someone most likely wanted, going by the address they came to. */
export function guess(address: string): Place | undefined {
  let path = address.slice(0, 200);
  try {
    path = decodeURIComponent(path);
  } catch {
    // It has a stray % in it. It'll do as it is.
  }
  const parts = path
    .toLowerCase()
    .replace(/\.[a-z]+$/, "")
    .split("/")
    .map((part) => part.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))
    .filter(Boolean)
    .reverse();
  // The end of the address says the most. If it's nothing we know as a whole, one of its words may be.
  for (const said of [...parts, ...parts.flatMap((part) => part.split("-"))]) {
    let best: Place | undefined;
    let closest = 1;
    for (const { name, href, words } of known) {
      if (href === address) continue;
      for (const word of words) {
        const off = Math.abs(said.length - word.length) > 2 ? 9 : apart(said, word);
        const enough = word.length < 3 ? 0 : word.length < 8 ? 1 : 2;
        if (off > enough || off / word.length >= closest) continue;
        closest = off / word.length;
        best = { name, href };
      }
    }
    if (best) return best;
  }
}
