export type Project = {
  /** Client or project name. */
  name: string;
  /** Kind of business, e.g. "Family-run bakery" or "Seed-stage SaaS". */
  client: string;
  /** One or two sentences: the problem and what you built. */
  summary: string;
  /** Short tags, e.g. ["Marketing site", "SEO"]. */
  tags: string[];
  year: number;
  /** Live site, if public. */
  url?: string;
  /** Screenshot in /public, e.g. "/work/acme.jpg" (16:10 works best). */
  image?: string;
  /** Phone screenshot in /public, e.g. "/work/acme-mobile.jpg" (1:2, such as 780×1560). */
  mobileImage?: string;
  /** Optional outcomes. Only use real, verifiable facts. */
  results?: string[];
  /** Show this project larger, across the full width. */
  featured?: boolean;
};

/** Newest or most important first. Screenshots live in /public/work (desktop 1600×1000, phone 780×1560). */
export const projects: Project[] = [
  {
    name: "Ministry Roots",
    client: "Youth ministry software",
    summary:
      "Ministry Roots builds tools for youth ministry teams, focused on relationships, not just administration. Dylan founded it and built the website plus Roots, its app for iPhone, Android and the web, with student profiles, team chat, reminders, push notifications and subscriptions.",
    tags: ["Website", "iOS & Android app", "Subscriptions"],
    year: 2026,
    url: "https://ministryroots.com",
    image: "/work/ministry-roots.jpg",
    mobileImage: "/work/ministry-roots-mobile.jpg",
    results: [
      "Live on the App Store and Google Play",
      "Used by youth ministry teams, including Greenford Christian Church",
    ],
    featured: true,
  },
  {
    name: "The Well Productions",
    client: "Worship ministry consulting",
    summary:
      "A site for The Well Consulting, which helps senior pastors and worship pastors get aligned and build healthy worship ministries. A bold look, clear service pages and one simple next step: set up a conversation.",
    tags: ["Marketing site", "Ministry"],
    year: 2026,
    url: "https://www.thewellproductions.com",
    image: "/work/the-well-productions.jpg",
    mobileImage: "/work/the-well-productions-mobile.jpg",
  },
  {
    name: "MAVON Beauty",
    client: "Bridal hair & makeup · Copley, OH",
    summary:
      "A site for a Northeast Ohio bridal hair and makeup studio: service pages for weddings, studio and holiday glam, a gallery, venue guides and a journal, all built to turn browsing brides into booked dates.",
    tags: ["Marketing site", "SEO", "Blog"],
    year: 2026,
    url: "https://mavonbeauty.com",
    image: "/work/mavon-beauty.jpg",
    mobileImage: "/work/mavon-beauty-mobile.jpg",
  },
  {
    name: "Samudio Auto",
    client: "Mobile mechanic · Knoxville, TN",
    summary:
      "A site for Jayden's mobile auto repair business: prices posted up front, one-tap call and text buttons, day-or-night roadside help and a built-in booking calendar, so it's easy to see the cost and get on the schedule.",
    tags: ["Marketing site", "Online booking", "Local business"],
    year: 2026,
    url: "https://samudio-auto.vercel.app",
    image: "/work/samudio-auto.jpg",
    mobileImage: "/work/samudio-auto-mobile.jpg",
    featured: true,
  },
];
