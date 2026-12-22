export const clamp = (v: number, from = 0, to = 1) => Math.min(to, Math.max(from, v));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Eases from 0 to 1 as `v` does, slow at both ends. */
export const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

/** The same, but slower at the ends and faster in the middle, for the camera moving in. */
export const swoop = (v: number) => {
  const t = clamp(v);
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
};

/** How far `v` has come from one point to another, 0 to 1, eased at both ends. */
export const between = (from: number, to: number, v: number) => smooth((v - from) / (to - from));
