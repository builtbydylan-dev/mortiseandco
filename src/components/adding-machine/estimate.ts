import { estimate } from "@/content/estimate";
import { usd } from "@/lib/money";
import type { Rates } from "@/lib/rates";

export type Site = keyof typeof estimate.sites;
export type After = keyof typeof estimate.after;

export type Choice = {
  site: Site;
  /** For a full website. Kept while another kind is picked, so it's still there after. */
  pages: number;
  /** Ids from the list of extras. */
  extras: string[];
  /** Not set until it's picked: hosting comes with a one-page site, and nothing with the others. */
  after?: After;
};

export const START: Choice = { site: "full", pages: 5, extras: [] };
export const MAX_PAGES = 20;

/** The $15 plan is only for one-page sites. */
export const canHave = (site: Site, after: After) => after !== "hosting" || site === "one-page";
export const afterOf = ({ site, after }: Choice): After =>
  after && canHave(site, after) ? after : site === "one-page" ? "hosting" : "none";

/** Taking a page away from a two-page site leaves a one-page site, and adding one to that makes a full one. */
export const pagesOf = ({ site, pages }: Choice) => (site === "one-page" ? 1 : pages);
export const withPages = (choice: Choice, pages: number): Choice =>
  pages < 2 ? { ...choice, site: "one-page" } : { ...choice, site: "full", pages: Math.min(pages, MAX_PAGES) };

export type Line = {
  id: string;
  on: boolean;
  text: string;
  detail?: string;
  /** Left out for something that needs a quote. */
  amount?: number;
  /** It's a starting price. */
  from?: boolean;
  monthly?: boolean;
};

/** Everything that can be printed. A line that's off keeps its words, for while it rolls back in. */
export function linesFor(choice: Choice, rates: Rates): Line[] {
  const { site, pages, extras } = choice;
  const after = afterOf(choice);
  const more = Math.max(1, pages - rates.pagesIncluded);
  const included = Math.min(pages, rates.pagesIncluded);
  const words = estimate.sites[site];
  return [
    {
      id: "site",
      on: true,
      text: site === "full" ? `${words.line} with ${included} pages` : words.line,
      detail: words.detail,
      amount: { "one-page": rates.onePage, full: rates.full, existing: undefined }[site],
      from: site === "full",
    },
    {
      id: "pages",
      on: site === "full" && pages > rates.pagesIncluded,
      text: `${more} more ${more === 1 ? "page" : "pages"} at ${usd(rates.extraPage)}`,
      amount: more * rates.extraPage,
    },
    ...estimate.extras.map(({ id, line }) => ({
      id,
      on: extras.includes(id),
      text: line,
      ...(id === "branding" ? { amount: rates.logo, from: true } : {}),
    })),
    {
      id: "hosting",
      on: after === "hosting",
      text: estimate.after.hosting.line,
      amount: rates.onePageCare,
      monthly: true,
    },
    { id: "care", on: after === "care", text: estimate.after.care.line, amount: rates.care, monthly: true },
  ];
}

export function totalsOf(lines: Line[]) {
  const on = lines.filter((line) => line.on);
  const sum = (monthly: boolean) =>
    on.filter((line) => !!line.monthly === monthly).reduce((total, line) => total + (line.amount ?? 0), 0);
  const quotes = on.filter((line) => line.amount === undefined).length;
  return { start: sum(false), month: sum(true), quotes, from: quotes > 0 || on.some((line) => line.from) };
}

/** "from $500", "$15 a month" or "we’ll quote it" */
export const priceOf = ({ amount, from, monthly }: Line) =>
  amount === undefined ? "we’ll quote it" : `${from ? "from " : ""}${usd(amount)}${monthly ? " a month" : ""}`;

/** "From $900 to get started, with 1 thing to quote, then $75 a month." */
export function totalsInWords({ start, month, quotes, from }: ReturnType<typeof totalsOf>) {
  const first = start ? `${from ? "From " : ""}${usd(start)} to get started` : "We’ll quote it";
  const quoted = start && quotes ? `, plus ${quotes === 1 ? "one thing" : `${quotes} things`} to quote` : "";
  return `${first}${quoted}${month ? `, then ${usd(month)} a month` : ""}.`;
}

/** The list as plain text, for the booking notes or a message. */
export const inWords = (lines: Line[]) =>
  [
    "What I put together on your Services page:",
    ...lines.filter((line) => line.on).map((line) => `• ${line.text} (${priceOf(line)})`),
    totalsInWords(totalsOf(lines)),
  ].join("\n");

/* ---------- the list in the page's address, so it can be shared ---------- */

const isSite = (value: string | null): value is Site => !!value && value in estimate.sites;
const isAfter = (value: string | null): value is After => !!value && value in estimate.after;

/** "?pages=7&extras=branding" → a choice, or nothing if the address doesn't have one. */
export function fromAddress(search: string): Choice | undefined {
  const given = new URLSearchParams(search);
  const [site, after] = [given.get("site"), given.get("after")];
  const pages = Math.round(Number(given.get("pages")));
  if (!isSite(site) && !pages && !given.has("extras") && !isAfter(after)) return undefined;
  const choice: Choice = {
    ...START,
    ...(isSite(site) ? { site } : {}),
    extras: estimate.extras.map((e) => e.id).filter((id) => given.get("extras")?.split(",").includes(id)),
    ...(isAfter(after) ? { after } : {}),
  };
  return pages && choice.site !== "existing" ? withPages(choice, pages) : choice;
}

export function toAddress(choice: Choice) {
  const { site, pages, extras } = choice;
  const after = afterOf(choice);
  const given = [
    site !== START.site ? `site=${site}` : "",
    site === "full" && pages !== START.pages ? `pages=${pages}` : "",
    extras.length ? `extras=${extras.join(",")}` : "",
    after !== afterOf({ ...choice, after: undefined }) ? `after=${after}` : "",
  ].filter(Boolean);
  return given.length ? `?${given.join("&")}` : "";
}
