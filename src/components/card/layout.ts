/*
 * Where everything is on the card, for the 3D (model.ts) and for the links and buttons that lie over it (card.tsx).
 * It's 2 units wide and 3.5 high, like a business card, with its middle at 0, 0 and y going up.
 */

export const CARD = { w: 2, h: 3.5, depth: 0.3 };
/** Where its two halves meet, and the tab of the lower one that goes up into the other. */
export const JOINT = 0.1;
export const TAB = { w: 0.64, h: 0.27 };
/** How far away it's looked at from, and how far behind it the wall is, which starts out in this color. */
export const DISTANCE = 8.9;
export const BEHIND = 0.7;
export const WALL = "#21463a";

export type Spot = { x: number; y: number; w: number; h: number };

/** The opening for the screen, and how much of that its dark rim covers on every side. */
export const SCREEN: Spot = { x: 0, y: 1, w: 1.56, h: 1.08 };
export const RIM = 0.035;
/** The screen in its own pixels. The picture is on top, and the line you type on is under it. */
export const PICTURE = { width: 1280, height: 736 };
export const PROMPT = { width: 1280, height: 150 };
const pixel = SCREEN.h / (PICTURE.height + PROMPT.height);

/** A part of the screen, given in those pixels. */
const onScreen = (x: number, y: number, w: number, h: number): Spot => ({
  x: SCREEN.x - SCREEN.w / 2 + (x + w / 2) * pixel,
  y: SCREEN.y + SCREEN.h / 2 - (y + h / 2) * pixel,
  w: w * pixel,
  h: h * pixel,
});

/** The button at the end of that line. */
export const GO = { width: 356, height: 106 };
export const parts = {
  picture: onScreen(0, 0, PICTURE.width, PICTURE.height - 40),
  name: onScreen(0, PICTURE.height - 40, PROMPT.width, PROMPT.height + 40),
  go: onScreen(PROMPT.width - GO.width - 70, PICTURE.height - 40, GO.width + 70, PROMPT.height + 40),
};

/** The keys are in the same places on both sides: a wide one, and three under it. */
const wide: Spot = { x: 0, y: -0.79, w: 1.74, h: 0.37 };
const small = (column: number): Spot => ({ x: column * 0.605, y: -1.3, w: 0.53, h: 0.5 });

export const front = { save: wide, talk: small(-1), work: small(0), share: small(1) };
export const back = { send: wide, instagram: small(-1), facebook: small(0), turn: small(1) };
export const keys = { ...front, ...back };
export type KeyId = keyof typeof keys;

/** The speaker, the nameplate on the tab, and the label with the code. */
export const SPEAKER: Spot = { x: -0.635, y: JOINT + 0.14, w: 0.56, h: 0.26 };
export const BADGE: Spot = { x: 0, y: JOINT + 0.13, w: 0.5, h: 0.2 };
export const LABEL: Spot = { x: 0, y: 1.045, w: 1.18, h: 1.28 };

/** A spot as a share of the card, for CSS. */
export const place = ({ x, y, w, h }: Spot) => ({
  left: `${(((x - w / 2 + CARD.w / 2) / CARD.w) * 100).toFixed(3)}%`,
  top: `${(((CARD.h / 2 - y - h / 2) / CARD.h) * 100).toFixed(3)}%`,
  width: `${((w / CARD.w) * 100).toFixed(3)}%`,
  height: `${((h / CARD.h) * 100).toFixed(3)}%`,
});
