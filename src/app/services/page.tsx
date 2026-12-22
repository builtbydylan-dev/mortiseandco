import { AddingMachine } from "@/components/adding-machine/adding-machine";
import { FaqList } from "@/components/faq";
import { Breadcrumbs, CtaBand, JsonLd } from "@/components/page-parts";
import { Process } from "@/components/process";
import { ExtrasList, OnePagePackage, price, ServiceList, WebsitePackage } from "@/components/services";
import { ArrowRight, RiseWords, Section, TextLink } from "@/components/ui";
import { faq } from "@/content/faq";
import { getProject } from "@/content/projects";
import { audiences, extras, services } from "@/content/services";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { rates } from "@/lib/rates";
import { siteUrl } from "@/lib/site-url";

export const metadata = pageMetadata({
  title: "Services and pricing",
  description:
    "One-page websites for $200, full websites from $500, a $75/mo care plan with SEO included, plus logos, digital business cards and email, for small businesses, churches & ministries, and startups.",
  path: "/services",
});

const all = [...services, ...extras];

const pricingQuestions = [
  "How much does a website cost?",
  "Should I get a one-page site or a full website?",
  "Do I have to sign up for a care plan?",
  "I already have a website. Can you help?",
  "Do you handle domains and hosting?",
];

/** "from $250" → a schema.org starting price; "$75/mo" → a set price; custom quotes get no price. */
function offer(text: string) {
  const p = price(text);
  if (p.label === "Pricing") return undefined;
  return {
    "@type": "Offer",
    priceCurrency: "USD",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      priceCurrency: "USD",
      [p.label === "Starting at" ? "minPrice" : "price"]: Number(p.value.replace(/[^0-9.]/g, "")),
      ...(p.unit === "/mo" ? { unitText: "MONTH" } : {}),
    },
  };
}

export default function ServicesPage() {
  return (
    <main id="main">
      <section aria-labelledby="page-title" data-tone="plain">
        <div className="site-wrap grid gap-x-14 gap-y-10 pt-28 pb-16 sm:pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,35rem)] lg:grid-rows-[auto_1fr] xl:gap-x-20">
          <div>
            <Breadcrumbs items={[{ name: "Services", path: "/services" }]} />
            <h1 id="page-title" className="display mt-8 text-[clamp(2.9rem,5.2vw,4.9rem)]">
              <RiseWords text="Services and pricing" mark={{ word: "pricing", kind: "underline" }} />
            </h1>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-muted">
              We design, build and look after websites for small businesses, churches &amp; ministries, and startups. Add
              up what you need, and see where it starts.
            </p>
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <AddingMachine rates={rates} />
          </div>

          <nav aria-label="Services on this page">
            <ul className="border-b border-line-strong">
              {all.map((s) => (
                <li key={s.id} className="border-t border-line-strong">
                  <a href={`#${s.id}`} className="group flex items-baseline justify-between gap-6 py-3 text-[16px]">
                    <span className="font-medium decoration-1 underline-offset-4 group-hover:underline">{s.title}</span>
                    <span className="text-right text-muted">{price(s.price).text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <Section
        id="core-services"
        label="Core services"
        title="Websites and care plans"
        intro="Most clients start with a website. The care plan is optional: it keeps your site fast, secure, up to date and easy to find on Google after launch."
      >
        <ServiceList />
        <p className="mt-10 text-[15px] text-muted">
          Prices marked “from” are starting points. Every project gets a clear, written quote after a free intro call.
        </p>
      </Section>

      <WebsitePackage />

      <OnePagePackage />

      <Section
        id="who-we-build-for"
        label="Who we work with"
        tone="cream"
        title="Small businesses, churches and startups"
        intro={`Based in ${site.location} and working with clients anywhere online.`}
      >
        {/* On wide screens the three columns share rows (subgrid), so "For example" lines up across them. */}
        <ul className="grid gap-x-8 gap-y-12 md:grid-cols-3 md:gap-y-0">
          {audiences.map((a) => (
            <li
              key={a.id}
              id={a.id}
              className="scroll-mt-28 border-t border-fg/80 pt-5 md:row-span-4 md:grid md:grid-rows-subgrid"
            >
              <h3 className="heading text-[clamp(1.7rem,2.4vw,2.1rem)]">{a.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{a.body}</p>
              <p className="pt-6 text-[14px] font-medium text-muted">For example</p>
              <ul className="mt-2 grid gap-2">
                {a.projects.map((slug) => {
                  const project = getProject(slug);
                  if (!project) return null;
                  return (
                    <li key={slug}>
                      <TextLink href={`/work/${slug}`} className="text-[15px]">
                        {project.name} <ArrowRight />
                      </TextLink>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="extras"
        label="Extras"
        title="A few extras for your brand"
        intro="Add any of these to a website project, or ask for them on their own."
      >
        <ExtrasList />
      </Section>

      <Process />

      <Section
        id="pricing-questions"
        label="Good to know"
        tone="cream"
        title="Questions about pricing"
        aside={
          <TextLink href="/faq">
            All questions <ArrowRight />
          </TextLink>
        }
      >
        <div className="grid gap-x-8 lg:grid-cols-12">
          <div className="lg:col-span-9 lg:col-start-4">
            <FaqList items={faq.filter((f) => pricingQuestions.includes(f.q))} />
          </div>
        </div>
      </Section>

      <CtaBand />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": all.map((s) => ({
            "@type": "Service",
            "@id": `${siteUrl}/services#${s.id}`,
            name: s.title,
            description: s.summary,
            url: `${siteUrl}/services#${s.id}`,
            provider: { "@id": `${siteUrl}/#business` },
            areaServed: [site.location, "United States"],
            ...(offer(s.price) ? { offers: offer(s.price) } : {}),
          })),
        }}
      />
    </main>
  );
}
