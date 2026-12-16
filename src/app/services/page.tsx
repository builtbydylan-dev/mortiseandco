import { FaqList } from "@/components/faq";
import { CtaBand, JsonLd, PageHero } from "@/components/page-parts";
import { Process } from "@/components/process";
import { ExtrasGrid, price, ServiceCards, serviceIcons } from "@/components/services";
import { ArrowRight, Browser, ButtonLink, Mark, Section, TextLink } from "@/components/ui";
import { faq } from "@/content/faq";
import { getProject } from "@/content/projects";
import { audiences, extras, services } from "@/content/services";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

export const metadata = pageMetadata({
  title: "Services and pricing",
  description:
    "Websites from $400, a $75/mo care plan with SEO included, plus logos, digital business cards and email, for small businesses, churches & ministries, and startups.",
  path: "/services",
});

const all = [...services, ...extras];

const pricingQuestions = [
  "How much does a website cost?",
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
      <PageHero
        crumbs={[{ name: "Services", path: "/services" }]}
        label="Services"
        title={
          <>
            Websites that bring people <Mark>to your door</Mark>
          </>
        }
        intro="We design, build and look after websites for small businesses, churches & ministries, and startups, plus the logos, cards and emails that round out your brand."
        actions={
          <>
            <ButtonLink href="/contact">
              Get a free quote <ArrowRight />
            </ButtonLink>
            <ButtonLink href="/work" variant="secondary">
              See our work
            </ButtonLink>
          </>
        }
      >
        <nav aria-label="Services on this page" className="mt-14">
          <ul className="flex flex-wrap gap-2.5">
            {all.map((s) => {
              const p = price(s.price);
              const Icon = serviceIcons[s.id] ?? Browser;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/85 py-2 pr-4 pl-2 text-[15px] font-medium shadow-[0_1px_2px_rgb(28_21_16_/_0.06)] transition-colors hover:border-line-strong"
                  >
                    <span className="flex size-7 items-center justify-center rounded-full bg-honey text-walnut">
                      <Icon className="size-4" />
                    </span>
                    {s.title}
                    <span className="text-muted">
                      {p.text}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </PageHero>

      <Section
        id="core-services"
        label="Core services"
        title={
          <>
            A great website, and the care that <Mark>keeps it working</Mark>
          </>
        }
        intro="Most clients start with a website. A care plan is there if you'd like us to keep it fast, secure, up to date and easy to find on Google after launch."
      >
        <ServiceCards />
        <p className="mt-10 text-muted">
          Prices are starting points. Every project gets a clear, written quote after a free intro call.
        </p>
      </Section>

      <Section
        id="who-we-build-for"
        label="Who we build for"
        tone="cream"
        title={
          <>
            Made for small businesses, churches <Mark>&amp; startups</Mark>
          </>
        }
        intro={`Based in ${site.location} and working with clients anywhere online.`}
      >
        <ul className="grid gap-5 md:grid-cols-3">
          {audiences.map((a) => (
            <li key={a.id} id={a.id} className="flex scroll-mt-28 flex-col rounded-3xl border border-line bg-surface p-7">
              <h3 className="text-[1.4rem] leading-tight font-semibold tracking-[-0.025em]">{a.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{a.body}</p>
              <p className="mt-auto pt-6 text-[14px] font-semibold tracking-[0.12em] text-brass-deep uppercase">
                See it in action
              </p>
              <ul className="mt-3 grid gap-2">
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
        title={
          <>
            A few extras for <Mark>your brand</Mark>
          </>
        }
        intro="Add any of these to a website project, or ask for them on their own."
      >
        <ExtrasGrid headingLevel="h3" />
      </Section>

      <Process />

      <Section
        id="pricing-questions"
        label="Good to know"
        tone="cream"
        title={
          <>
            Questions about <Mark>pricing</Mark>
          </>
        }
        aside={
          <TextLink href="/faq">
            All questions <ArrowRight />
          </TextLink>
        }
      >
        <div className="max-w-3xl">
          <FaqList items={faq.filter((f) => pricingQuestions.includes(f.q))} />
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
