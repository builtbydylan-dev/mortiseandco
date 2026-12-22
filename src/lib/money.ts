import type { Rates } from "./rates";

export const usd = (amount: number) => `$${amount.toLocaleString("en-US")}`;

/** What a full website with this many pages starts at. */
export const fullSite = (rates: Rates, pages: number) =>
  rates.full + Math.max(0, pages - rates.pagesIncluded) * rates.extraPage;
