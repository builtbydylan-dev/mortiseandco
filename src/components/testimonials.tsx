import { testimonials } from "@/content/testimonials";
import { Mark, Section } from "./ui";

/** Renders nothing until src/content/testimonials.ts has entries. */
export function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <Section
      id="testimonials"
      label="Kind words"
      title={
        <>
          What <Mark>clients</Mark> say
        </>
      }
    >
      <ul className={`grid gap-5 ${testimonials.length > 1 ? "md:grid-cols-2" : ""}`}>
        {testimonials.map((t) => (
          <li
            key={t.name + t.quote.slice(0, 20)}
            className="rounded-3xl border border-line bg-surface p-8 shadow-[0_18px_40px_-32px_rgb(28_21_16_/_0.45)] sm:p-10"
          >
            <figure>
              <span aria-hidden="true" className="block font-serif text-7xl leading-[0.6] text-brass">
                &ldquo;
              </span>
              <blockquote className="mt-4 text-[clamp(1.2rem,2vw,1.5rem)] leading-snug font-medium tracking-[-0.02em] text-fg">
                {t.quote}
              </blockquote>
              <figcaption className="mt-6 text-[15px] text-muted">
                <span className="font-semibold text-fg">{t.name}</span>, {t.role}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
