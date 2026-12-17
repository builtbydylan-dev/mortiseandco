import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { HeroCollage } from "./hero-collage";
import { Note } from "./marks";
import { ArrowRight, ButtonLink, RiseWords, TextLink } from "./ui";

/** The short facts beside the hero, set like a spec sheet. */
const facts = [
  { label: "One-page websites", value: "$200" },
  { label: "Full websites", value: "from $500" },
  { label: "Care, maintenance & SEO", value: "$75 a month" },
  { label: "Intro call", value: "Free" },
  { label: "Replies", value: site.replyTime.replace(/^within/, "Within") },
];

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="overflow-hidden">
      <div className="site-wrap pt-32 pb-20 sm:pt-36 sm:pb-24 lg:pt-44">
        <h1 id="hero-title" className="display text-[clamp(3rem,7.4vw,7.25rem)]">
          <RiseWords
            text="Solid websites for small businesses & churches."
            mark={{ word: "Solid", kind: "underline" }}
            accent={{ word: "&", className: "italic text-brass" }}
          />
        </h1>

        <div className="mt-12 grid grid-cols-1 gap-16 sm:mt-14 lg:grid-cols-12 lg:gap-8">
          <div className="settle lg:col-span-4" style={{ "--delay": "350ms" } as CSSProperties}>
            <p className="max-w-md text-[18px] leading-relaxed text-muted">
              Mortise &amp; Co. is a small web studio in {site.location}. We design and build websites for local
              businesses, churches and startups, and look after them once they’re live.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <ButtonLink href="#contact">
                Start a project <ArrowRight />
              </ButtonLink>
              <TextLink href="#work">See our work</TextLink>
            </div>

            <dl className="mt-12 max-w-md border-b border-line text-[14px]">
              {facts.map((f) => (
                <div key={f.label} className="flex items-baseline justify-between gap-6 border-t border-line py-2.5">
                  <dt className="text-muted">{f.label}</dt>
                  <dd className="text-right font-medium">{f.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-14 hidden justify-end lg:-mr-10 lg:flex">
              <Note trigger="load" delay={1900} arrow="right" className="text-walnut">
                all real, all live
              </Note>
            </div>
          </div>

          <div className="lg:col-span-8">
            <HeroCollage />
          </div>
        </div>
      </div>
    </section>
  );
}
