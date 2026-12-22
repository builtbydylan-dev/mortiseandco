"use client";

import { useEffect, useState } from "react";
import { bookingHref } from "@/content/site";
import type { needs as content } from "@/content/process";
import { ArrowRight, ButtonLink, Check } from "./ui";

/** Ticks stay in this browser only. */
const STORE = "mortise-needs";

/**
 * "What we'll need from you" as a list to tick off, with a word on how far along that puts you. Nothing has
 * to be ticked, and without JavaScript it's simply the list.
 */
export function NeedsList({ needs }: { needs: typeof content }) {
  const [have, setHave] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORE) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the server can't know what was ticked last time
      if (Array.isArray(saved)) setHave(needs.map((n) => n.title).filter((title) => saved.includes(title)));
    } catch {
      // No storage in this browser: the list starts empty.
    }
  }, [needs]);

  const toggle = (title: string) => {
    const next = have.includes(title) ? have.filter((t) => t !== title) : [...have, title];
    setHave(next);
    try {
      localStorage.setItem(STORE, JSON.stringify(next));
    } catch {
      // It still works for this visit.
    }
  };

  const all = have.length === needs.length;
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {needs.map((n) => {
          const checked = have.includes(n.title);
          return (
            <li key={n.title}>
              <label
                className={`grid h-full cursor-pointer grid-cols-[2.25rem_1fr] gap-x-4 rounded-[10px] border p-5 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-brass sm:p-6 ${
                  checked ? "border-walnut bg-honey" : "border-line-strong bg-[#fffdf9] hover:border-fg/50"
                }`}
              >
                <input type="checkbox" checked={checked} onChange={() => toggle(n.title)} className="sr-only" />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex size-8 items-center justify-center rounded-md border-[1.5px] transition-colors duration-200 ${
                    checked ? "border-walnut bg-walnut text-honey" : "border-fg/35 text-transparent"
                  }`}
                >
                  <Check className="size-5" strokeWidth={2.6} />
                </span>
                <span>
                  <span className="block font-serif text-[1.45rem] leading-tight tracking-[-0.015em]">{n.title}</span>
                  <span className={`mt-1.5 block text-[15px] leading-relaxed ${checked ? "text-fg/80" : "text-muted"}`}>
                    {n.body}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="mt-8 flex flex-col items-start gap-6 border-t border-line-strong pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" className="heading max-w-2xl text-[clamp(1.4rem,2.3vw,1.9rem)] leading-[1.2]">
          {have.length === 0
            ? "None of it yet? That’s fine. We’ll help you pull it together."
            : all
              ? "You have everything. All that’s left is the call."
              : `You have ${have.length} of ${needs.length}. That’s plenty to start with.`}
        </p>
        <ButtonLink href={bookingHref || "/contact"} className="shrink-0">
          Book a free intro call <ArrowRight />
        </ButtonLink>
      </div>
    </>
  );
}
