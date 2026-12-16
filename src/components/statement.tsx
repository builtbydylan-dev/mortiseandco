import type { CSSProperties } from "react";
import { Check, Cross, SectionLabel } from "./ui";

/**
 * The problem and the fix. The statement lights up word by word as it scrolls into view
 * (CSS scroll-driven animation; browsers without it, or with reduced motion, show it fully lit).
 */
const lead = "Most small business websites are slow, generic and hard to change.";
const answer = "We build the opposite:";
const rest = "fast, good-looking sites made for how you actually work, and cared for long after launch.";

/** Every word, in order, with its styling, so each can light up in turn. */
const words = [
  { text: lead, className: "" },
  { text: answer, className: "text-walnut" },
  { text: rest, className: "" },
].flatMap((part) => part.text.split(" ").map((word) => ({ word, className: part.className })));

const fixes = [
  {
    problem: "Slow to load",
    fix: "Fast on every phone",
    detail: "Lean, modern code that loads quickly, so visitors stick around.",
  },
  {
    problem: "Looks like everyone else",
    fix: "Designed for you",
    detail: "A custom design that fits your business, never a template.",
  },
  {
    problem: "Hard to find on Google",
    fix: "Built to be found",
    detail: "Search setup, a sitemap and clean pages that search engines can read.",
  },
  {
    problem: "A pain to update",
    fix: "Easy to keep fresh",
    detail: "We can set up a simple editor for you, or handle changes with a care plan.",
  },
];

export function Statement() {
  return (
    <section aria-labelledby="fix-title">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
        <SectionLabel as="h2" id="fix-title" label="The problem & the fix" />
        <p
          className="lit-words mt-8 max-w-5xl text-[clamp(1.85rem,4.1vw,3.3rem)] leading-[1.14] font-medium tracking-[-0.035em] text-fg"
          style={{ "--words": words.length } as CSSProperties}
        >
          {words.map((w, i) => (
            <span key={i} className={`lit-word ${w.className}`} style={{ "--i": i } as CSSProperties}>
              {w.word}{" "}
            </span>
          ))}
        </p>

        <ul className="reveal mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {fixes.map((f) => (
            <li
              key={f.fix}
              className="rounded-2xl border border-line bg-surface p-6 shadow-[0_18px_40px_-32px_rgb(28_21_16_/_0.45)]"
            >
              <p className="flex items-center gap-2.5 text-[15px] text-muted">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-rose/10 text-rose">
                  <Cross className="size-3.5" />
                </span>
                <span className="line-through decoration-rose/40">{f.problem}</span>
              </p>
              <p className="mt-4 flex items-center gap-2.5 text-[19px] leading-snug font-semibold tracking-[-0.02em]">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-honey text-walnut">
                  <Check className="size-3.5" />
                </span>
                {f.fix}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{f.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
