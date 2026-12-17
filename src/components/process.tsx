import { process } from "@/content/process";
import { Note } from "./marks";
import { ArrowRight, Section, TextLink } from "./ui";

export function Process() {
  return (
    <Section
      id="process"
      label="Process"
      tone="honey"
      title="How a project goes"
      intro="Four steps, and you’ll always know which one we’re on."
      aside={
        <TextLink href="/process">
          The full process <ArrowRight />
        </TextLink>
      }
    >
      <div className="relative">
        {/* A hairline across the steps, with a walnut line that draws itself in as it scrolls into view. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-fg/25" />
        <div aria-hidden="true" className="draw-line absolute inset-x-0 -top-px h-[3px] bg-walnut" />
        <ol className="grid gap-x-8 gap-y-12 pt-9 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((step, i) => (
            <li key={step.title}>
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="block font-serif text-[clamp(4.75rem,7vw,6.25rem)] leading-[0.8] tracking-[-0.04em] text-walnut italic"
                >
                  {i + 1}
                </span>
                {i === 0 ? (
                  <Note arrow="down-left" delay={300} className="mt-1 text-walnut">
                    it’s free
                  </Note>
                ) : null}
              </div>
              <h3 className="mt-6 text-[1.3rem] leading-tight font-semibold">{step.title}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-fg/75">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
