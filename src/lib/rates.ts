import { extraPages, extras, plans, services } from "@/content/services";

/** "from $1,250" → 1250 */
const dollars = (text = "") => Number(/\$([\d,]+)/.exec(text)?.[1].replaceAll(",", "") ?? 0);
const service = (id: string) => services.find((s) => s.id === id);

/** The prices in src/content/services.ts as numbers, for adding things up. Change them there, not here. */
export const rates = {
  onePage: dollars(service("one-page-sites")?.price),
  /** A month of hosting and small updates for a one-page site. */
  onePageCare: dollars(plans.find((p) => p.service === "one-page-sites")?.priceNote),
  full: dollars(service("marketing-sites")?.price),
  /** How many pages a full website comes with. */
  pagesIncluded: Number(/up to (\d+) pages/i.exec(service("marketing-sites")?.includes.join() ?? "")?.[1]),
  extraPage: dollars(extraPages.price),
  logo: dollars(extras.find((e) => e.id === "branding")?.price),
  /** A month of the care plan. */
  care: dollars(service("care-and-maintenance")?.price),
};

export type Rates = typeof rates;
