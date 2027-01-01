import type { FaceId } from "./faces";
import { paintIds, paints, type PaintId } from "./paint";

/*
 * What somebody can turn on their own website, on the desk that slides up from the bar (see desk.tsx): how much goes
 * on, its color, its letters, and the lights. Designs don't know about it. They're drawn one way, and what's here is
 * done to them from the outside: paint.ts has the colors, scenes/perform.ts the rest. (Only the plumber asks which
 * letters it is. Pipes aren't a font, so they have to be bent another way.)
 */

/** From calm to wild. 2 is the way the design was drawn. */
export type Energy = 0 | 1 | 2 | 3 | 4;

export type Tune = {
  energy: Energy;
  /** One of our paints, or a color of their own ("#rrggbb"). */
  paint?: PaintId | `#${string}`;
  letters?: LettersId;
  /** The lights are off. */
  dark?: boolean;
};

export const asDrawn: Tune = { energy: 2 };

export const energies = ["Calm", "Easy", "As drawn", "Loud", "Wild"];

/** What the name can be set in. A design that already has the first of the two gets the second. */
export const letters = {
  classic: { label: "Classic", faces: ["gloock", "rozha"] },
  friendly: { label: "Friendly", faces: ["bagel", "lilita"] },
  tall: { label: "Tall", faces: ["anton", "staatliches"] },
  sturdy: { label: "Sturdy", faces: ["alfa", "ultra"] },
  fancy: { label: "Fancy", faces: ["shrikhand", "lily"] },
  modern: { label: "Modern", faces: ["bricolage", "syne"] },
  showy: { label: "Showy", faces: ["limelight", "abril"] },
} satisfies Record<string, { label: string; faces: [FaceId, FaceId] }>;

export type LettersId = keyof typeof letters;
export const lettersIds = Object.keys(letters) as LettersId[];

/** The face somebody picked, if they picked one. `own` is what the name is in otherwise. */
export function lettersOf(tune: Tune, own?: FaceId): FaceId | undefined {
  if (!tune.letters) return;
  const [first, second] = letters[tune.letters].faces as FaceId[];
  return first === own ? second : first;
}

/** What the color is called, if it has been changed. */
export const colorOf = ({ paint }: Tune) =>
  paint && (paint in paints ? paints[paint as PaintId].label : `Your own (${paint})`);

/** Everything that's been changed, in words. */
export function describe(tune: Tune) {
  const changed = [
    tune.energy !== 2 && energies[tune.energy],
    colorOf(tune),
    tune.letters && `${letters[tune.letters].label} letters`,
    tune.dark && "Lights off",
  ];
  return changed.filter(Boolean).join(", ");
}

/** Anything but how it is now. It mostly turns things up, because that's where the surprises are. */
export function surprise(now: Tune): Tune {
  const other = <T>(list: readonly T[], not?: T) => {
    const rest = list.filter((it) => it !== not);
    return rest[Math.floor(Math.random() * rest.length)];
  };
  return {
    energy: other<Energy>([0, 1, 3, 3, 4, 4], now.energy),
    paint: other(paintIds, now.paint as PaintId),
    letters: Math.random() < 0.7 ? other(lettersIds, now.letters) : undefined,
    dark: Math.random() < 0.25 || undefined,
  };
}

/* ---------- in an address ---------- */

const energyWords = ["calm", "easy", "", "loud", "wild"];

export function readTune(params: Pick<URLSearchParams, "get">): Tune {
  const energy = energyWords.indexOf(params.get("energy") || "-");
  const color = params.get("color") ?? "";
  const face = params.get("letters") ?? "";
  return {
    energy: (energy < 0 ? 2 : energy) as Energy,
    paint: paintIds.includes(color as PaintId)
      ? (color as PaintId)
      : /^[0-9a-f]{6}$/i.test(color)
        ? `#${color.toLowerCase()}`
        : undefined,
    letters: lettersIds.includes(face as LettersId) ? (face as LettersId) : undefined,
    dark: params.get("lights") === "off" || undefined,
  };
}

export function writeTune({ energy, paint, letters, dark }: Tune, params: URLSearchParams) {
  if (energy !== 2) params.set("energy", energyWords[energy]);
  if (paint) params.set("color", paint.replace("#", ""));
  if (letters) params.set("letters", letters);
  if (dark) params.set("lights", "off");
}
