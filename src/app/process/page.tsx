import { FaqList } from "@/components/faq";
import { CtaBand, PageHero } from "@/components/page-parts";
import { ArrowRight, ButtonLink, Section, TextLink } from "@/components/ui";
import { faq } from "@/content/faq";
import { needs, process } from "@/content/process";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "From a free intro call to launch day in four clear steps: intro call, plan and written quote, design and build with a live preview, then launch and care.",
  path: "/process",
});

const processQuestions = [
  "How long does it take?",
  "What do you need from me to get started?",
  "Can I update the site myself?",
  "Do I have to sign up for a care plan?",
];

export default function ProcessPage() {
  return (
    <main id="main">
      <PageHero
        crumbs={[{ name: "Process", path: "/process" }]}
        label="Process"
        title="How it works"
        mark={{ word: "works", kind: "underline" }}
        intro="Four steps from the first call to launch day. Here’s what happens at each one, and what we’ll need from you along the way."
        actions={
          <ButtonLink href="/contact">
            Book a free intro call <ArrowRight />
          </ButtonLink>
        }
      />

      <section aria-labelledby="steps-title">
        <div className="site-wrap pb-20 sm:pb-24 lg:pb-28">
          <h2 id="steps-title" className="sr-only">
            The four steps
          </h2>
          <ol className="border-b border-line-strong">
            {process.map((step, i) => (
              <li key={step.title} className="grid gap-x-8 gap-y-5 border-t border-line-strong py-10 lg:grid-cols-12">
                <span
                  aria-hidden="true"
                  className="font-serif text-[clamp(4rem,7vw,6rem)] leading-[0.8] tracking-[-0.04em] text-walnut italic lg:col-span-3"
                >
                  {i + 1}
                </span>
                <div className="lg:col-span-4">
                  <p className="text-[14px] font-medium text-muted">Step {i + 1}</p>
                  <h3 className="heading mt-2 text-[clamp(1.8rem,2.8vw,2.4rem)]">{step.title}</h3>
                  <p className="mt-3 text-[17px] leading-relaxed text-muted">{step.body}</p>
                </div>
                <ul className="grid content-start gap-2.5 text-[15px] leading-snug lg:col-span-4 lg:col-start-9 lg:pt-8">
                  {step.details.map((d) => (
                    <li key={d} className="flex gap-3">
                      <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-brass" />
                      {d}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Section
        id="what-we-need"
        label="Before we start"
        tone="cream"
        title="What we’ll need from you"
        intro="Nothing has to be perfect or finished. We’ll help you fill in the gaps."
      >
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {needs.map((n) => (
            <li key={n.title} className="border-t border-line-strong pt-4">
              <h3 className="text-[17px] leading-snug font-semibold">{n.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{n.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="process-questions"
        label="Good to know"
        title="Questions about the process"
        intro={`Still wondering about something? Ask us. We reply ${site.replyTime}.`}
        aside={
          <TextLink href="/faq">
            All questions <ArrowRight />
          </TextLink>
        }
      >
        <div className="grid gap-x-8 lg:grid-cols-12">
          <div className="lg:col-span-9 lg:col-start-4">
            <FaqList items={faq.filter((f) => processQuestions.includes(f.q))} />
          </div>
        </div>
      </Section>

      <CtaBand />
    </main>
  );
}
