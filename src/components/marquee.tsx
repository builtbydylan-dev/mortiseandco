import { extras, services } from "@/content/services";
import { LogoMark } from "./ui";

/**
 * A tilted honey band of what we offer, sliding slowly sideways, every other item in italic with
 * the mark between. It sits across the seam between the hero and the walnut statement below it
 * (half page color, half walnut behind it), and is cut off at the sides of the page.
 */
export function Marquee() {
  const items = [...services, ...extras].map((s) => s.title);
  // Two identical runs, each ending with the same gap, so sliding by exactly half loops seamlessly.
  const run = (copy: number) => (
    <div key={copy} className="flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
      {items.map((item, i) => (
        <span key={item} className="flex shrink-0 items-center gap-8 sm:gap-12">
          <span className={i % 2 === 1 ? "text-walnut italic" : undefined}>{item}</span>
          <LogoMark className="size-[0.42em] shrink-0" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="overflow-x-clip bg-[linear-gradient(to_bottom,var(--color-bg)_50%,var(--color-walnut)_50%)]">
      <div className="relative z-10 -mx-[5vw] -rotate-[2.5deg] border-y-2 border-ink bg-honey py-3.5 text-ink sm:py-5">
        <p className="sr-only">What we offer: {items.join(", ")}.</p>
        <div
          aria-hidden="true"
          className="marquee-track flex w-max font-serif text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.15] tracking-[-0.025em]"
        >
          {run(1)}
          {run(2)}
        </div>
      </div>
    </div>
  );
}
