import { Fragment, type CSSProperties } from "react";
import { Mark } from "./marks";

/**
 * What we do, in one breath, on walnut. The statement lights up word by word as it scrolls into
 * view (CSS scroll-driven animation; browsers without it, or with reduced motion, show it fully lit),
 * and "they look you up." gets underlined once it's lit.
 */
const parts = [
  { text: "Before anyone calls, books an appointment or shows up on a Sunday,", marked: false },
  { text: "they look you up.", marked: true },
  { text: "We build the website they find, and we keep looking after it once it’s live.", marked: false },
];

const wordCount = parts.reduce((total, part) => total + part.text.split(" ").length, 0);

/** Where each part's first word falls in the whole statement, so every word lights up in turn. */
const starts = parts.map((_, p) => parts.slice(0, p).reduce((total, part) => total + part.text.split(" ").length, 0));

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
    <section id="what-we-do" aria-labelledby="statement-title" data-header="dark" className="bg-walnut text-cream">
      <div className="site-wrap py-20 sm:py-24 lg:py-28">
        <div className="grid gap-x-8 gap-y-4 border-t border-cream/25 pt-5 lg:grid-cols-12">
          <h2 id="statement-title" className="text-[14px] font-medium text-cream-muted lg:col-span-3 lg:pt-2.5">
            What we do
          </h2>
          <p
            className="lit-words heading text-[clamp(1.9rem,3.9vw,3.4rem)] leading-[1.12] lg:col-span-9"
            style={{ "--words": wordCount } as CSSProperties}
          >
            {parts.map((part, p) => {
              const words = part.text.split(" ").map((word, w) => (
                <Fragment key={w}>
                  <span className="lit-word" style={{ "--i": starts[p] + w } as CSSProperties}>
                    {word}
                  </span>
                  {w < part.text.split(" ").length - 1 ? " " : null}
                </Fragment>
              ));
              return (
                <Fragment key={p}>
                  {part.marked ? (
                    <span className="text-honey italic">
                      <Mark kind="underline" className="text-brass-light">
                        {words}
                      </Mark>
                    </span>
                  ) : (
                    words
                  )}
                  {p < parts.length - 1 ? " " : null}
                </Fragment>
              );
            })}
          </p>
        </div>

        <ul className="mt-16 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {points.map((p) => (
            <li key={p.title} className="border-t border-cream/25 pt-4">
              <h3 className="text-[17px] leading-snug font-semibold text-cream">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-cream-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
