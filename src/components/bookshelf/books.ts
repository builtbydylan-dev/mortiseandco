import { projects, yours, type Project } from "@/content/projects";
import { usd } from "@/lib/money";
import { rates } from "@/lib/rates";
import { smaller } from "@/lib/smaller";
import type { Pattern } from "./patterns";

/*
 * What's in each book on the Work page: one for every project, and a blank one at the end. It all comes from
 * src/content/projects.ts, so a new project there gets a book too.
 */

export type Look = { cloth: string; foil: string; pattern: Pattern };

/** What's printed on a page (see pages.ts). */
export type Page =
  | { kind: "endpaper" }
  | { kind: "title"; title: string; sub: string; year?: number; line?: string }
  | { kind: "words"; label: string; text: string }
  | { kind: "list"; label: string; items: readonly (string | readonly [string, string])[] }
  | { kind: "picture"; src: string; half: 0 | 1 }
  | { kind: "sketch"; half: 0 | 1 }
  | { kind: "phone"; src?: string }
  | { kind: "now"; label: string; address: string; items: readonly string[]; foot: string };

/** Two pages side by side. */
export type Spread = {
  label: string;
  left: Page;
  right: Page;
  /** What they say, for people who listen to the page instead. */
  text: string;
};

export type Book = {
  slug: string;
  name: string;
  /** Kind of business. */
  kind: string;
  year?: number;
  /** What's said about it beside the shelf. */
  about: string;
  look: Look;
  /** The picture on its cover. */
  picture?: string;
  /** Our page about it, and the website itself. */
  page?: string;
  url?: string;
  host?: string;
  spreads: Spread[];
};

const list = (items: readonly string[]) => items.map((item) => `${item.replace(/\.$/, "")}.`).join(" ");

function spreadsOf(p: Project, host: string | undefined): Spread[] {
  const spreads: Spread[] = [
    {
      label: "Title page",
      left: { kind: "endpaper" },
      right: { kind: "title", title: p.name, sub: p.client, year: p.year },
      text: `${p.name}. ${p.client}. Designed and built by Mortise & Co., ${p.year}.`,
    },
    {
      label: "What it’s for",
      left: { kind: "words", label: "The goal", text: p.goal },
      right: { kind: "list", label: "What we built", items: p.highlights },
      text: `The goal: ${p.goal} What we built: ${list(p.highlights)}`,
    },
  ];
  if (p.image) {
    spreads.push({
      label: "The website",
      left: { kind: "picture", src: p.image, half: 0 },
      right: { kind: "picture", src: p.image, half: 1 },
      text: `A picture of the ${p.name} website on a computer, across both pages.`,
    });
  }
  const services = p.tags.join(" / ");
  spreads.push({
    label: "Where it is now",
    left: p.mobileImage ? { kind: "phone", src: p.mobileImage } : { kind: "endpaper" },
    right: {
      kind: "now",
      label: host ? "Live at" : "Services",
      address: host ?? p.name,
      items: p.results ?? [],
      foot: services,
    },
    text: [
      p.mobileImage ? `A picture of the ${p.name} website on a phone.` : "",
      host ? `Live at ${host}.` : "",
      list(p.results ?? []),
      `Services: ${services}.`,
    ]
      .filter(Boolean)
      .join(" "),
  });
  return spreads;
}

const prices = [
  ["One-page website", usd(rates.onePage)],
  ["Full website", `from ${usd(rates.full)}`],
  ["Intro call", "free"],
] as const;

export const books: Book[] = [
  ...projects.map((p): Book => {
    const host = p.url && new URL(p.url).host.replace(/^www\./, "");
    return {
      slug: p.slug,
      name: p.name,
      kind: p.client,
      year: p.year,
      about: p.goal,
      look: p.book ?? { cloth: p.accent ?? "#7a5720", foil: "#f7ead0", pattern: "joints" },
      picture: p.image && smaller(p.image, 828),
      page: `/work/${p.slug}`,
      url: p.url,
      host,
      spreads: spreadsOf(p, host),
    };
  }),
  {
    slug: "yours",
    name: yours.name,
    kind: yours.kind,
    about: yours.about,
    look: yours.book,
    spreads: [
      {
        label: "Title page",
        left: { kind: "endpaper" },
        right: { kind: "title", title: yours.name, sub: "A website for", line: "your name here" },
        text: "Yours. A website for: your name here. Designed and built by Mortise & Co.",
      },
      {
        label: "What it’s for",
        left: { kind: "words", label: "The goal", text: yours.goal },
        right: { kind: "list", label: "How it goes", items: yours.start },
        text: `The goal: ${yours.goal} How it goes: ${list(yours.start)}`,
      },
      {
        label: "The website",
        left: { kind: "sketch", half: 0 },
        right: { kind: "sketch", half: 1 },
        text: "A pencil sketch of a website across both pages, with room for your logo, what you do in a few plain words, and a good photo.",
      },
      {
        label: "What it costs",
        left: { kind: "phone" },
        right: { kind: "list", label: "What it costs", items: prices },
        text: `What it costs. ${prices.map(([what, cost]) => `${what}: ${cost}.`).join(" ")}`,
      },
    ],
  },
];
