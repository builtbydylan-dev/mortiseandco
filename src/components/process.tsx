import { process } from "@/content/process";
import { ArrowRight, Mark, Section, TextLink } from "./ui";

export function Process() {
  return (
    <Section
      id="process"
      label="How it works"
      title={
        <>
          Simple, from the <Mark>first call</Mark> to launch day
        </>
      }
      intro="A clear, predictable process. You'll always know what's happening and what comes next."
      aside={
        <TextLink href="/process">
          The full process <ArrowRight />
        </TextLink>
      }
    >
      <div className="relative">
        {/* A brass line from the first step to the last that draws itself in as it scrolls into view.
            Columns are (100% - 3 gaps of 40px) / 4 wide, so the last circle's center sits 25% - 52px from the right. */}
        <div aria-hidden="true" className="absolute top-[21px] right-[calc(25%-52px)] left-[22px] hidden h-0.5 bg-line lg:block" />
        <div
          aria-hidden="true"
          className="draw-line absolute top-[21px] right-[calc(25%-52px)] left-[22px] hidden h-0.5 bg-gradient-to-r from-brass via-brass-light to-brass lg:block"
        />
        <ol className="relative grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((step, i) => (
            <li key={step.title}>
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-full bg-walnut text-[15px] font-semibold text-accent-ink ring-8 ring-bg"
              >
                0{i + 1}
              </span>
              <h3 className="mt-6 text-[1.4rem] leading-tight font-semibold tracking-[-0.025em]">{step.title}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
