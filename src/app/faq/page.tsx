import { FaqList } from "@/components/faq";
import { CtaBand, JsonLd, PageHero } from "@/components/page-parts";
import { ArrowRight, ButtonLink, Mark } from "@/components/ui";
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
        title={
          <>
            Questions, <Mark>answered</Mark>
          </>
        }
        intro={`Straight answers about pricing, timing and how we work. Don't see your question? Ask us, we reply ${site.replyTime}.`}
        actions={
          <ButtonLink href="/contact">
            Ask a question <ArrowRight />
          </ButtonLink>
        }
      />

      <div className="mx-auto grid max-w-6xl gap-16 px-4 pb-24 sm:px-6 sm:pb-28 lg:pb-32">
        {faqCategories.map((category) => {
          const id = slugify(category);
          return (
            <section
              key={category}
              id={id}
              aria-labelledby={`${id}-title`}
              className="reveal grid scroll-mt-28 gap-6 lg:grid-cols-[minmax(0,320px)_1fr] lg:gap-16"
            >
              <h2
                id={`${id}-title`}
                className="text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-semibold tracking-[-0.03em] lg:sticky lg:top-28 lg:self-start"
              >
                {category}
              </h2>
              <FaqList items={faq.filter((f) => f.category === category)} />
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
