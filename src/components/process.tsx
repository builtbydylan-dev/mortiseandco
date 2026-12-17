import { process } from "@/content/process";
import { ArrowRight, Section, TextLink } from "./ui";

export function Process() {
  return (
    <Section
      id="process"
      label="Process"
      title="How a project goes"
      intro="Four steps, and you'll always know which one we're on."
      aside={
        <TextLink href="/process">
          The full process <ArrowRight />
        </TextLink>
      }
    >
      <div className="relative">
        {/* A hairline across the steps, with a brass line that draws itself in as it scrolls into view. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line-strong" />
        <div aria-hidden="true" className="draw-line absolute inset-x-0 -top-px h-[3px] bg-brass" />
        <ol className="grid gap-x-8 gap-y-12 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((step, i) => (
            <li key={step.title}>
              <span aria-hidden="true" className="block font-serif text-[3.5rem] leading-none tracking-[-0.03em] text-brass">
                {i + 1}
              </span>
              <h3 className="mt-6 text-[1.3rem] leading-tight font-semibold">{step.title}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
