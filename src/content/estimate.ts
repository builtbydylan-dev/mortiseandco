import { extras } from "./services";

/**
 * The words on the adding machine at the top of the Services page. Its prices come from
 * services.ts, so change them there.
 */
export const estimate = {
  sites: {
    "one-page": {
      key: "One page",
      line: "One-page website",
      detail: "With the first year of your domain. Live within a week of getting your content.",
    },
    full: {
      key: "Full website",
      line: "Full website",
      detail: "With the first year of your domain, two rounds of changes and 30 days of free fixes.",
    },
    existing: {
      key: "I have one",
      line: "Your current site, refreshed or rebuilt",
      detail: "Send us the link and we’ll take a look.",
    },
  },
  /** By id, from the list of extras in services.ts. */
  extras: [
    { id: "branding", key: "Logo" },
    { id: "business-cards", key: "Digital card" },
    { id: "email-automations", key: "Email" },
  ].map(({ id, key }) => {
    const extra = extras.find((e) => e.id === id);
    if (!extra) throw new Error(`No extra called "${id}" in services.ts`);
    return { id, key, line: extra.title };
  }),
  after: {
    none: { key: "I’ll run it" },
    hosting: { key: "Hosting", line: "Hosting & small updates" },
    care: { key: "Care plan", line: "Care, maintenance & SEO" },
  },
} as const;
