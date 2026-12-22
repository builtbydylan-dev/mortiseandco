import { AWAY, EYE } from "./plan";

/** Where the camera stands, and how what it sees is laid out on the canvas (in CSS pixels). */
export type View = {
  /** The camera's place. It always looks straight ahead. */
  z: number;
  /** A small step aside, following the mouse. */
  aside: number;
  up: number;
  /** The point straight ahead of it, and how big a meter is on the wall you're reading. */
  x: number;
  y: number;
  meter: number;
};

/** Where a point is on the canvas. */
export function project(view: View, x: number, y: number, z: number) {
  const scale = (view.meter * AWAY) / (view.z - z);
  const near = view.meter;
  return {
    x: view.x + view.aside * near + (x - view.aside) * scale,
    y: view.y - view.up * near - (y - EYE - view.up) * scale,
    scale: scale / near,
  };
}
