import { faq } from "@/content/faq";
import { board, principles, process } from "@/content/process";
import { projects } from "@/content/projects";
import { extraPages, extras, onePagePackage, services, websitePackage } from "@/content/services";
import { bookingHref, site } from "@/content/site";
import type { Kind } from "./kinds";

export type CardLine = {
  /** Its first words, in bold. */
  strong?: string;
  text: string;
  /** Set at the end of the line, like a price. */
  note?: string;
};

/** One card in the index on the FAQ page. */
export type IndexCard = {
  id: string;
  kind: Kind;
  /** The label on its tab. */
  tab: string;
  title: string;
  text?: string;
  /** Written like in src/content/services.ts: "from $500", "$75/mo", "custom quote". */
  price?: string;
  lines?: CardLine[];
  image?: { src: string; shape: "wide" | "square" };
  links?: { label: string; href: string }[];
  /** Words people might search for that aren't on the card. */
  words?: string;
};

const lines = (items: string[]) => items.map((text) => ({ text }));
const points = (items: { title: string; body: string }[]) =>
  items.map(({ title, body }) => ({ strong: `${title}.`, text: body }));
/** "You send your logo" → You, in bold, and the rest */
const jobs = (tasks: string[]) =>
  tasks.map((task) => ({ strong: task.split(" ")[0], text: task.slice(task.indexOf(" ") + 1) }));
const extraCosts = (items: { item: string; price: string }[]) =>
  items.map(({ item, price }) => ({ text: item, note: price }));
/** More words that should find each part of a full website. */
const partWords: Record<string, string> = {
  Planning: "sitemap",
  Features: "appointments scheduling online donations sermon video forms",
  "Google and search": "seo",
  Launch: "who owns own ownership test training",
};
const included = [{ label: "Everything that’s included", href: "/services#website-package" }];
const onePageIncluded = [{ label: "Everything that’s included", href: "/services#one-page-package" }];

/** Everything the site can answer, as cards. All of it comes from src/content, so it's always up to date. */
export const cards: IndexCard[] = [
  ...[...faq]
    .sort((a, b) => Number(!!b.home) - Number(!!a.home))
    .map(
      (item): IndexCard => ({
        id: item.q,
        kind: "questions",
        tab: item.category,
        title: item.q,
        text: item.a,
        links: item.link && [item.link],
        words: item.words,
      }),
    ),

  ...[...services, ...extras].map(
    (s): IndexCard => ({
      id: s.id,
      kind: "prices",
      tab: "Price",
      title: s.title,
      price: s.price,
      text: s.summary,
      links: [{ label: "Read more", href: `/services#${s.id}` }],
      words: "cost price pricing how much",
    }),
  ),
  {
    id: extraPages.id,
    kind: "prices",
    tab: "Price",
    title: extraPages.title,
    price: extraPages.price,
    text: extraPages.summary,
    links: [{ label: "Work out your price", href: "/services#estimate" }],
    words: "cost price pricing how much more additional",
  },

  ...websitePackage.groups.map(
    (g): IndexCard => ({
      id: `full-${g.title}`,
      kind: "included",
      tab: "In a full website",
      title: g.title,
      lines: lines(g.items),
      links: included,
      words: `included include ${partWords[g.title] ?? ""}`,
    }),
  ),
  {
    id: "one-page-sections",
    kind: "included",
    tab: "One-page website",
    title: "What’s on a one-page site",
    lines: lines(onePagePackage.page),
    links: onePageIncluded,
    words: "sections layout",
  },
  {
    id: "one-page-included",
    kind: "included",
    tab: "One-page website",
    title: "What comes with a one-page site",
    lines: lines(onePagePackage.included),
    links: onePageIncluded,
    words: "included include",
  },
  {
    id: "care-included",
    kind: "included",
    tab: "Care plan",
    title: "What the care plan covers",
    lines: lines(services.find((s) => s.id === "care-and-maintenance")?.includes ?? []),
    links: [{ label: "More about the plan", href: "/services#care-and-maintenance" }],
    words: "included include support maintenance",
  },
  {
    id: "full-extra",
    kind: "included",
    tab: "Full website",
    title: "What costs extra on a full website",
    lines: extraCosts(websitePackage.notIncluded),
    links: included,
    words: "not included hidden fees ecommerce shop sell products",
  },
  {
    id: "one-page-extra",
    kind: "included",
    tab: "One-page website",
    title: "What costs extra on a one-page site",
    lines: extraCosts(onePagePackage.notIncluded),
    links: onePageIncluded,
    words: "not included hidden fees",
  },

  {
    id: "process",
    kind: "steps",
    tab: "How it works",
    title: "How it works, start to finish",
    lines: points(process.map(({ title, body }) => ({ title, body: body.split(". ")[0].replace(/\.?$/, ".") }))),
    links: [{ label: "See every step", href: "/process" }],
    words: "how does it work process steps",
  },
  ...board.map(
    (c): IndexCard => ({
      id: `step-${c.id}`,
      kind: "steps",
      tab: `Step ${c.step} of ${process.length}`,
      title: c.title,
      lines: jobs(c.tasks),
      links: [{ label: "See the whole board", href: "/process#board" }],
      words: "process steps",
    }),
  ),
  {
    id: "how-we-work",
    kind: "steps",
    tab: "How we work",
    title: "What it’s like to work with us",
    lines: points(principles),
    links: [{ label: "About us", href: "/about" }],
    words: "communication freelancer agency who owns own ownership",
  },
  {
    id: "who",
    kind: "steps",
    tab: "About us",
    title: `You’ll work with ${site.owner.split(" ")[0]}`,
    text: `Dylan is a web developer from ${site.location} and a student at Johnson University, studying youth ministry and preaching. Mortise & Co. is a one-person studio, so the person you talk to is the person building your site.`,
    image: { src: site.photo, shape: "square" },
    links: [{ label: "More about Dylan", href: "/about" }],
    words: "who founder owner team company people staff designer developer behind",
  },
  {
    id: "reach-us",
    kind: "steps",
    tab: "Contact",
    title: "How to reach us",
    text: `Send a short message about your project, or pick a time for a free intro call. You’ll hear back ${site.replyTime}.`,
    links: [
      { label: "Send a message", href: "/contact" },
      ...(bookingHref ? [{ label: "Book a free intro call", href: bookingHref }] : []),
    ],
    words: "hello hi hey contact phone number call email talk chat message hours open reach human someone speak text",
  },

  ...projects.map(
    (p): IndexCard => ({
      id: p.slug,
      kind: "work",
      tab: "Our work",
      title: p.name,
      text: p.client,
      lines: lines(p.highlights),
      image: p.image ? { src: p.image, shape: "wide" } : undefined,
      links: [
        { label: "See the project", href: `/work/${p.slug}` },
        ...(p.url ? [{ label: "Visit the site", href: p.url }] : []),
      ],
      words: [...p.tags, "portfolio example examples clients done before"].join(" "),
    }),
  ),
];
