import { faq, type FaqItem } from "@/content/faq";
import { site } from "@/content/site";
import { ArrowRight, Mark, Plus, SectionLabel, TextLink } from "./ui";

/** Homepage section: the most-asked questions, with a link to the full FAQ page. */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-24 sm:px-6 sm:py-28 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-16 lg:py-32">
        <div className="reveal lg:sticky lg:top-28 lg:self-start">
          <SectionLabel label="FAQ" />
          <h2
            id="faq-title"
            className="mark-scope mt-5 text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance"
          >
            Questions, <Mark>answered</Mark>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Straight answers to the things people ask us most. Don&apos;t see yours?
          </p>
          <div className="mt-5 flex flex-col items-start gap-3">
            <TextLink href="/faq">
              See all questions <ArrowRight />
            </TextLink>
            <TextLink href="#contact">
              Ask us directly <ArrowRight />
            </TextLink>
          </div>
          <p className="mt-3 text-[15px] text-muted">We reply {site.replyTime}.</p>
        </div>

        <div className="reveal">
          <FaqList items={faq.filter((item) => item.home)} />
        </div>
      </div>
    </section>
  );
}

/** Questions as cards that open to show the answer. */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="grid content-start gap-3">
      {items.map((item) => (
        <details
          key={item.q}
          className="faq-item group rounded-2xl border border-line bg-surface transition-[border-color,box-shadow] open:border-line-strong open:shadow-[0_18px_40px_-30px_rgb(28_21_16_/_0.45)] hover:border-line-strong"
        >
          <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-5 sm:px-6">
            <span className="flex-1 text-[17px] leading-snug font-semibold tracking-[-0.015em] sm:text-lg">
              {item.q}
            </span>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-raised text-walnut transition-colors group-open:bg-walnut group-open:text-accent-ink">
              <Plus className="faq-marker size-4 transition-transform duration-300" />
            </span>
          </summary>
          <p className="max-w-2xl px-5 pb-6 text-[16px] leading-relaxed text-muted sm:px-6 sm:pr-16">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
