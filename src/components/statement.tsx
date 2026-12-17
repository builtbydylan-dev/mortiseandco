import type { CSSProperties } from "react";

/**
 * What we do, in one breath. The statement lights up word by word as it scrolls into view
 * (CSS scroll-driven animation; browsers without it, or with reduced motion, show it fully lit).
 */
const parts = [
  { text: "Before anyone calls, books an appointment or shows up on a Sunday,", className: "" },
  { text: "they look you up.", className: "italic text-walnut" },
  { text: "We build the website they find, and we keep looking after it once it’s live.", className: "" },
];

/** Every word, in order, with its styling, so each can light up in turn. */
const words = parts.flatMap((part) => part.text.split(" ").map((word) => ({ word, className: part.className })));

const points = [
  {
    title: "Fast on every phone",
    body: "Lean, modern code that loads quickly, so visitors stick around.",
  },
  {
    title: "Designed for you",
    body: "A design made for your business or ministry, never a template.",
  },
  {
    title: "Easy to find on Google",
    body: "Search setup, a sitemap and clean pages that search engines can read.",
  },
  {
    title: "Easy to keep current",
    body: "A simple editor for you, or changes handled for you on a care plan.",
  },
];

export function Statement() {
  return (
    <section aria-labelledby="statement-title" data-tone="plain">
      <div className="site-wrap py-20 sm:py-24 lg:py-28">
        <div className="grid gap-x-8 gap-y-4 border-t border-fg/80 pt-5 lg:grid-cols-12">
          <h2 id="statement-title" className="text-[14px] font-medium text-muted lg:col-span-3 lg:pt-2.5">
            What we do
          </h2>
          <p
            className="lit-words heading text-[clamp(1.9rem,3.9vw,3.4rem)] leading-[1.12] lg:col-span-9"
            style={{ "--words": words.length } as CSSProperties}
          >
            {words.map((w, i) => (
              <span key={i} className={`lit-word ${w.className}`} style={{ "--i": i } as CSSProperties}>
                {w.word}{" "}
              </span>
            ))}
          </p>
        </div>

        <ul className="mt-16 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {points.map((p) => (
            <li key={p.title} className="border-t border-line-strong pt-4">
              <h3 className="text-[17px] leading-snug font-semibold">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
