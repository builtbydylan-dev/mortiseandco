export type Project = {
  /** The project's web address on this site: /work/<slug>. Lowercase words joined by hyphens. */
  slug: string;
  /** Client or project name. */
  name: string;
  /** Kind of business, e.g. "Family-run bakery" or "Seed-stage SaaS". */
  client: string;
  /** One or two sentences: the problem and what you built. */
  summary: string;
  /** Short description for search results and link previews (about 150 characters). */
  description: string;
  /** What the site needed to do, in a sentence. Shown on the project page. */
  goal: string;
  /** What we built, as short points. Shown on the project page. */
  highlights: string[];
  /** Short tags, e.g. ["Marketing site", "SEO"]. */
  tags: string[];
  year: number;
  /** The day its page last said something new, for the sitemap (see src/app/sitemap.ts). */
  updated: string;
  /** Live site, if public. */
  url?: string;
  /** Screenshot in /public, e.g. "/work/acme.jpg" (16:10 works best). */
  image?: string;
  /** Phone screenshot in /public, e.g. "/work/acme-mobile.jpg" (1:2, such as 780×1560). */
  mobileImage?: string;
  /**
   * A taller screenshot in /public for the computer on the homepage, e.g. "/work/acme-tall.webp" (1200 wide,
   * about 1900 tall). The computer scrolls it from top to bottom. Without one it shows `image`.
   */
  tallImage?: string;
  /** The site's own main color, used for its number on the computer and in the library. */
  accent?: string;
  /**
   * How its book on the Work page is bound: the color of the cloth, the color of the foil stamped on it, and
   * the pattern (see src/components/bookshelf/patterns.ts). Without one it's bound in the accent color.
   */
  book?: { cloth: string; foil: string; pattern: "roots" | "ripples" | "strands" | "treads" | "joints" };
  /** Optional outcomes. Only use real, verifiable facts. */
  results?: string[];
  /** Show this project larger, across the full width. */
  featured?: boolean;
};

/**
 * Newest or most important first. Each project gets its own page at /work/<slug>, listed in the sitemap.
 * Screenshots live in /public/work (desktop 1600×1000, phone 780×1560, tall 1200 wide).
 */
export const projects: Project[] = [
  {
    slug: "ministry-roots",
    name: "Ministry Roots",
    client: "Youth ministry software",
    summary:
      "Ministry Roots builds tools for youth ministry teams, focused on relationships, not just administration. Dylan founded it and built the website plus Roots, its app for iPhone, Android and the web, with student profiles, team chat, reminders, push notifications and subscriptions.",
    description:
      "Ministry Roots builds tools for youth ministry teams. See the website and the Roots app we built for iPhone, Android and the web.",
    goal: "Give youth ministry teams tools built around relationships with their students, not just administration.",
    highlights: [
      "The Ministry Roots website",
      "Roots, the app for iPhone, Android and the web",
      "Student profiles and team chat",
      "Reminders and push notifications",
      "Subscriptions",
    ],
    tags: ["Website", "iOS & Android app", "Subscriptions"],
    year: 2026,
    updated: "2026-12-30",
    url: "https://ministryroots.com",
    image: "/work/ministry-roots.jpg",
    mobileImage: "/work/ministry-roots-mobile.jpg",
    tallImage: "/work/ministry-roots-tall.webp",
    accent: "#e8913a",
    book: { cloth: "#c8682a", foil: "#fbe3bd", pattern: "roots" },
    results: [
      "Live on the App Store and Google Play",
      "Used by youth ministry teams, including Greenford Christian Church",
    ],
    featured: true,
  },
  {
    slug: "the-well-productions",
    name: "The Well Productions",
    client: "Worship ministry consulting",
    summary:
      "A site for The Well Consulting, which helps senior pastors and worship pastors get aligned and build healthy worship ministries. A bold look, clear service pages and one simple next step: set up a conversation.",
    description:
      "The website we built for The Well Consulting: a bold look, clear service pages and one simple next step for pastors.",
    goal: "Help senior pastors and worship pastors understand what The Well does, and make it easy to start a conversation.",
    highlights: [
      "A bold, confident look",
      "Clear pages for each service",
      "One simple next step on every page: set up a conversation",
    ],
    tags: ["Marketing site", "Ministry"],
    year: 2026,
    updated: "2026-12-30",
    url: "https://www.thewellproductions.com",
    image: "/work/the-well-productions.jpg",
    mobileImage: "/work/the-well-productions-mobile.jpg",
    tallImage: "/work/the-well-productions-tall.webp",
    accent: "#4aaee3",
    book: { cloth: "#2b7fae", foil: "#f3ead6", pattern: "ripples" },
  },
  {
    slug: "mavon-beauty",
    name: "MAVON Beauty",
    client: "Bridal hair & makeup · Copley, OH",
    summary:
      "A site for a Northeast Ohio bridal hair and makeup studio: service pages for weddings, studio and holiday glam, a gallery, venue guides and a journal, all built to turn browsing brides into booked dates.",
    description:
      "The website we built for MAVON Beauty, a bridal hair and makeup studio in Copley, Ohio: service pages, a gallery, venue guides and a journal.",
    goal: "Turn brides browsing for hair and makeup into booked dates.",
    highlights: [
      "Service pages for weddings, studio and holiday glam",
      "A gallery of real work",
      "Venue guides",
      "A journal for articles and updates",
    ],
    tags: ["Marketing site", "SEO", "Blog"],
    year: 2026,
    updated: "2026-12-30",
    url: "https://mavonbeauty.com",
    image: "/work/mavon-beauty.jpg",
    mobileImage: "/work/mavon-beauty-mobile.jpg",
    tallImage: "/work/mavon-beauty-tall.webp",
    accent: "#dcc5a6",
    book: { cloth: "#d9c3a3", foil: "#5a4330", pattern: "strands" },
  },
  {
    slug: "samudio-auto",
    name: "Samudio Auto",
    client: "Mobile mechanic · Knoxville, TN",
    summary:
      "A site for Jayden’s mobile auto repair business: prices posted up front, one-tap call and text buttons, day-or-night roadside help and a built-in booking calendar, so it’s easy to see the cost and get on the schedule.",
    description:
      "The website we built for Samudio Auto, a mobile mechanic in Knoxville, TN: up-front prices, one-tap calling and a built-in booking calendar.",
    goal: "Make it easy to see what a repair costs and get on the schedule.",
    highlights: [
      "Prices posted up front",
      "One-tap call and text buttons",
      "Day-or-night roadside help",
      "A built-in booking calendar",
    ],
    tags: ["Marketing site", "Online booking", "Local business"],
    year: 2026,
    updated: "2026-12-30",
    url: "https://samudio-auto.vercel.app",
    image: "/work/samudio-auto.jpg",
    mobileImage: "/work/samudio-auto-mobile.jpg",
    tallImage: "/work/samudio-auto-tall.webp",
    accent: "#ef4148",
    book: { cloth: "#b92a2f", foil: "#f7dfc6", pattern: "treads" },
    featured: true,
  },
];

/** The blank book after the projects on the Work page: the visitor's own. */
export const yours = {
  name: "Yours",
  kind: "Your business or ministry",
  about: "This one’s still blank. Tell us what you do, and we’ll start on the first page together.",
  book: { cloth: "#4b3021", foil: "#dcb063", pattern: "joints" },
  goal: "What do you want people to do when they find you?",
  start: ["A free intro call", "A plan and a clear quote", "A live preview while we build", "Launch on your own domain"],
} as const;

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
