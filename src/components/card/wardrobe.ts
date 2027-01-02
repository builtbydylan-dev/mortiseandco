import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { loadFonts } from "@/lib/canvas";
import { firstLookPath } from "../first-look/address";
import { contrast } from "../first-look/contrast";
import { designs, type Design } from "../first-look/designs";
import { colorsFor, type Colors } from "../first-look/dressed";
import { faceVariables, fontOf, inFace, widthIn } from "../first-look/faces";
import { guessKind } from "../first-look/guess";
import { samples } from "../first-look/samples";
import { perform } from "../first-look/scenes/perform";
import { asDrawn } from "../first-look/tune";
import { cardPath, readOutfit, type Outfit } from "./address";
import { codeFor } from "./code";

/*
 * Everything the card needs to dress up as some kind of place: the moving sign, its colors and its letters. The card
 * fetches this once it's on the screen (see card.tsx), so that none of it is in the way of somebody who came to save
 * a phone number.
 */

/** An outfit off its hanger: fetched, and ready to put on. */
export type Costume = {
  outfit?: Outfit;
  design: Design;
  /** The card's colors and letters, for its style. */
  style?: CSSProperties;
};

/** Our own shop has a walnut front. */
const ours: Design = { ...designs.other, load: () => import("../first-look/scenes/ours") };

/** `mine` is what the card says in large letters, which has to fit on one line whatever they're like. */
export async function fetchCostume(outfit: Outfit | undefined, mine: string): Promise<Costume> {
  const design = outfit ? designs[outfit.kind] : ours;
  const { face, more = [] } = design;
  await Promise.all([design.load(), loadFonts([face, ...more].map((id) => fontOf(id, 100)))]);
  if (!outfit) return { design };
  const colors = colorsFor(outfit.kind, "own", asDrawn);
  const style = {
    ...colors,
    ...buttonsIn(colors),
    ...inFace(face),
    "--wide": widthIn(face)(mine).toFixed(2),
  } as CSSProperties;
  return { outfit, design, style };
}

/**
 * The card has more to press than a website does, in two colors that differ from each other and from the paper. And
 * one more, for a line of text.
 */
function buttonsIn(colors: Colors): Colors {
  const { "--paper": paper, "--paper-ink": ink, "--street": street } = colors;
  const band = [colors["--band"], colors["--band-ink"]];
  // Some have a white button, which is meant to go on the picture.
  const one = contrast(colors["--button"], paper) < 1.1 ? band : [colors["--button"], colors["--on-button"]];
  const other = street === one[0] ? band : [street, colors["--on-street"]];
  // "Save my contact" is the one that stands out.
  const [button, tile] = contrast(one[0], paper) < contrast(other[0], paper) ? [other, one] : [one, other];
  const accent = [band[0], street, button[0]].find((color) => contrast(color, paper) >= 4.5 && color !== ink) ?? ink;
  return {
    "--button": button[0],
    "--on-button": button[1],
    "--tile": tile[0],
    "--on-tile": tile[1],
    "--accent": accent,
  };
}

/** Puts the sign up, and resolves once it's there. */
export const putUp = (
  canvas: HTMLCanvasElement,
  sign: HTMLElement,
  { design, outfit }: Costume,
  signal: AbortSignal,
  say: (label: string) => void,
) => perform(canvas, sign, { design, name: outfit?.name ?? site.name, tune: asDrawn, signal, say });

/** The whole website that goes with an outfit, with their name on it or one that we made up. */
export const sitePath = ({ kind, name }: Outfit) =>
  firstLookPath({
    name: name ?? samples[kind].name,
    kind,
    picked: true,
    look: "own",
    ours: !name,
    tune: asDrawn,
  });

export { cardPath, codeFor, faceVariables, guessKind, readOutfit };
