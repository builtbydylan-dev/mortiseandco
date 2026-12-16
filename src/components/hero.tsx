import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { HeroCollage } from "./hero-collage";
import { ArrowRight, ButtonLink, Check } from "./ui";

const stats = [
  { value: String(projects.length), label: "Sites we've built, live right now" },
  { value: "$250", label: "Websites start at" },
  { value: "1 day", label: "To hear back, on business days" },
  { value: "100%", label: "Yours to keep: domain, code and content" },
];

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-wash pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="dots pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-16 px-4 pt-28 sm:px-6 sm:pt-32 lg:grid-cols-[1fr_1.04fr] lg:gap-10 lg:pt-40">
        <div className="motion-safe:animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-brass/30 bg-surface/80 px-3.5 py-1.5 text-sm font-medium text-fg shadow-[0_1px_2px_rgb(28_21_16_/_0.06)]">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brass opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-brass" />
            </span>
            {site.availability}
          </p>

          <h1
            id="hero-title"
            className="mt-7 text-[clamp(2.75rem,6.2vw,4.75rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance"
          >
            Websites that <span className="mark-solid">work as hard</span> as you do.
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted sm:text-xl sm:leading-relaxed">
            Mortise &amp; Co. is a small web studio in {site.location}. We design, build and look after fast,
            good-looking websites for small businesses, churches &amp; ministries, and startups.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="#contact">
              Get a free quote <ArrowRight />
            </ButtonLink>
            <ButtonLink href="#work" variant="secondary">
              See our work
            </ButtonLink>
          </div>

          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5 text-[15px] text-muted">
            {site.promises.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-honey text-walnut">
                  <Check className="size-3" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <HeroCollage />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pt-20 pb-16 sm:px-6 sm:pb-20 lg:pt-24">
        <Stats />
      </div>
    </section>
  );
}

/** Four quick facts in a white strip. */
export function Stats() {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-[0_20px_50px_-30px_rgb(28_21_16_/_0.35)] lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse justify-end bg-surface px-5 py-6 sm:px-7 sm:py-7">
          <dt className="mt-2 max-w-[14rem] text-[14px] leading-snug text-muted sm:text-[15px]">{s.label}</dt>
          <dd className="text-[clamp(2rem,3.6vw,2.75rem)] leading-none font-semibold tracking-[-0.04em] text-walnut">
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
