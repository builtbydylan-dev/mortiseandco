/** The four steps, as they appear on the homepage. The Process page shows them in full (`board`, below). */
export const process = [
  {
    title: "Intro call",
    body: "A free, no-pressure chat about your business, your customers and what the website needs to do for you.",
  },
  {
    title: "Plan & quote",
    body: "We map out the pages, features and timeline, then send a clear quote with exactly what’s included. No surprises later.",
  },
  {
    title: "Design & build",
    body: "We design and build your site with a live preview link, so you can see progress and give feedback as we go.",
  },
  {
    title: "Launch & care",
    body: "We go live on your domain with search and analytics set up. A care plan keeps everything running smoothly after that.",
  },
];

export type BoardCard = {
  id: string;
  /** Which of the four steps it belongs to, 1 to 4. */
  step: number;
  title: string;
  /** What it's waiting for, shown until the cards before it are done. */
  waits: string;
  /** Each one starts with "You" or "We", which is how the board knows whose job it is. */
  tasks: `${"You" | "We"} ${string}`[];
  link?: { label: string; href: string };
  /** Drawn with dashes, and never checked off for you. */
  optional?: boolean;
  /** The cards that can start once this one is done. */
  opens: string[];
};

/** The project board on the Process page. Where each card sits is set in src/components/board/play.ts. */
export const board: BoardCard[] = [
  {
    id: "call",
    step: 1,
    title: "Intro call",
    waits: "Starts here",
    tasks: [
      "You book a time, or send a message and we’ll set one up",
      "We ask about your business or ministry and who you’re trying to reach",
      "We look at your current website, if you have one",
      "You ask us anything you like",
    ],
    link: { label: "Book the free call", href: "/book" },
    opens: ["quote"],
  },
  {
    id: "quote",
    step: 2,
    title: "Plan & quote",
    waits: "After the call",
    tasks: [
      "We list the pages and features your site needs",
      "We work out a timeline that suits you",
      "We send a written quote with the scope and the price",
      "You decide. No hard sell",
    ],
    link: { label: "See what’s included", href: "/services" },
    opens: ["content", "build"],
  },
  {
    id: "content",
    step: 3,
    title: "Your content",
    waits: "Once you say yes",
    tasks: [
      "You send your logo and colors, or we design them with you",
      "You pick a few photos. Phone photos are fine",
      "You tell us the basics: what you offer, prices, hours",
      "You share your domain login, if you own a domain",
    ],
    link: { label: "Check what you have", href: "#what-we-need" },
    opens: ["changes"],
  },
  {
    id: "build",
    step: 3,
    title: "Design & build",
    waits: "Once you say yes",
    tasks: [
      "We design your pages, for phones first",
      "We help shape your wording",
      "We send a live preview link, so you can watch it come together",
    ],
    opens: ["changes"],
  },
  {
    id: "changes",
    step: 3,
    title: "Your changes",
    waits: "When there’s a preview",
    tasks: [
      "You look it over and tell us what to change",
      "We make the changes: two rounds on a full website, one on a one-page site",
      "You give the go-ahead",
    ],
    opens: ["launch"],
  },
  {
    id: "launch",
    step: 4,
    title: "Launch day",
    waits: "When you’re happy with it",
    tasks: [
      "We connect your domain and put the site live",
      "We set up search and visitor stats from day one",
      "You own all of it: the domain, the code and the content",
    ],
    opens: ["care"],
  },
  {
    id: "care",
    step: 4,
    title: "Care, if you want it",
    waits: "Optional",
    tasks: [
      "We keep it fast, secure, up to date and easy to find on Google, for $75 a month",
      "We host a one-page site and make small updates for $15 a month",
      "You can skip the plan. Your site is yours either way",
    ],
    link: { label: "What the care plan covers", href: "/services#care-and-maintenance" },
    optional: true,
    opens: [],
  },
];

/** "What we'll need from you", on the Process page. */
export const needs = [
  { title: "Your logo and colors", body: "If you have them. If not, we can design them with you." },
  { title: "A few photos", body: "Your work, your team or your space. Phone photos are a fine place to start." },
  { title: "The basics", body: "What you offer, prices if you share them, hours, and how people reach you." },
  { title: "Your domain login", body: "If you already own one. If you don’t, we’ll help you pick and register one." },
];

/** "How we work", in the About section. */
export const principles = [
  {
    title: "One person to talk to",
    body: "No account managers or hand-offs. Dylan is your contact from start to finish.",
  },
  {
    title: "Quick to load",
    body: "Lean code that loads fast on any phone, which keeps visitors around and helps you show up on Google.",
  },
  {
    title: "Updates you can follow",
    body: "No jargon. You’ll know what’s happening, what’s next and why.",
  },
  {
    title: "You own it",
    body: "Your domain, your code and your content. No lock-in, and no monthly fees you didn’t agree to.",
  },
];
