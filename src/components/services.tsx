import { extraPages, extras, onePagePackage, plans, services, websitePackage, type Plan } from "@/content/services";
import { bookingHref } from "@/content/site";
import { ExtrasScenes } from "./extras-scenes";
import { Mark } from "./marks";
import { PageSketches } from "./page-sketches";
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

/** Homepage section: the three price cards and the extras, with a link to the full Services page. */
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
      <div className="grid gap-4 min-[900px]:grid-cols-3">
        {plans.map((plan, i) => (
          <PlanCard key={plan.service} plan={plan} main={i === 1} />
        ))}
      </div>

      <h3 className="mt-[clamp(4rem,7vw,6rem)] text-[14px] font-medium text-muted">Also available</h3>
      <ExtrasScenes>
        <ul className="mt-3 border-t border-fg">
          {alsoAvailable.map((extra) => (
            <li
              key={extra.id}
              data-scene={extra.id}
              className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-5 gap-y-3 border-b border-line-strong py-[22px] min-[701px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_auto]"
            >
              <h4 className="font-serif text-[clamp(26px,3.2vw,42px)] leading-[1.05] tracking-[-0.02em] transition-transform duration-300 group-hover:translate-x-2.5 motion-reduce:transition-none">
                {extra.title}
              </h4>
              <p className="col-span-full row-start-2 text-[16px] leading-relaxed text-muted min-[701px]:col-start-2 min-[701px]:col-end-3 min-[701px]:row-start-1">
                {extra.summary}
              </p>
              <p className="text-right text-[15px] font-semibold whitespace-nowrap">{price(extra.price).text}</p>
            </li>
          ))}
        </ul>
      </ExtrasScenes>
      <p className="mt-6 text-[14px] leading-relaxed text-muted">
        Prices marked “from” are starting points. Every project gets a clear, written quote after a free intro call.
      </p>
    </Section>
  );
}

const extra = (id: string) => extras.filter((e) => e.id === id);

/** The homepage's order: the most asked for first. */
const alsoAvailable = [...extra("branding"), extraPages, ...extra("business-cards"), ...extra("email-automations")];

/** One price card. The main one stands out in walnut, with its price circled. */
function PlanCard({ plan, main }: { plan: Plan; main: boolean }) {
  const { label, value, unit } = price(services.find((s) => s.id === plan.service)?.price ?? "");
  const small = "font-sans text-[14px] font-medium tracking-normal opacity-75";
  return (
    <article
      className={`flex flex-col gap-[18px] rounded-[10px] border p-7 ${
        main ? "border-walnut bg-walnut text-cream shadow-[8px_8px_0_0_var(--color-honey)]" : "border-line-strong bg-[#fffdf9]"
      }`}
    >
      <h3 className="text-[15px] leading-tight font-semibold">{plan.title}</h3>
      <p className="font-serif text-[clamp(48px,5vw,68px)] leading-[0.95] tracking-[-0.03em] whitespace-nowrap">
        {label === "Starting at" ? <span className={`${small} mr-3`}>from</span> : null}
        {main ? (
          <Mark kind="circle" delay={250} className="text-honey [--mark-weight:3.5]">
            {value}
          </Mark>
        ) : (
          value
        )}
        {unit === "/mo" ? <span className={`${small} ml-2`}>a month</span> : null}
        {plan.priceNote ? <span className={`${small} ml-2`}>{plan.priceNote}</span> : null}
      </p>
      <p className={`text-[15.5px] leading-[1.55] ${main ? "text-cream-muted" : "text-muted"}`}>{plan.summary}</p>
      <ul className={`mb-1 grid gap-[9px] border-t pt-[18px] text-[15px] leading-[1.45] ${main ? "border-cream/20" : "border-line"}`}>
        {plan.includes.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span
              aria-hidden="true"
              className={`mt-[0.72em] h-px w-3 shrink-0 ${main ? "bg-brass-light" : "bg-brass"}`}
            />
            {item}
          </li>
        ))}
      </ul>
      <ButtonLink href={bookingHref || "/contact"} variant={main ? "light" : "secondary"} className="mt-auto">
        {plan.button}
      </ButtonLink>
    </article>
  );
}

/**
 * Services page: the main services, one ruled row each. Each row's id (e.g. #marketing-sites) can be
 * linked to. The two website rows also link to their itemized packages further down the page.
 */
export function ServiceList() {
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
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                <span className="font-semibold text-fg">A good fit if </span>
                {service.goodFit.charAt(0).toLowerCase() + service.goodFit.slice(1)}
              </p>
              <ServiceLinks id={service.id} />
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

/** Each website row's itemized package. */
const packageFor: Record<string, string> = {
  "marketing-sites": "website-package",
  "one-page-sites": "one-page-package",
};

/** Under a service's summary: "Everything that's included" (websites), a quote link and the signup link. */
function ServiceLinks({ id }: { id: string }) {
  const toPackage = packageFor[id];
  return (
    <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
      {toPackage ? (
        <TextLink href={`#${toPackage}`}>
          Everything that’s included <ArrowRight />
        </TextLink>
      ) : null}
      <TextLink href="/contact">
        Get a quote <ArrowRight />
      </TextLink>
      {bookingHref ? (
        <TextLink href={bookingHref}>
          Choose a package <BookingArrow />
        </TextLink>
      ) : null}
    </div>
  );
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** A short list with brass dashes. */
function DashList({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`grid gap-2.5 text-[15px] leading-snug ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-brass" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** "Priced separately": a ruled list with prices on the right. */
function PricedSeparately({ items }: { items: { item: string; price: string }[] }) {
  return (
    <>
      <h3 className="text-[14px] font-medium text-muted">Priced separately</h3>
      <ul className="mt-4 border-b border-line">
        {items.map(({ item, price: cost }) => (
          <li key={item} className="flex items-baseline justify-between gap-6 border-t border-line py-3.5 text-[15px]">
            <span>{item}</span>
            <span className="shrink-0 text-right font-medium">{capitalize(cost)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** An arrow for "Choose a package": straight for the booking page here, angled when it opens Layeron. */
export function BookingArrow() {
  return bookingHref.startsWith("/") ? <ArrowRight /> : <ArrowUpRight />;
}

/** The buttons under a package: the booking page (or Layeron) when it's set up, otherwise /contact. */
function PackageActions() {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
      {bookingHref ? (
        <>
          <ButtonLink href={bookingHref}>
            Choose a package <BookingArrow />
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
  );
}

/** Services page: the pages of a full website, everything that comes with it, then what's priced separately. */
export function WebsitePackage() {
  return (
    <Section
      id="website-package"
      label="What’s included"
      tone="cream"
      title={`What’s in a ${price(services[0].price).value} website`}
      intro="All of this comes with every full website. Anything beyond it is listed underneath, with its price."
    >
      <PageSketches />
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {websitePackage.groups.map((group) => (
          <div key={group.title} className="border-t border-fg/80 pt-5">
            <h3 className="font-serif text-[1.55rem] leading-tight tracking-[-0.015em]">{group.title}</h3>
            <DashList items={group.items} className="mt-4" />
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-x-8 sm:mt-20 lg:grid-cols-12">
        <div className="lg:col-span-9 lg:col-start-4">
          <PricedSeparately items={websitePackage.notIncluded} />
          <PackageActions />
        </div>
      </div>
    </Section>
  );
}

/**
 * Services page: the one-page website, drawn as a phone showing the page's sections top to bottom,
 * beside what's included and what's priced separately.
 */
export function OnePagePackage() {
  const onePage = services.find((s) => s.id === "one-page-sites");
  return (
    <Section
      id="one-page-package"
      label="One-page websites"
      title={`What’s in a ${price(onePage?.price ?? "").value} one-page website`}
      intro="One scrolling page with the things most customers look for. We build it from a proven layout in your logo and colors, which keeps the price down and gets you live within a week of getting your content."
    >
      <div className="grid gap-x-8 gap-y-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h3 className="text-[14px] font-medium text-muted">On the page, top to bottom</h3>
          <div className="mt-5 max-w-[22rem] rounded-[2.6rem] bg-ink p-2.5 shadow-[0_24px_48px_-20px_rgb(28_21_16_/_0.55)]">
            <ol className="overflow-hidden rounded-[2.1rem] bg-bg">
              {onePagePackage.page.map((part, i) => (
                <li
                  key={part}
                  className={`flex gap-4 px-6 text-[15px] leading-snug ${
                    i === 0 ? "bg-walnut pt-9 pb-5 text-cream" : "border-t border-line py-3.5"
                  } ${i === onePagePackage.page.length - 1 ? "pb-8" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-4 shrink-0 font-serif text-[1.2rem] leading-[1.1] ${i === 0 ? "text-brass-light" : "text-brass-deep"}`}
                  >
                    {i + 1}
                  </span>
                  {part}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <h3 className="border-t border-fg/80 pt-5 font-serif text-[1.55rem] leading-tight tracking-[-0.015em]">
            Included
          </h3>
          <DashList items={onePagePackage.included} className="mt-4" />
          <div className="mt-14">
            <PricedSeparately items={onePagePackage.notIncluded} />
          </div>
          <PackageActions />
        </div>
      </div>
    </Section>
  );
}

/** Services page: the extras (business cards, branding, email) as a ruled list with prices on the right. */
export function ExtrasList() {
  return (
    <ul className="border-b border-line">
      {extras.map((extra) => (
        <li
          key={extra.id}
          id={extra.id}
          className="grid scroll-mt-28 gap-x-8 gap-y-2 border-t border-line py-5 md:grid-cols-12 md:items-baseline"
        >
          <h3 className="font-serif text-[1.55rem] leading-tight tracking-[-0.015em] md:col-span-4">{extra.title}</h3>
          <p className="text-[15px] leading-relaxed text-muted md:col-span-6">{extra.summary}</p>
          <p className="text-[15px] font-medium md:col-span-2 md:text-right">{price(extra.price).text}</p>
        </li>
      ))}
    </ul>
  );
}
