import { extras, services } from "@/content/services";
import { LogoMark } from "./ui";

/** A slow band of what we offer, in big type that alternates solid and outlined, with the mark between. */
export function Marquee() {
  const items = [...services, ...extras].map((s) => s.title);
  // Two identical runs, each ending with the same gap, so sliding by exactly half loops seamlessly.
  const run = (copy: number) => (
    <div key={copy} className="flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14">
      {items.map((item, i) => (
        <span key={item} className="flex shrink-0 items-center gap-10 sm:gap-14">
          <span className={i % 2 === 0 ? "text-fg" : "text-outline tracking-[-0.01em]"}>{item}</span>
          <LogoMark className="size-[0.62em] shrink-0" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="overflow-hidden border-y border-line bg-surface py-8 sm:py-10">
      <p className="sr-only">What we offer: {items.join(", ")}.</p>
      <div
        aria-hidden="true"
        className="marquee-track flex w-max text-[clamp(2.1rem,4.8vw,4rem)] leading-[1.15] font-semibold tracking-[-0.045em]"
      >
        {run(1)}
        {run(2)}
      </div>
    </div>
  );
}
