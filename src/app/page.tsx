import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { Faq } from "@/components/faq";
import { Hero } from "@/components/hero";
import { Marquee } from "@/components/marquee";
import { Process } from "@/components/process";
import { Services } from "@/components/services";
import { Statement } from "@/components/statement";
import { Testimonials } from "@/components/testimonials";
import { Work } from "@/components/work";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { JsonLd } from "@/components/page-parts";
import { siteUrl } from "@/lib/site-url";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/#business`,
      name: site.name,
      legalName: site.legalName,
      slogan: site.tagline,
      url: siteUrl,
      description: site.description,
      image: `${siteUrl}${site.photo}`,
      areaServed: [site.location, "United States"],
      founder: {
        "@type": "Person",
        name: site.owner,
        jobTitle: "Web developer",
        image: `${siteUrl}${site.photo}`,
        sameAs: site.socials.map((s) => s.href),
      },
      sameAs: site.socials.map((s) => s.href),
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
      publisher: { "@id": `${siteUrl}/#business` },
    },
  ],
};

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Marquee />
        <Statement />
        <Services />
        <Work />
        <Testimonials />
        <Process />
        <About />
        <Faq />
        <Contact />
      </main>
      <JsonLd data={jsonLd} />
    </>
  );
}
