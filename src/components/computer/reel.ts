import { loadPicture, makeCanvas, type Fonts } from "@/lib/canvas";
import type { Site } from "./sites";

/** The computer's screen, in its own pixels. */
export const SCREEN = { width: 1280, height: 886 };

/** A place on the screen, in its own pixels. */
export type Point = { x: number; y: number };

/** A website that moves: a picture as large as the screen, drawn again on every beat. */
export type Moving = {
  picture: HTMLCanvasElement;
  /** Draws what it looks like `dt` seconds later, with the mouse at a point on the screen, if it's on there. */
  beat: (dt: number, mouse?: Point) => void;
};

/** Something for the computer to show: a few websites, one after the other. */
export type Reel = {
  /** What it says while it starts up: each line, and what comes of it. There are STARTUP_LINES (player.ts) of them. */
  startup: [text: string, result?: string][];
  /** It says all that a lot faster, because somebody's trying out one after the other. */
  brisk?: boolean;
  /** Every website's name tag. The number is in the accent color. */
  sites: {
    id: string;
    number: string;
    name: string;
    accent: string;
    /** It stays up a little longer. */ moves?: boolean;
  }[];
  /** A picture of each, as wide as the screen and usually taller (smaller ones for a phone). */
  pictures: (phone: boolean) => Promise<(HTMLImageElement | HTMLCanvasElement | Moving)[]>;
};

/** Our own work, which is what it shows until somebody asks to see theirs. */
export function ourWork(sites: Site[], fonts: Fonts): Reel {
  return {
    startup: [
      ["MORTISE & CO.  WORKSHOP OS 1.0"],
      ["checking joints", "ok"],
      ["loading fonts", "ok"],
      ["loading our work", `${sites.length} sites`],
      [""],
      ["press → to skip ahead"],
    ],
    sites: sites.map(({ slug, name, accent }, i) => ({
      id: slug,
      number: String(i + 1).padStart(2, "0"),
      name,
      accent,
    })),
    pictures: (phone) => Promise.all(sites.map((site) => pictureOf(site, phone, fonts))),
  };
}

/** A site's picture: the tall one, or just its name on a plain card if that can't be loaded. */
async function pictureOf(site: Site, phone: boolean, fonts: Fonts) {
  try {
    return await loadPicture(phone ? site.tallSmall : site.tall);
  } catch {
    const { width, height } = SCREEN;
    const [card, pen] = makeCanvas(width, height);
    pen.fillStyle = "#1c1510";
    pen.fillRect(0, 0, width, height);
    pen.fillStyle = site.accent;
    pen.font = `italic 400 90px ${fonts.serif}`;
    pen.textBaseline = "middle";
    pen.fillText(site.name, 77, height / 2);
    return card;
  }
}
