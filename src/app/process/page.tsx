import { FaqList } from "@/components/faq";
import { CtaBand, PageHero } from "@/components/page-parts";
import { ArrowRight, ButtonLink, Check, Mark, Section, TextLink } from "@/components/ui";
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
        label="How it works"
        title={
          <>
            Simple, from the first call to <Mark>launch day</Mark>
          </>
        }
        intro="A clear, predictable process. Here's what happens at each step, and what we'll need from you along the way."
        actions={
          <ButtonLink href="/contact">
            Book a free intro call <ArrowRight />
          </ButtonLink>
        }
      />

      <section aria-labelledby="steps-title">
        <div className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 sm:pb-28 lg:pb-32">
          <h2 id="steps-title" className="sr-only">
            The four steps
          </h2>
          <div className="relative">
            {/* The line joining the step numbers, showing in the gaps between the cards. */}
            <div
              aria-hidden="true"
              className="absolute top-12 bottom-12 left-[54px] hidden w-0.5 bg-gradient-to-b from-brass via-brass-light to-brass sm:block"
            />
            <ol className="relative grid gap-6">
              {process.map((step, i) => (
                <li
                  key={step.title}
                  className="reveal relative grid gap-6 rounded-3xl border border-line bg-surface p-6 shadow-[0_24px_60px_-44px_rgb(28_21_16_/_0.5)] sm:grid-cols-[auto_1fr] sm:p-8 lg:grid-cols-[auto_1fr_1fr] lg:gap-10"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-11 items-center justify-center rounded-full bg-walnut text-[15px] font-semibold text-accent-ink ring-8 ring-surface"
                  >
                    0{i + 1}
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold tracking-[0.16em] text-brass-deep uppercase">Step {i + 1}</p>
                    <h3 className="mt-2 text-[clamp(1.6rem,2.6vw,2rem)] leading-tight font-semibold tracking-[-0.03em]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-[17px] leading-relaxed text-muted">{step.body}</p>
                  </div>
                  <ul className="grid content-start gap-3 rounded-2xl bg-raised p-5 text-[15px] sm:col-start-2 lg:col-start-3">
                    {step.details.map((d) => (
                      <li key={d} className="flex gap-2.5">
                        <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-honey text-walnut">
                          <Check className="size-3" />
                        </span>
                        {d}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Section
        id="what-we-need"
        label="Before we start"
        tone="cream"
        title={
          <>
            What we&apos;ll <Mark>need from you</Mark>
          </>
        }
        intro="Nothing has to be perfect or finished. We'll help you fill in the gaps."
      >
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {needs.map((n, i) => (
            <li key={n.title} className="rounded-3xl border border-line bg-surface p-7">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-xl bg-honey text-[15px] font-semibold text-walnut"
              >
                {i + 1}
              </span>
              <h3 className="mt-5 text-xl leading-snug font-semibold tracking-[-0.02em]">{n.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{n.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="process-questions"
        label="Good to know"
        title={
          <>
            Questions about <Mark>the process</Mark>
          </>
        }
        intro={`Still wondering about something? Ask us. We reply ${site.replyTime}.`}
        aside={
          <TextLink href="/faq">
            All questions <ArrowRight />
          </TextLink>
        }
      >
        <div className="max-w-3xl">
          <FaqList items={faq.filter((f) => processQuestions.includes(f.q))} />
        </div>
      </Section>

      <CtaBand />
    </main>
  );
}
