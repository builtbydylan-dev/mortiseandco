import type { ComponentType, SVGProps } from "react";
import { extras, services } from "@/content/services";
import { ArrowRight, Browser, CardIcon, Check, Mail, Mark, Palette, Section, Shield, TextLink } from "./ui";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

export const serviceIcons: Record<string, IconType> = {
  "marketing-sites": Browser,
  "care-and-maintenance": Shield,
  "business-cards": CardIcon,
  branding: Palette,
  "email-automations": Mail,
};

/**
 * "from $250" → { label: "Starting at", value: "$250", unit: "" }; "$75/mo" → a set price
 * (label "Price", unit "/mo"). `text` is the short form shown on small cards and pills.
 */
export function price(text: string) {
  const from = text.startsWith("from ");
  if (!from && !text.startsWith("$")) return { label: "Pricing", value: "Custom quote", unit: "", text: "custom quote" };
  const [value, unit] = (from ? text.slice(5) : text).split("/");
  const u = unit ? `/${unit}` : "";
  return { label: from ? "Starting at" : "Price", value, unit: u, text: `${from ? "from " : ""}${value}${u}` };
}

/** Homepage section: the two main services and the extras, with a link to the full Services page. */
export function Services() {
  return (
    <Section
      id="services"
      label="Services"
      title={
        <>
          What we can <Mark>build</Mark> for you
        </>
      }
      intro="Websites that bring people through your door, the care and SEO that keep them working, and a few extras to round out your brand."
      aside={<TextLink href="/services">All services <ArrowRight /></TextLink>}
    >
      <ServiceCards />
      <h3 className="mt-16 text-[13px] font-semibold tracking-[0.16em] text-muted uppercase">Also available</h3>
      <ExtrasGrid />
      <p className="mt-10 text-muted">Prices are starting points. Every project gets a clear quote after a free intro call.</p>
    </Section>
  );
}

/** The two main services as large cards. Each card's id (e.g. #marketing-sites) can be linked to. */
export function ServiceCards() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {services.map((service) => {
        const p = price(service.price);
        const Icon = serviceIcons[service.id] ?? Browser;
        return (
          <article
            key={service.id}
            id={service.id}
            className="flex scroll-mt-28 flex-col rounded-3xl border border-line bg-surface p-7 shadow-[0_24px_60px_-40px_rgb(28_21_16_/_0.5)] sm:p-10"
          >
            <div className="flex items-start justify-between gap-6">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-honey text-walnut">
                <Icon className="size-6" />
              </span>
              <div className="text-right">
                <p className="text-[12px] font-semibold tracking-[0.16em] text-muted uppercase">{p.label}</p>
                <p className="mt-1 text-[2.5rem] leading-none font-semibold tracking-[-0.04em] text-walnut">
                  {p.value}
                  <span className="text-xl font-medium tracking-normal text-muted">{p.unit}</span>
                </p>
              </div>
            </div>

            <h3 className="mt-8 text-[1.75rem] leading-tight font-semibold tracking-[-0.03em]">{service.title}</h3>
            <p className="mt-3 text-[17px] leading-relaxed text-muted">{service.summary}</p>

            <ul className="mt-7 grid gap-3 border-t border-line pt-7 text-[15px] sm:grid-cols-2 sm:gap-x-6">
              {service.includes.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-honey text-walnut">
                    <Check className="size-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <p className="mt-7 rounded-2xl bg-raised px-5 py-4 text-[15px] leading-relaxed text-muted">
              <span className="font-semibold text-fg">Great for: </span>
              {service.goodFit}
            </p>

            <div className="mt-auto pt-7">
              <TextLink href="/contact">
                Get a quote <ArrowRight />
              </TextLink>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** The extras (business cards, branding, email) as smaller cards. */
export function ExtrasGrid({ headingLevel = "h4" }: { headingLevel?: "h3" | "h4" }) {
  const Heading = headingLevel;
  return (
    <ul className="mt-6 grid gap-5 md:grid-cols-3">
      {extras.map((extra) => {
        const p = price(extra.price);
        const Icon = serviceIcons[extra.id] ?? Browser;
        return (
          <li key={extra.id} id={extra.id} className="scroll-mt-28 rounded-3xl border border-line bg-surface/60 p-7">
            <div className="flex items-center justify-between gap-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-raised text-walnut">
                <Icon className="size-5" />
              </span>
              <p className="rounded-full bg-raised px-3 py-1 text-[13px] font-semibold text-brass-deep">
                {p.text}
              </p>
            </div>
            <Heading className="mt-5 text-xl font-semibold tracking-[-0.02em]">{extra.title}</Heading>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{extra.summary}</p>
          </li>
        );
      })}
    </ul>
  );
}
