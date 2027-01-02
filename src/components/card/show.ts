import { roundedRect, type Fonts } from "@/lib/canvas";
import type { Point } from "../computer/reel";
import { designs } from "../first-look/designs";
import { guessKind } from "../first-look/guess";
import type { KindId } from "../first-look/kinds";
import { bringToLife } from "../first-look/on-computer";
import { samples } from "../first-look/samples";
import { PICTURE } from "./layout";
import type { CardScreen } from "./screen";
import { createSlides, LETTERS, type Line, type Slide } from "./slides";

/*
 * What's on the card's screen, one after the other: a few lines as it starts up, Dylan saying hi, and then websites for
 * made-up places. Once somebody types a name, it's theirs, and that stays.
 */

/** Seconds Dylan is on, and a made-up website. */
const GREETING = 4.6;
const SAMPLE = 6;
/** Seconds before the tag on a made-up website types itself out, and the seconds after which it goes away again. */
const TYPES = 0.5;
const LEAVES = 3.6;
/** A website that takes longer than this to draw, in milliseconds, is drawn for every other frame. */
const HEAVY = 7;

/** The made-up websites it shows by itself. They look good this small, and no two in a row have the same color. */
const shelf: KindId[] = ["church", "bakery", "plumbing", "flowers", "startup", "pizza", "pets", "photo", "auto"];

/** The wall takes the color of the website that's on. These are too close to the card's own yellow, so they get another. */
const walls: Partial<Record<KindId, string>> = {
  nonprofit: "#1f8a8a",
  bar: "#4a2413",
  handy: "#2f6fe0",
  barber: "#1f4fb0",
  gym: "#2f57c9",
};
const wallFor = (kind: KindId) => walls[kind] ?? designs[kind].hues.main[0];

export function createShow({
  screen,
  fonts,
  scale,
  words,
  photo,
  still,
  onWall,
  onReady,
}: {
  screen: CardScreen;
  fonts: Fonts;
  /** How many real pixels go into one of the screen's. */
  scale: number;
  /** What it says by itself: the lines it starts up with, and then Dylan. */
  words: { startup: Line[]; hello: string[]; wall: string };
  /** Where Dylan's photo is. */
  photo: string;
  /** For visitors who prefer less motion: nothing moves, and nothing changes by itself. */
  still: boolean;
  /** The wall has to change. */
  onWall: (color: string, sign: string) => void;
  /** Something new has loaded. */
  onReady: () => void;
}) {
  const { lines, hello } = createSlides({ fonts, scale, words, photo });

  let script: ReturnType<typeof programme>;
  let up: Slide | undefined;
  let next: Slide | undefined;
  /** Seconds since the one that's on came up. */
  let since = 0;
  let asked = 0;

  /** Everything it's going to show, in order. */
  function* programme(name: string, first: boolean): Generator<() => Slide | Promise<Slide>, undefined> {
    // Someone with a card of their own doesn't have to wait as long for what's on it, or at all if nothing moves.
    if (first && !name && !still) yield () => lines(words.startup);
    if (!name || (first && !still)) yield () => hello(name ? GREETING - 2 : GREETING, still);
    if (name) {
      const kind = guessKind(name);
      const typed = name.length > LETTERS - 2 ? `${name.slice(0, LETTERS - 3).trimEnd()}…` : name;
      const design: Line = ["design", designs[kind].label.toLowerCase()];
      if (!still) yield () => lines([["whose website is it?"], [`> ${typed}`], design, ["sign", "hanging it up"]]);
      yield () => website(name, kind);
      return;
    }
    for (let i = 0; !still; i++) {
      const kind = shelf[i % shelf.length];
      yield () => website(samples[kind].name, kind, samples[kind].short);
      if (i % 3 === 2) yield () => hello(GREETING);
    }
  }

  /** A website for a name, moving. One of ours has a tag on it that says so. */
  async function website(name: string, kind: KindId, tag?: string): Promise<Slide> {
    const moving = await bringToLife(name, kind, scale < 1, PICTURE);
    const slide = { picture: moving.picture, wall: wallFor(kind), sign: tag ?? name, stays: tag ? SAMPLE : Infinity };
    if (still) {
      moving.settle();
      return slide;
    }
    const label = tag ? tagged(moving.picture, tag.toLowerCase()) : undefined;
    let now = 0;
    let waiting = 1 / 60;
    let cost = 0;
    const beat = (dt: number, mouse?: Point) => {
      now += dt;
      waiting += dt;
      if (cost > HEAVY && waiting < 0.028) return false;
      const began = performance.now();
      moving.beat(Math.min(0.05, waiting), mouse);
      label?.(now);
      cost += (performance.now() - began - cost) * 0.1;
      waiting = 0;
      return true;
    };
    beat(0);
    return { ...slide, beat };
  }

  /** What says that a website is made up. It types itself out over the corner, and goes away again. */
  function tagged(picture: HTMLCanvasElement, kind: string) {
    const pen = picture.getContext("2d")!;
    const [first, all] = ["sample ", `sample ${kind}`];
    return (now: number) => {
      const typed = Math.min(
        Math.floor((now - TYPES) / 0.04),
        all.length,
        all.length - Math.floor((now - LEAVES) / 0.02),
      );
      if (typed < 1) return;
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      pen.font = `500 54px ${fonts.mono}`;
      pen.textAlign = "left";
      pen.textBaseline = "middle";
      const letter = pen.measureText("0").width;
      const y = PICTURE.height - 126;
      pen.fillStyle = "#17110c";
      roundedRect(pen, 52, y, typed * letter + 52, 92, 12);
      pen.fill();
      pen.fillStyle = "#e2be74";
      pen.fillText(first.slice(0, typed), 78, y + 49);
      pen.fillStyle = "#f5efe4";
      pen.fillText(kind.slice(0, Math.max(0, typed - first.length)), 78 + first.length * letter, y + 49);
    };
  }

  /** Gets the next one ready while this one is on. One that can't be loaded is skipped. */
  async function prepare() {
    const mine = ++asked;
    next = undefined;
    for (let tries = 0; tries < 3 && mine === asked; tries++) {
      const { value: make } = script.next();
      if (!make) return;
      try {
        const slide = await make();
        if (mine !== asked) return;
        next = slide;
        return onReady();
      } catch (error) {
        console.error(error);
      }
    }
  }

  return {
    /** Switches over to a website for a name, or without one, to our own. The `first` time, Dylan says hi before that. */
    play(name: string, first = false) {
      script = programme(name, first);
      if (up) up.stays = 0;
      void prepare();
    },

    /** Goes on by `dt` seconds. While it's `held`, what's on stays on. */
    tick(dt: number, held: boolean, mouse?: Point) {
      since += dt;
      if (next && !screen.rolling && (!up || (since >= up.stays && !held))) {
        up = next;
        since = 0;
        screen.show(up.picture, still);
        onWall(up.wall, up.sign);
        void prepare();
      }
      if (up?.beat?.(dt, mouse)) screen.refresh();
    },
  };
}
