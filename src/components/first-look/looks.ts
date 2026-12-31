import * as colors from "./colors";
import { designs } from "./designs";
import type { Face, Room } from "./fit";
import type { KindId } from "./kinds";

/*
 * The three looks every kind of place shares. Each one sets the name in a box of a fixed shape (width over
 * height), so it can be fitted without measuring the page, and has its own colors for each kind of place.
 */

type Look = {
  label: string;
  face: Face;
  room: Room;
  /** The shape of the name's box: beside the picture in a wide window, above it in a narrow one. */
  shape: { wide: number; narrow: number };
  capitals?: boolean;
  colors: Record<KindId, Record<`--${string}`, string>>;
};

export const looks = {
  sunrise: {
    label: "Sunrise",
    face: "young",
    room: { leading: 1, lines: 3, tallest: 0.52 },
    shape: { wide: 2.5, narrow: 1.85 },
    colors: colors.sunrise,
  },
  bright: {
    label: "Big and bright",
    face: "caprasimo",
    room: { leading: 0.94, lines: 4, tallest: 0.42 },
    shape: { wide: 1.75, narrow: 1.85 },
    colors: colors.bright,
  },
  roadside: {
    label: "Roadside",
    face: "shoulders",
    room: { leading: 0.92, lines: 3, tallest: 0.86 },
    shape: { wide: 4.1, narrow: 4.1 },
    capitals: true,
    colors: colors.roadside,
  },
} satisfies Record<string, Look>;

export type SharedLookId = keyof typeof looks;

/** The design drawn for just this kind of place comes first (see designs.ts), and then the three they all share. */
export type LookId = "own" | SharedLookId;

export const sharedLookIds = Object.keys(looks) as SharedLookId[];
export const lookIds: LookId[] = ["own", ...sharedLookIds];

export const labelOf = (look: LookId, kind: KindId) => (look === "own" ? designs[kind] : looks[look]).label;
