import { CardIndex } from "@/components/card-index/card-index";
import { cards } from "@/components/card-index/cards";
import { FaqList } from "@/components/faq";
import { Breadcrumbs, CtaBand, JsonLd } from "@/components/page-parts";
import { ArrowRight, PageTitle, SectionHead, TextLink } from "@/components/ui";
import { faq, faqCategories } from "@/content/faq";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { rates } from "@/lib/rates";

export const metadata = pageMetadata({
  title: "Website pricing and process FAQ",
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
      <CardIndex cards={cards} rates={rates}>
        <Breadcrumbs items={[{ name: "FAQ", path: "/faq" }]} />
        <PageTitle
          id="page-title"
          className="display mt-6 text-[clamp(2.7rem,4.5vw,4.4rem)]"
          text="What would you like to know?"
          mark={{ word: "know?", kind: "underline" }}
        />
      </CardIndex>

      <div className="site-wrap grid gap-16 py-20 sm:gap-20 sm:py-24 lg:py-28">
        <SectionHead
          id="all-questions"
          label="FAQ"
          title="Frequently asked questions"
          intro={`Straight answers about pricing, timing and how we work. Don’t see yours? We reply ${site.replyTime}.`}
          aside={
            <TextLink href="/contact">
              Ask a question <ArrowRight />
            </TextLink>
          }
        />
        {faqCategories.map((category) => {
          const id = slugify(category);
          return (
            <section
              key={category}
              id={id}
              aria-labelledby={`${id}-title`}
              className="grid scroll-mt-28 gap-x-8 gap-y-6 border-t border-fg/80 pt-5 lg:grid-cols-12"
            >
              <h3
                id={`${id}-title`}
                className="heading text-[clamp(1.9rem,3vw,2.6rem)] lg:sticky lg:top-28 lg:col-span-4 lg:self-start"
              >
                {category}
              </h3>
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
