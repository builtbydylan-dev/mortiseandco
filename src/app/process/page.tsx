import { Board } from "@/components/board/board";
import { FaqList } from "@/components/faq";
import { NeedsList } from "@/components/needs-list";
import { CtaBand, PageHero } from "@/components/page-parts";
import { ArrowRight, ButtonLink, Section, TextLink } from "@/components/ui";
import { faq } from "@/content/faq";
import { board, needs } from "@/content/process";
import { bookingHref, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "From a free intro call to launch day in four clear steps: intro call, plan and written quote, design and build with a live preview, then launch and care. See who does what at each one.",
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
        intro="Four steps from the first call to launch day. You’ll always know whose turn it is, and what happens next."
        actions={
          <>
            <ButtonLink href={bookingHref || "/contact"}>
              Book a free intro call <ArrowRight />
            </ButtonLink>
            <TextLink href="#what-we-need">What we’ll need from you</TextLink>
          </>
        }
      />

      <Board cards={board} />

      <Section
        id="what-we-need"
        label="Before we start"
        title="What we’ll need from you"
        intro="Tick what you already have. Nothing has to be perfect or finished."
      >
        <NeedsList needs={needs} />
      </Section>

      <Section
        id="process-questions"
        label="Good to know"
        tone="cream"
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
