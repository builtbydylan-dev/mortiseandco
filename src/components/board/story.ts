import type { BoardCard } from "@/content/process";

/*
 * When everything on the board happens. On wide screens the page scrolls while the board stays put, and
 * this is measured in screens of scrolling. On phones the cards are simply in the page, and it's measured
 * in pixels down the page instead (see `read`).
 */

/** From one point in the scroll to another. */
export type Span = [from: number, to: number];

export type Story = {
  cards: {
    /** When it can start: everything it was waiting for is done. */
    ready: number;
    /** When each of its tasks gets checked off. */
    ticks: Span[];
    /** When it's finished and changes color. */
    done?: Span;
    /** A good moment to look at it. */
    look: number;
  }[];
  /** When the brass piece slides along each line, in the order of `linesOf`. */
  lines: Span[];
  /** Where the camera is: the whole board, or one card. It moves from each stop to the next. */
  stops: { at: number; card?: number }[];
  length: number;
};

/** The lines between the cards, as [from, to] places in the list. */
export function linesOf(cards: BoardCard[]) {
  return cards.flatMap((card, from) =>
    card.opens.map((id) => ({ from, to: cards.findIndex((c) => c.id === id), optional: !!cards.find((c) => c.id === id)?.optional })),
  );
}

/** The wide board: look at everything, visit the cards one by one, and step back again. */
export function tell(cards: BoardCard[]): Story {
  const lines = linesOf(cards);
  const story: Story = { cards: [], lines: [], stops: [{ at: 0 }, { at: 0.28 }], length: 0 };
  /** When each card finished, for the lines that leave it. */
  const finished: number[] = [];

  let at = 0.28;
  cards.forEach((card, i) => {
    const incoming = lines.flatMap((line, l) => (line.to === i ? [l] : []));
    for (const l of incoming) story.lines[l] = [finished[lines[l].from], finished[lines[l].from] + 0.4];
    const ready = Math.max(0, ...incoming.map((l) => story.lines[l][1] - 0.04));

    // The camera gets there as the last brass piece does.
    at = Math.max(at + 0.42, ready + 0.02);
    story.stops.push({ at, card: i });
    const ticks = card.optional ? [] : card.tasks.map((_, t): Span => [at + 0.05 + t * 0.095, at + 0.15 + t * 0.095]);
    const checked = ticks.at(-1)?.[1] ?? at + 0.22;
    story.cards.push({ ready, ticks, done: card.optional ? undefined : [checked, checked + 0.14], look: at + 0.03 });
    finished[i] = checked + 0.07;
    at = checked + 0.14;
    story.stops.push({ at, card: i });
  });

  story.stops.push({ at: at + 0.6 });
  story.length = at + 0.95;
  return story;
}

/** Where a card and its tasks are, in pixels from the top of the board. */
export type Place = { top: number; bottom: number; tasks: number[] };

/** The board on a phone: things happen as they pass the reading line. */
export function read(cards: BoardCard[], places: Place[]): Story {
  const lines = linesOf(cards);
  return {
    cards: cards.map((card, i) => {
      const { top, bottom, tasks } = places[i];
      return {
        ready: top,
        ticks: card.optional ? [] : tasks.map((y): Span => [y - 14, y + 26]),
        done: card.optional ? undefined : [bottom - 24, bottom + 70],
        look: top,
      };
    }),
    // Cards that sit side by side on the wide board follow each other here, so a line always comes from the card above.
    lines: lines.map(({ to }): Span => [places[to - 1].bottom - 10, places[to].top + 6]),
    stops: [],
    length: 0,
  };
}
