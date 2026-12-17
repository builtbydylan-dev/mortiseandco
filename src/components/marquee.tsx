import { extras, services } from "@/content/services";
import { LogoMark } from "./ui";

/** A slow band of what we offer in big serif type, every other item in italic, with the mark between. */
export function Marquee() {
  const items = [...services, ...extras].map((s) => s.title);
  // Two identical runs, each ending with the same gap, so sliding by exactly half loops seamlessly.
  const run = (copy: number) => (
    <div key={copy} className="flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14">
      {items.map((item, i) => (
        <span key={item} className="flex shrink-0 items-center gap-10 sm:gap-14">
          <span className={i % 2 === 1 ? "text-walnut italic" : undefined}>{item}</span>
          <LogoMark className="size-[0.4em] shrink-0" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="overflow-hidden border-y border-line py-6 sm:py-8">
      <p className="sr-only">What we offer: {items.join(", ")}.</p>
      <div
        aria-hidden="true"
        className="marquee-track flex w-max font-serif text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[1.15] tracking-[-0.025em]"
      >
        {run(1)}
        {run(2)}
      </div>
    </div>
  );
}
