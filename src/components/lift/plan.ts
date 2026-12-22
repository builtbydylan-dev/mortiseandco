/*
 * The lift on the 404 page, and what's outside its doors: a floor that isn't built yet. Everything is in
 * meters. x = 0 is the middle of the doors, y = 0 the floor, and z = 0 the wall with the doors, which the
 * visitor faces from z = AWAY.
 */

/** How high the camera is, and how far from the doors it stands. */
export const EYE = 1.05;
export const AWAY = 3.4;
/** How high the doors are, and how thick the wall is that they're in. How wide they are is up to the page. */
export const DOOR = 2.05;
export const WALL = 0.3;
/** How far back the cabin goes. How high it is depends on the page, too: the ceiling is behind its header. */
export const DEPTH = 4.6;
/** Where the doors slide, behind the front of the wall, and how thick they are. */
export const TRACK = { front: -0.075, back: -0.115 };
/** The ceiling is all lamp: panes of milky glass in thin bars. How big the panes are. */
export const PANE = [0.8, 1.05];
/** How wide the brass frame around the doors is, and how far it stands out. */
export const TRIM = { width: 0.085, out: 0.03 };

/** Toward the sun: ahead, to the right. The same as in scripts/clouds.mjs. */
export const SUN = [0.7392, 0.3596, -0.5694];
/** What the picture of the sky covers, as how far to the side and up you look for each meter ahead. */
export const SKY_SPAN = [-0.58, -0.4, 0.58, 0.4];

export type Vec = [number, number, number];
export type Box = { min: Vec; max: Vec };

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({
  min: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)],
  max: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)],
});

/** How tall and wide a steel beam is, and how thick its plates are. */
export const BEAM = { height: 0.26, width: 0.2, plate: 0.028 };

/** A beam in the shape of an I, along x, y or z, as the three plates it's made of. */
export function plates(axis: 0 | 1 | 2, { min, max }: Box): Box[] {
  const { plate } = BEAM;
  const middle = [0, 1, 2].map((i) => (min[i] + max[i]) / 2);
  if (axis === 1) {
    // A column: its broad sides face front and back.
    return [
      box(min[0], min[1], max[2] - plate, max[0], max[1], max[2]),
      box(min[0], min[1], min[2], max[0], max[1], min[2] + plate),
      box(middle[0] - plate / 2, min[1], min[2] + plate, middle[0] + plate / 2, max[1], max[2] - plate),
    ];
  }
  const web: Box = { min: [...min], max: [...max] };
  const across = axis === 0 ? 2 : 0;
  web.min[across] = middle[across] - plate / 2;
  web.max[across] = middle[across] + plate / 2;
  web.min[1] += plate;
  web.max[1] -= plate;
  return [
    box(min[0], max[1] - plate, min[2], max[0], max[1], max[2]),
    box(min[0], min[1], min[2], max[0], min[1] + plate, max[2]),
    web,
  ];
}

/** The steel that's up already. `half` is half the width of the doors. */
export function frameOf(half: number) {
  const { height: h, width: w } = BEAM;
  const wide = half * 2.16;
  const near = half * 0.86;
  const beams: { axis: 0 | 1 | 2; box: Box }[] = [];
  const along = (x: number, from: number, to: number) =>
    beams.push({ axis: 2, box: box(x - w / 2, -0.03 - h, from, x + w / 2, -0.03, to) });
  // The ones across lie a little lower, so the others run over them.
  const across = (z: number) =>
    beams.push({ axis: 0, box: box(-wide - w / 2, -0.07 - h, z - w / 2, wide + w / 2, -0.07, z + w / 2) });
  const up = (x: number, z: number, top: number) =>
    beams.push({ axis: 1, box: box(x - w / 2, -0.03, z - w / 2, x + w / 2, top, z + w / 2) });
  for (const x of [-near, near]) along(x, -WALL - 0.02, -6.1);
  for (const x of [-wide, wide]) along(x, -1.4, -6.1);
  for (const z of [-2.35, -4.2, -6.2]) across(z);
  up(-wide, -6.2, 3.35);
  up(wide, -6.2, 3.05);
  up(-wide, -2.35, 3.2);
  up(wide, -2.35, 3.2);
  return beams;
}

/** The beam the crane is bringing in: how long it is, and where it hangs. */
export const LOAD = { length: 2.3, height: 0.36, width: 0.22, at: [0, 2.46, -3.1] as Vec, rope: 2.6 };

/** Paint, as light. */
export const PAINT = {
  wall: [0.36, 0.045, 0.078],
  steel: [0.53, 0.125, 0.055],
  brass: [0.88, 0.65, 0.33],
};
