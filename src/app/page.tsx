import type { Metadata } from "next";
import { About } from "@/components/about";
import { ComputerProvider } from "@/components/computer/provider";
import { sites } from "@/components/computer/sites";
import { ComputerStill } from "@/components/computer/still";
import { Contact } from "@/components/contact";
import { CursorTrail } from "@/components/cursor-trail";
import { Faq } from "@/components/faq";
import { Hero } from "@/components/hero";
import { Marquee } from "@/components/marquee";
import { Process } from "@/components/process";
import { price, Services } from "@/components/services";
import { Statement } from "@/components/statement";
import { Studio } from "@/components/studio";
import { Testimonials } from "@/components/testimonials";
import { Work } from "@/components/work";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { JsonLd } from "@/components/page-parts";
import { siteUrl } from "@/lib/site-url";

/** The title, description and link preview come from layout.tsx. */
export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * Who runs the site, for search engines. "Organization" on purpose: Google wants a street address for the
 * local business types, and the studio doesn't publish one.
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#business`,
      name: site.name,
      alternateName: site.alternateNames,
      legalName: site.legalName,
      slogan: site.tagline,
      url: siteUrl,
      logo: `${siteUrl}/mortise-and-co-logo.png`,
      description: site.description,
      sameAs: site.social.map((account) => account.href),
      address: { "@type": "PostalAddress", addressRegion: "OH", addressCountry: "US" },
      areaServed: [site.location, "United States"],
      founder: {
        "@type": "Person",
        name: site.owner,
        jobTitle: "Web developer",
        image: `${siteUrl}${site.photo}`,
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Web development services",
        itemListElement: services.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.title, description: s.summary },
        })),
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: site.name,
      alternateName: site.alternateNames,
      publisher: { "@id": `${siteUrl}/#business` },
    },
  ],
};

/** What the smallest website costs, for the computer's price sticker. */
const lowestPrice = price(services.find((s) => s.id === "one-page-sites")?.price ?? services[0].price).value;

export default function Home() {
  return (
    <ComputerProvider sites={sites}>
      <main id="main">
        <Hero price={lowestPrice}>
          <ComputerStill />
        </Hero>
        <Marquee />
        <Statement />
        <Services />
        <Work />
        <Testimonials />
        <Studio />
        <Process />
        <About />
        <Faq />
        <Contact />
      </main>
      <CursorTrail />
      <JsonLd data={jsonLd} />
    </ComputerProvider>
  );
}
