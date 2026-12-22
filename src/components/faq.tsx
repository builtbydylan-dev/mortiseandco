import { faq, type FaqItem } from "@/content/faq";
import { site } from "@/content/site";
import { ArrowRight, Plus, TextLink } from "./ui";

/** Homepage section: the most-asked questions, with a link to the full FAQ page. */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title">
      <div className="site-wrap py-20 sm:py-24 lg:py-28">
        <div className="grid gap-x-8 gap-y-10 border-t border-fg/80 pt-5 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <p className="text-[14px] font-medium text-muted">FAQ</p>
            <h2 id="faq-title" className="heading mt-4 text-[clamp(2.4rem,5vw,4.25rem)]">
              Common questions
            </h2>
            <p className="mt-5 max-w-sm text-[17px] leading-relaxed text-muted">
              Don’t see yours? Ask us. We reply {site.replyTime}.
            </p>
            <div className="mt-6 flex flex-col items-start gap-3">
              <TextLink href="/faq">
                All questions <ArrowRight />
              </TextLink>
              <TextLink href="#contact">
                Ask a question <ArrowRight />
              </TextLink>
            </div>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <FaqList items={faq.filter((item) => item.home)} firstRule={false} />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Questions as a ruled list; each opens to show its answer. `firstRule={false}` drops the line above
 * the first question, for lists that sit right under a section's own rule.
 */
export function FaqList({ items, firstRule = true }: { items: FaqItem[]; firstRule?: boolean }) {
  return (
    <div className={`border-b border-line-strong ${firstRule ? "" : "[&>details:first-child]:border-t-0"}`}>
      {items.map((item) => (
        <details key={item.q} className="faq-item group border-t border-line-strong">
          <summary className="flex cursor-pointer list-none items-start gap-6 py-5 transition-colors hover:text-walnut">
            <span className="flex-1 font-serif text-[clamp(1.25rem,1.9vw,1.5rem)] leading-snug tracking-[-0.01em]">
              {item.q}
            </span>
            <Plus className="faq-marker mt-1 size-5 shrink-0 text-walnut" />
          </summary>
          <div className="max-w-2xl pr-10 pb-6">
            <p className="text-[16px] leading-relaxed text-muted">{item.a}</p>
            {item.link ? (
              <TextLink href={item.link.href} className="mt-3 text-[15px]">
                {item.link.label} <ArrowRight />
              </TextLink>
            ) : null}
          </div>
        </details>
      ))}
    </div>
  );
}
