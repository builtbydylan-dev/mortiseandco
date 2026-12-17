import { extras, services, websitePackage } from "@/content/services";
import { site } from "@/content/site";
import { Mark } from "./marks";
import { ArrowRight, ArrowUpRight, ButtonLink, Section, TextLink } from "./ui";

/**
 * "from $250" → { label: "Starting at", value: "$250", unit: "" }; "$75/mo" → a set price
 * (label "Price", unit "/mo"). `text` is the short form, for lists.
 */
export function price(text: string) {
  const from = text.startsWith("from ");
  if (!from && !text.startsWith("$")) return { label: "Pricing", value: "Custom quote", unit: "", text: "Custom quote" };
  const [value, unit] = (from ? text.slice(5) : text).split("/");
  const u = unit ? `/${unit}` : "";
  return { label: from ? "Starting at" : "Price", value, unit: u, text: `${from ? "from " : ""}${value}${u}` };
}

/** A price set large, like a menu: "from $500", "$75 a month". `circled` draws a loop around the amount. */
function PriceTag({ text, circled = false }: { text: string; circled?: boolean }) {
  const p = price(text);
  const small = "font-sans text-[15px] font-medium tracking-normal text-muted";
  return (
    <p className="font-serif text-[clamp(2.5rem,4.6vw,4rem)] leading-none tracking-[-0.025em] whitespace-nowrap text-walnut">
      {p.label === "Starting at" ? <span className={`${small} mr-3`}>from</span> : null}
      {circled ? (
        <Mark kind="circle" delay={250} className="text-brass [--mark-weight:5]">
          {p.value}
        </Mark>
      ) : (
        p.value
      )}
      {p.unit === "/mo" ? <span className={`${small} ml-2`}>a month</span> : null}
    </p>
  );
}

/** Homepage section: the two main services and the extras, with a link to the full Services page. */
export function Services() {
  return (
    <Section
      id="services"
      label="Services"
      title="What we make, and what it costs"
      intro="Most projects start with a website. Add the care plan and we’ll keep it current and help more people find you on Google."
      aside={
        <TextLink href="/services">
          Services &amp; pricing <ArrowRight />
        </TextLink>
      }
    >
      <ServiceList />
      <h3 className="mt-14 text-[14px] font-medium text-muted">Also available</h3>
      <ExtrasList className="mt-4" />
      <p className="mt-8 text-[15px] text-muted">
        Prices are starting points. Every project gets a clear, written quote after a free intro call.
      </p>
    </Section>
  );
}

/**
 * The two main services, one ruled row each. Each row's id (e.g. #marketing-sites) can be linked to.
 * `detailed` adds who it suits and a quote link (for the Services page). The website row also links
 * to the itemized package (#website-package on the Services page).
 */
export function ServiceList({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="grid gap-12 sm:gap-14">
      {services.map((service, i) => (
        <article key={service.id} id={service.id} className="scroll-mt-28 border-t border-fg/80 pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-4">
            <h3 className="heading text-[clamp(1.9rem,3.4vw,3rem)]">{service.title}</h3>
            <PriceTag text={service.price} circled={i === 0} />
          </div>

          <div className="mt-6 grid gap-x-8 gap-y-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[17px] leading-relaxed">{service.summary}</p>
              {detailed ? (
                <p className="mt-4 text-[15px] leading-relaxed text-muted">
                  <span className="font-semibold text-fg">A good fit if </span>
                  {service.goodFit.charAt(0).toLowerCase() + service.goodFit.slice(1)}
                </p>
              ) : null}
              <ServiceLinks id={service.id} detailed={detailed} />
            </div>
            <ul className="grid content-start gap-x-8 gap-y-2.5 text-[15px] leading-snug sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
              {service.includes.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-brass" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}

/** Under a service's summary: "Everything that's included" (websites), a quote link and the signup link. */
function ServiceLinks({ id, detailed }: { id: string; detailed: boolean }) {
  const toPackage = id === "marketing-sites";
  if (!toPackage && !detailed) return null;
  return (
    <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
      {toPackage ? (
        <TextLink href={detailed ? "#website-package" : "/services#website-package"}>
          Everything that’s included <ArrowRight />
        </TextLink>
      ) : null}
      {detailed ? (
        <TextLink href="/contact">
          Get a quote <ArrowRight />
        </TextLink>
      ) : null}
      {detailed && site.signupUrl ? (
        <TextLink href={site.signupUrl}>
          Choose a package <ArrowUpRight />
        </TextLink>
      ) : null}
    </div>
  );
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Services page: everything that comes with a website, in groups, then what's priced separately.
 * The main button goes to the Layeron signup page when `site.signupUrl` is set, otherwise to /contact.
 */
export function WebsitePackage() {
  return (
    <Section
      id="website-package"
      label="What’s included"
      tone="cream"
      title={`What’s in a ${price(services[0].price).value} website`}
      intro="All of this comes with every website. Anything beyond it is listed underneath, with its price."
    >
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {websitePackage.groups.map((group) => (
          <div key={group.title} className="border-t border-fg/80 pt-5">
            <h3 className="font-serif text-[1.55rem] leading-tight tracking-[-0.015em]">{group.title}</h3>
            <ul className="mt-4 grid gap-2.5 text-[15px] leading-snug">
              {group.items.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-brass" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-x-8 sm:mt-20 lg:grid-cols-12">
        <div className="lg:col-span-9 lg:col-start-4">
          <h3 className="text-[14px] font-medium text-muted">Priced separately</h3>
          <ul className="mt-4 border-b border-line">
            {websitePackage.notIncluded.map(({ item, price: cost }) => (
              <li key={item} className="flex items-baseline justify-between gap-6 border-t border-line py-3.5 text-[15px]">
                <span>{item}</span>
                <span className="shrink-0 text-right font-medium">{capitalize(cost)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            {site.signupUrl ? (
              <>
                <ButtonLink href={site.signupUrl}>
                  Choose a package <ArrowUpRight />
                </ButtonLink>
                <TextLink href="/contact">
                  Ask a question first <ArrowRight />
                </TextLink>
              </>
            ) : (
              <>
                <ButtonLink href="/contact">
                  Start a project <ArrowRight />
                </ButtonLink>
                <TextLink href="/process">
                  How a project goes <ArrowRight />
                </TextLink>
              </>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}

/** The extras (business cards, branding, email) as a ruled list with prices on the right. */
export function ExtrasList({
  headingLevel = "h4",
  className = "",
}: {
  headingLevel?: "h3" | "h4";
  className?: string;
}) {
  const Heading = headingLevel;
  return (
    <ul className={`border-b border-line ${className}`}>
      {extras.map((extra) => (
        <li
          key={extra.id}
          id={extra.id}
          className="grid scroll-mt-28 gap-x-8 gap-y-2 border-t border-line py-5 md:grid-cols-12 md:items-baseline"
        >
          <Heading className="font-serif text-[1.55rem] leading-tight tracking-[-0.015em] md:col-span-4">
            {extra.title}
          </Heading>
          <p className="text-[15px] leading-relaxed text-muted md:col-span-6">{extra.summary}</p>
          <p className="text-[15px] font-medium md:col-span-2 md:text-right">{price(extra.price).text}</p>
        </li>
      ))}
    </ul>
  );
}
