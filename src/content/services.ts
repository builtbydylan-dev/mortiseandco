export type Service = {
  /** Stable id, e.g. `marketing-sites`. */
  id: string;
  title: string;
  /** "from $400" for a starting price, or "$75/mo" for a set price. */
  price: string;
  summary: string;
  includes: string[];
  goodFit: string;
};

export type Extra = {
  id: string;
  title: string;
  /** "from $250" for a starting price, "$75/mo" for a set price, or "custom quote". */
  price: string;
  summary: string;
};

export const services: Service[] = [
  {
    id: "marketing-sites",
    title: "Marketing websites",
    price: "from $400",
    summary:
      "A custom site that explains what you do, shows up on Google, and turns visitors into calls, bookings, sign-ups and new faces through the door.",
    includes: [
      "Custom design, no templates",
      "Mobile-first, fast-loading build",
      "On-page SEO, sitemap and search setup",
      "Contact forms, booking links and analytics",
      "Help shaping your copy and content",
      "Launch, domain and hosting setup",
    ],
    goodFit:
      "You run a local business, a church or ministry, or a startup, and you need a site people trust.",
  },
  {
    id: "care-and-maintenance",
    title: "Care, maintenance & SEO",
    price: "$75/mo",
    summary:
      "One monthly plan that keeps your site fast, secure and up to date, and helps more people find you on Google, without you having to think about it.",
    includes: [
      "Content and copy updates on request",
      "Security updates, backups and uptime monitoring",
      "Hosting and domain management",
      "Ongoing SEO for the searches that matter",
      "Your Google Business Profile kept up to date",
      "A short monthly report in plain English",
    ],
    goodFit:
      "You'd rather run your business or ministry than wrestle with your website, including sites we didn't build.",
  },
];

export const extras: Extra[] = [
  {
    id: "business-cards",
    title: "Digital business cards",
    price: "custom quote",
    summary:
      "A shareable card page with your contact details and links, plus an Apple Wallet pass so you're always one tap away.",
  },
  {
    id: "branding",
    title: "Logos & branding",
    price: "from $250",
    summary:
      "Logos, colors and type that make you look established, designed with our designer and ready for web, social and print.",
  },
  {
    id: "email-automations",
    title: "Email & automations",
    price: "custom quote",
    summary:
      "Newsletters, announcement emails, reminders and automated follow-ups that save you time every week.",
  },
];

/** "Who we build for", on the Services page. `projects` are slugs from src/content/projects.ts. */
export const audiences = [
  {
    id: "small-businesses",
    title: "Small businesses",
    body: "Shops, studios and service businesses. A site that shows what you offer, what it costs and how to book or call, so people pick you over the next search result.",
    projects: ["mavon-beauty", "samudio-auto"],
  },
  {
    id: "churches-and-ministries",
    title: "Churches & ministries",
    body: "A warm welcome for first-time guests, the basics easy to find, and a simple way to keep your community in the loop.",
    projects: ["the-well-productions", "ministry-roots"],
  },
  {
    id: "startups",
    title: "Startups",
    body: "A clear story, a sharp look and a sign-up that works on day one, so you can start finding your first customers.",
    projects: ["ministry-roots"],
  },
];
