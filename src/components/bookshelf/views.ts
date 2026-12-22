import type { Page, Spread } from "./books";

/**
 * One stop while reading: a whole spread, or on a narrow screen one of its pages. A picture across both
 * pages is always shown whole.
 */
export type View = { spread: number; look: "both" | "left" | "right" };

const across = (page: Page) => page.kind === "picture" || page.kind === "sketch";

export function viewsOf(spreads: Spread[], single: boolean): View[] {
  return spreads.flatMap(({ left, right }, spread): View[] => {
    if (!single || (across(left) && across(right))) return [{ spread, look: "both" }];
    if (left.kind === "endpaper") return [{ spread, look: "right" }];
    return [
      { spread, look: "left" },
      { spread, look: "right" },
    ];
  });
}
