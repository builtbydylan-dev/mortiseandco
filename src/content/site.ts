/**
 * Site-wide settings and copy.
 * Most day-to-day edits (availability, links, reply time) happen here.
 */
export const site = {
  name: "Mortise & Co.",
  legalName: "Mortise & Co. LLC",
  owner: "Dylan Hovanec",
  tagline: "Solid websites, built right.",
  /** Fallback address, used only outside Vercel. On Vercel the live domain is picked up automatically. */
  url: "https://www.mortiseandco.com",
  title: "Mortise & Co. | Websites for small businesses, churches & startups",
  description:
    "Mortise & Co. is a small web studio in Northeast Ohio. We design, build and look after fast, good-looking websites for small businesses, churches and ministries, and startups, nearby and anywhere online.",

  /** Where you're based and who you serve. */
  location: "Northeast Ohio",
  serviceArea: "Northeast Ohio & remote",

  /** Headshot in /public, shown in the About section. */
  photo: "/dylan-hovanec.jpg",
  /** Close crop of the headshot for small round avatars. */
  avatar: "/dylan-hovanec-avatar.jpg",

  /** Shown in the hero badge. */
  availability: "Booking new projects now",

  /** Promise shown next to the contact form. */
  replyTime: "within one business day",

  /** Short trust points under the hero buttons. */
  promises: ["Free intro call", "Clear, written quote", "Live in a few weeks"],

  /** Main menu. Each item is its own page. */
  nav: [
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "Process", href: "/process" },
    { label: "About", href: "/about" },
    { label: "FAQ", href: "/faq" },
  ],

  socials: [{ label: "Instagram", href: "https://www.instagram.com/dylanhovaneccc/" }],
} as const;
