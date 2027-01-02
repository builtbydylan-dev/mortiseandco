import { loadPicture, makeCanvas, type Fonts, type Pen } from "@/lib/canvas";
import type { Point } from "../computer/reel";
import { PICTURE, WALL } from "./layout";

/* What the card's screen shows besides websites: the lines it starts up with, and Dylan saying hi. */

export type Slide = {
  picture: HTMLCanvasElement;
  /** Draws what it looks like `dt` seconds later, with the mouse there. Says whether anything changed. */
  beat?: (dt: number, mouse?: Point) => boolean;
  /** The color of the wall while it's on, and what it says there in giant letters. */
  wall: string;
  sign: string;
  /** Seconds before the next one. */
  stays: number;
};

/** One line, and what comes of it, if anything. */
export type Line = [text: string, result?: string];

/** How many letters fit on a line. */
export const LETTERS = 27;
/** Seconds between two lines, and how long it takes to read the last one. */
const LINE = 0.3;
const READ = 0.55;
/** Seconds before the first word, and between two of them. */
const BREATH = 0.25;
const WORD = 0.24;

export function createSlides({
  fonts,
  scale,
  words,
  photo,
}: {
  fonts: Fonts;
  /** How many real pixels go into one of the screen's. */
  scale: number;
  /** What Dylan says, and what the wall does meanwhile. */
  words: { hello: string[]; wall: string };
  /** Where Dylan's photo is. */
  photo: string;
}) {
  const loading = loadPicture(photo).catch(() => undefined);
  const idle = { wall: WALL, sign: words.wall };

  function paper(): [HTMLCanvasElement, Pen] {
    const [picture, pen] = makeCanvas(PICTURE.width * scale, PICTURE.height * scale);
    pen.scale(scale, scale);
    return [picture, pen];
  }

  /** Draws something in steps: `draw` gets how many of them there are by now. */
  function inSteps(draw: (count: number) => void, all: number, first: number, each: number) {
    let now = 0;
    let drawn = 0;
    draw(0);
    return (dt: number) => {
      now += dt;
      const count = Math.min(all, Math.max(0, Math.floor((now - first) / each) + 1));
      if (count === drawn) return false;
      draw((drawn = count));
      return true;
    };
  }

  return {
    /** Lines that come up one after the other. */
    lines(all: Line[]): Slide {
      const [picture, pen] = paper();
      const draw = (count: number) => {
        pen.fillStyle = "#17110c";
        pen.fillRect(0, 0, PICTURE.width, PICTURE.height);
        pen.font = `500 67px ${fonts.mono}`;
        pen.textBaseline = "top";
        const letter = pen.measureText("0").width;
        all.slice(0, count).forEach(([text, result], i) => {
          const y = 104 + i * 112;
          // The first line is the card's own name, and one that starts with ">" is what somebody typed.
          pen.fillStyle = !i || text.startsWith(">") ? "#e2be74" : "#e9dcc6";
          pen.fillText(text, 84, y);
          if (!result) return;
          const dots = ".".repeat(Math.max(0, LETTERS - 2 - text.length - result.length));
          pen.fillStyle = "#7d6b57";
          pen.fillText(dots, 84 + (text.length + 1) * letter, y);
          pen.fillStyle = "#e2be74";
          pen.fillText(result, 84 + LETTERS * letter - pen.measureText(result).width, y);
        });
      };
      return { ...idle, picture, stays: all.length * LINE + READ, beat: inSteps(draw, all.length, LINE, LINE) };
    },

    /** Dylan says hi, word by word, or all at once. */
    async hello(stays: number, atOnce = false): Promise<Slide> {
      const [picture, pen] = paper();
      const face = await loading;
      const said = words.hello;
      const draw = (count: number) => {
        const { width, height } = PICTURE;
        pen.fillStyle = "#1d2a20";
        pen.fillRect(0, 0, width, height);
        if (face) pen.drawImage(face, 0, -158, width, width);
        const shade = pen.createLinearGradient(0, 0, width * 0.5, 0);
        shade.addColorStop(0, "rgba(13, 21, 15, 0.72)");
        shade.addColorStop(1, "rgba(13, 21, 15, 0)");
        pen.fillStyle = shade;
        pen.fillRect(0, 0, width, height);
        pen.fillStyle = "#fbf3e4";
        pen.font = `400 154px ${fonts.serif}`;
        said.slice(0, count).forEach((word, i) => pen.fillText(word, 72, 262 + i * 162));
      };
      if (!atOnce) return { ...idle, picture, stays, beat: inSteps(draw, said.length, BREATH, WORD) };
      draw(said.length);
      return { ...idle, picture, stays };
    },
  };
}
