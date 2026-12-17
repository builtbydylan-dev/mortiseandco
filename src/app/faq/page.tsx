import { FaqList } from "@/components/faq";
import { CtaBand, JsonLd, PageHero } from "@/components/page-parts";
import { ArrowRight, ButtonLink } from "@/components/ui";
import { faq, faqCategories } from "@/content/faq";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Frequently asked questions",
  description:
    "Straight answers about website pricing, timelines, care plans, domains and hosting, and how we work with small businesses, churches and startups.",
  path: "/faq",
});

/** "Pricing & timing" → "pricing-timing", for linkable section ids. */
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function FaqPage() {
  return (
    <main id="main">
      <PageHero
        crumbs={[{ name: "FAQ", path: "/faq" }]}
        label="FAQ"
        title="Frequently asked questions"
        mark={{ word: "questions", kind: "circle" }}
        intro={`Straight answers about pricing, timing and how we work. Don’t see your question? Ask us. We reply ${site.replyTime}.`}
        actions={
          <ButtonLink href="/contact">
            Ask a question <ArrowRight />
          </ButtonLink>
        }
      />

      <div className="site-wrap grid gap-16 pb-20 sm:gap-20 sm:pb-24 lg:pb-28">
        {faqCategories.map((category) => {
          const id = slugify(category);
          return (
            <section
              key={category}
              id={id}
              aria-labelledby={`${id}-title`}
              className="grid scroll-mt-28 gap-x-8 gap-y-6 border-t border-fg/80 pt-5 lg:grid-cols-12"
            >
              <h2
                id={`${id}-title`}
                className="heading text-[clamp(1.9rem,3vw,2.6rem)] lg:sticky lg:top-28 lg:col-span-4 lg:self-start"
              >
                {category}
              </h2>
              <div className="lg:col-span-7 lg:col-start-6">
                <FaqList items={faq.filter((f) => f.category === category)} firstRule={false} />
              </div>
            </section>
          );
        })}
      </div>

      <CtaBand />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
    </main>
  );
}
