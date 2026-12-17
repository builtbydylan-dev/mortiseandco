import { testimonials } from "@/content/testimonials";
import { Section } from "./ui";

/** Renders nothing until src/content/testimonials.ts has entries. */
export function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <Section id="testimonials" label="Kind words" title="What clients say">
      <ul className={`grid gap-x-8 gap-y-12 ${testimonials.length > 1 ? "md:grid-cols-2" : ""}`}>
        {testimonials.map((t) => (
          <li key={t.name + t.quote.slice(0, 20)} className="border-t border-line-strong pt-6">
            <figure>
              <blockquote className="heading text-[clamp(1.4rem,2.2vw,1.85rem)] leading-snug">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-5 text-[15px] text-muted">
                <span className="font-semibold text-fg">{t.name}</span>, {t.role}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
