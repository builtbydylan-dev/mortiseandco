import { clamp, smooth } from "@/lib/ease";

/*
 * Decides what is on the computer's screen. It starts up with a few lines of text, then browses: a
 * site sits for a moment, scrolls down, and the next one rolls up, like an old TV losing its vertical
 * hold. While the page scrolls, the scroll does the browsing instead, so the sites go by as the camera
 * moves in.
 *
 * Nothing here draws anything; screen.ts paints what `screen` says.
 */

/** Seconds a site stays up, and how much longer one that moves does, and one that somebody flipped to. */
const HOLD = 5;
const MOVES = 4;
const LONGER = 4;
/** Seconds before a site starts scrolling down, and how long that takes. */
const READ = 1.9;
const SCROLL = 1.3;
/** Seconds one roll takes. */
const ROLL = 0.62;
/** How far into the page scroll (0 to 1) each next site comes up. */
const CUTS = [0.2, 0.4, 0.6];
/** Startup: how many lines there are (the text is in screen.ts) and the seconds between them. */
export const STARTUP_LINES = 6;
const LINE = 0.28;
const BRISK = 0.1;

export type Screen = {
  /** Startup: how many lines are up. -1 while the screen is off. */
  line: number;
  /** The site going out, and the one coming in or already up. -1 is the startup screen. */
  from: number;
  to: number;
  /** How far down each of them has scrolled, 0 to 1. */
  fromY: number;
  toY: number;
  /** The roll from one to the other: 0 has just started, 1 has settled. */
  roll: number;
  /** 1 when the next site comes up from below, -1 when going back. */
  direction: number;
  /** Seconds since this site came up (its name types itself out). */
  since: number;
};

export type Player = ReturnType<typeof createPlayer>;

export function createPlayer({
  still,
  onShow,
  onNext,
}: {
  /** Switch sites at once, without startup, rolling or typing (for visitors who prefer less motion). */
  still: boolean;
  /** Another site has come up. */
  onShow: (index: number) => void;
  /** It is about to move on by itself (the → key goes down). */
  onNext: () => void;
}) {
  const screen: Screen = { line: -1, from: -1, to: -1, fromY: 0, toY: 0, roll: 1, direction: 1, since: 0 };
  /** How long each site stays up, how many there are, and where in the page scroll the next one comes up. */
  let holds = [HOLD];
  let count = 1;
  let line = LINE;
  let cuts: number[] = [];
  const cutsPassed = (progress: number) => cuts.filter((cut) => progress >= cut).length;
  const wrap = (i: number) => ((i % count) + count) % count;

  /** The site for the top of the page, and how many sites the scroll has moved on from it. */
  let first = 0;
  let step = 0;
  /** Seconds this has been up: the startup, then each site. Below zero for one that somebody flipped to. */
  let time = 0;
  /** The pictures have loaded, so startup can finish. */
  let loaded = false;
  /** Where the site was scrolled to, and where the page was, when this stretch began. */
  let startY = 0;
  let startAt = 0;
  let wasMoving = false;
  let warned = false;

  function show(index: number, direction: number, y: number, progress: number) {
    const i = wrap(index);
    time = 0;
    warned = false;
    startY = y;
    startAt = progress;
    if (still) {
      Object.assign(screen, { from: i, to: i, roll: 1, toY: y });
    } else if (screen.roll < 1 && i === screen.from) {
      // Turned back halfway through a roll: roll back out the way it came.
      Object.assign(screen, {
        from: screen.to,
        to: screen.from,
        fromY: screen.toY,
        toY: screen.fromY,
        roll: 1 - screen.roll,
        direction: -screen.direction,
      });
    } else {
      if (screen.roll > 0.5) {
        screen.from = screen.to;
        screen.fromY = screen.toY;
        screen.roll = 0;
        screen.direction = direction;
      }
      screen.to = i;
    }
    screen.since = still ? 99 : 0;
    onShow(i);
  }

  const start = (progress: number) => show(first + step, 1, 0, progress);

  return {
    screen,
    /** The site that is up, or will be once startup is done. */
    get current() {
      return screen.to < 0 ? wrap(first + step) : screen.to;
    },
    /** Switch the computer on, with these sites to show. If it was on already, it starts up again. */
    turnOn({ sites, brisk }: { sites: { moves?: boolean }[]; brisk?: boolean }) {
      line = brisk ? BRISK : LINE;
      holds = sites.map(({ moves }) => (moves ? HOLD + MOVES : HOLD));
      count = sites.length;
      cuts = count > 1 ? CUTS : [];
      first = 0;
      time = 0;
      loaded = false;
      Object.assign(screen, { line: 0, from: -1, to: -1, fromY: 0, toY: 0, roll: 1, since: 0 });
    },
    /** Their pictures are here. */
    ready() {
      loaded = true;
    },
    /** One site forward (1) or back (-1). During startup: skip to the first site. */
    move(direction: number, progress: number) {
      if (!loaded) return;
      if (screen.to < 0) return start(progress);
      first = wrap(first + direction);
      show(first + step, direction, 0, progress);
      time = -LONGER;
    },
    /**
     * Moves everything on by `dt` seconds. `progress` is how far the page has scrolled through the
     * computer (0 to 1), `moving` whether it is scrolling right now, and `browse` whether the computer
     * may move on by itself.
     */
    tick(dt: number, progress: number, moving: boolean, browse: boolean) {
      if (screen.to < 0) {
        step = cutsPassed(progress);
        if (screen.line < 0) return;
        time += dt;
        screen.line = Math.floor(time / line);
        // No need to sit through the startup once the camera is on its way in.
        const seen = still || progress > 0.05 || screen.line > STARTUP_LINES + 2;
        if (loaded && seen) start(progress);
        return;
      }

      const at = cutsPassed(progress);
      if (at !== step) {
        const down = at > step;
        step = at;
        show(first + at, down ? 1 : -1, down ? 0 : 1, down ? cuts[at - 1] : cuts[at]);
      } else if (wasMoving && !moving) {
        // The page came to rest: carry on from here.
        startY = screen.toY;
        startAt = progress;
        time = Math.min(time, 0);
        warned = false;
      }
      wasMoving = moving;

      if (browse && !moving && count > 1 && step < cuts.length) {
        time += dt;
        if (time > holds[screen.to] - 0.12 && !warned) {
          warned = true;
          onNext();
        }
        if (time > holds[screen.to]) {
          first = wrap(first + 1);
          show(first + step, 1, 0, progress);
        }
      }

      const scrolledByItself = smooth((time - READ) / SCROLL);
      const scrolledByPage = (progress - startAt) / (step === cuts.length ? 0.3 : 0.2);
      screen.toY = clamp(startY + (1 - startY) * scrolledByItself + scrolledByPage);
      if (screen.roll < 1) screen.roll = Math.min(1, screen.roll + dt / ROLL);
      screen.since += dt;
    },
  };
}
