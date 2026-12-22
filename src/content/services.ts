export type Service = {
  /** Stable id, e.g. `marketing-sites`. */
  id: string;
  title: string;
  /** "from $500" for a starting price, or "$200" / "$75/mo" for a set price. */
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
    price: "from $500",
    summary:
      "A custom site that explains what you do, shows up on Google, and turns visitors into calls, bookings, sign-ups and new faces through the door.",
    includes: [
      "Up to 5 pages, custom designed",
      "Built for phones first, fast to load",
      "Google setup: titles, sitemap, Business Profile",
      "Contact form, booking or giving links, visitor stats",
      "Help shaping your text, two rounds of changes",
      "First year of your domain, launch and 30 days of fixes",
    ],
    goodFit:
      "You run a local business, a church or ministry, or a startup, and you need a site people trust.",
  },
  {
    id: "one-page-sites",
    title: "One-page websites",
    price: "$200",
    summary:
      "One scrolling page with what you do, your hours, where to find you and a button to call. We build it from a proven layout in your logo and colors, so it costs less and goes live fast.",
    includes: [
      "One page: services, photos, reviews, hours and a map",
      "Your logo and colors on a proven layout",
      "Call and directions buttons, a simple contact form",
      "Google basics, with your Business Profile linked",
      "First year of your domain, one round of changes",
      "Live within a week of getting your content",
    ],
    goodFit:
      "People mostly need to call you, find you or check your hours, and a full website is more than you need right now.",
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
      "You’d rather run your business or ministry than wrestle with your website, including sites we didn’t build.",
  },
];

export type Plan = {
  /** The service it sums up (an id from the list above), which sets the price. */
  service: string;
  title: string;
  /** Goes after the price, e.g. "+ $15/mo". */
  priceNote?: string;
  summary: string;
  includes: string[];
  button: string;
};

/** The three price cards on the homepage: the services above in fewer words. The second one stands out. */
export const plans: Plan[] = [
  {
    service: "one-page-sites",
    title: "One-page website",
    priceNote: "+ $15/mo",
    summary: "One scrolling page with what you do, your hours, where to find you and a button to call.",
    includes: [
      "Services, photos, reviews, hours and a map",
      "Your logo and colors on a proven layout",
      "Call and directions buttons, a simple contact form",
      "Live within a week of getting your content",
      "Hosting and small updates for $15 a month",
    ],
    button: "Book a one-page site",
  },
  {
    service: "marketing-sites",
    title: "Full website",
    summary:
      "A custom site that explains what you do, shows up on Google and turns visitors into calls and bookings.",
    includes: [
      "Up to 5 pages, custom designed",
      "Built for phones first, fast to load",
      "Google setup: titles, sitemap, Business Profile",
      "First year of your domain, launch and 30 days of fixes",
    ],
    button: "Book a website",
  },
  {
    service: "care-and-maintenance",
    title: "Care, maintenance & SEO",
    summary:
      "One monthly plan that keeps your site fast, secure and up to date, and helps more people find you on Google.",
    includes: [
      "Content and copy updates on request",
      "Security updates, backups and uptime monitoring",
      "Ongoing SEO for the searches that matter",
      "A short monthly report in plain English",
    ],
    button: "Add care",
  },
];

export type WebsitePackage = {
  groups: { title: string; items: string[] }[];
  notIncluded: { item: string; price: string }[];
};

/** Everything that comes with a website, itemized on the Services page (#website-package). */
export const websitePackage: WebsitePackage = {
  groups: [
    {
      title: "Planning",
      items: ["A free intro call and a written quote", "A simple site plan: the pages you need and what goes on each"],
    },
    {
      title: "Design and build",
      items: [
        "Up to 5 pages, such as Home, About, Services, Events and Contact",
        "A custom design in your logo and colors, no off-the-shelf templates",
        "Built for phones first, and fast to load",
        "A live preview link while we build",
        "Two rounds of changes",
      ],
    },
    {
      title: "Your content",
      items: [
        "Help shaping your text: you send the basics, we edit and organize them",
        "Your photos sized and placed, plus free stock photos if you’re short",
      ],
    },
    {
      title: "Features",
      items: [
        "A contact form that emails you",
        "Tap-to-call, a map and directions",
        "Links to the booking, ordering or giving tools you already use",
        "YouTube sermons, livestreams or videos, where you need them",
        "Social media links",
        "Visitor stats",
      ],
    },
    {
      title: "Google and search",
      items: [
        "Page titles and descriptions written for search",
        "A sitemap sent to Google",
        "Your hours and address set up so Google can read them",
        "Your Google Business Profile linked and checked",
      ],
    },
    {
      title: "Launch",
      items: [
        "Your domain connected, with the first year of a standard .com included",
        "Hosting set up, with the secure padlock (https)",
        "Tested on phones, tablets and computers",
        "30 days of free fixes after launch",
        "A short walkthrough of your new site",
        "Everything in your name: domain, code and content",
      ],
    },
  ],
  notIncluded: [
    { item: "More than 5 pages", price: "$75 a page" },
    { item: "Logos & branding", price: "from $250" },
    { item: "Writing all of your text from scratch", price: "custom quote" },
    { item: "Online stores, member logins or custom booking systems", price: "custom quote" },
    { item: "Changes after the first 30 days", price: "care plan or quote" },
  ],
};

export type OnePagePackage = {
  /** The sections of the page, top to bottom. */
  page: string[];
  included: string[];
  notIncluded: { item: string; price: string }[];
};

/** What comes with a one-page website, itemized on the Services page (#one-page-package). */
export const onePagePackage: OnePagePackage = {
  page: [
    "Your name, logo and what you do, with Call and Directions buttons",
    "Your services or menu, with prices if you want them",
    "A few of your own photos",
    "A couple of reviews from your Google listing",
    "Your hours, address and a map",
    "A short About section",
    "Contact: phone, email and a simple form",
  ],
  included: [
    "A proven layout, set up in your logo and colors",
    "Fast and easy to use on phones",
    "A short form for your details, and we tidy the wording",
    "Page title and description written for search",
    "Your Google Business Profile linked, with your hours checked",
    "Your domain connected, with the first year of a standard .com included",
    "One round of changes",
    "Live within a week of getting your content",
  ],
  notIncluded: [
    { item: "Hosting and small updates after launch, like new hours or prices", price: "$15 a month" },
    { item: "More pages, or a design made from scratch", price: "full website, from $500" },
    { item: "Booking, online ordering or a blog", price: "full website or quote" },
    { item: "Logos & branding", price: "from $250" },
  ],
};

export const extras: Extra[] = [
  {
    id: "business-cards",
    title: "Digital business cards",
    price: "custom quote",
    summary:
      "A shareable card page with your contact details and links, plus an Apple Wallet pass so you’re always one tap away.",
  },
  {
    id: "branding",
    title: "Logos & branding",
    price: "from $250",
    summary:
      "Logos, colors and type that make you look established, ready for web, social and print.",
  },
  {
    id: "email-automations",
    title: "Email & automations",
    price: "custom quote",
    summary:
      "Newsletters, announcement emails, reminders and automated follow-ups that save you time every week.",
  },
];

/** Pages past the first five on a full website. Listed with the extras on the homepage. */
export const extraPages: Extra = {
  id: "extra-pages",
  title: "Extra pages",
  price: "$75 a page",
  summary: "More room on a full website once you outgrow the first five pages.",
};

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
