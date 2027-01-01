/**
 * Site-wide settings and copy.
 * Most day-to-day edits (availability, links, reply time) happen here.
 */
export const site = {
  name: "Mortise & Co.",
  legalName: "Mortise & Co. LLC",
  /** Other ways the name gets written. Google may show one of these if it can't use the name itself. */
  alternateNames: ["Mortise and Co.", "mortiseandco.com"],
  owner: "Dylan Hovanec",
  tagline: "Solid websites, built right.",
  /** Fallback address, used only outside Vercel. On Vercel the live domain is picked up automatically. */
  url: "https://www.mortiseandco.com",
  title: "Mortise & Co. | Websites for small businesses, churches & startups",
  description:
    "Mortise & Co. is a small web studio in Northeast Ohio. We design, build and look after websites for small businesses, churches and ministries, and startups.",

  /** Where you're based and who you serve. */
  location: "Northeast Ohio",
  serviceArea: "Northeast Ohio & remote",

  /** Headshot in /public, shown in the About section. */
  photo: "/dylan-hovanec.jpg",
  /** Close crop of the headshot for small round avatars. */
  avatar: "/dylan-hovanec-avatar.jpg",

  /**
   * Your Layeron signup link, where people pick a package and start a project. Paste it between
   * the quotes. While it's empty, the "Choose a package" buttons stay hidden and
   * mortiseandco.com/start opens the contact page instead.
   */
  signupUrl: "https://app.layer-on.com/book/mortiseandco" as string,

  /**
   * Your Layeron account name, from Layeron's embed code (data-layeron-booking="…"). With it set,
   * mortiseandco.com/book shows the Layeron booking form right on the site, and the "Choose a
   * package" buttons go there. Leave it empty to send people straight to `signupUrl` instead.
   * After booking, Layeron should send people to mortiseandco.com/thanks.
   */
  layeronId: "mortiseandco" as string,

  /**
   * The studio's own accounts, for the footer and the contact form, and so that Google knows they belong to us.
   * Take one out and it's gone everywhere.
   */
  social: [
    { name: "Instagram", href: "https://www.instagram.com/mortiseandcollc/" },
    { name: "Facebook", href: "https://www.facebook.com/1569247392934001" },
  ],

  /** How soon people hear back. Shown with the contact form, the FAQ and the closing band on most pages. */
  replyTime: "within one business day",

  /** Main menu. Each item is its own page. */
  nav: [
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "Process", href: "/process" },
    { label: "About", href: "/about" },
    { label: "FAQ", href: "/faq" },
  ],
} as const;

/** Where the "Choose a package" buttons go: the booking page on this site, Layeron itself, or nowhere (""). */
export const bookingHref = site.layeronId && site.signupUrl ? "/book" : site.signupUrl;
