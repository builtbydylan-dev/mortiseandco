import type { ReactNode } from "react";

/** Draws something `count` times in a circle, the first one at the top (or `from` degrees on from there). */
export const around = (count: number, draw: (i: number) => ReactNode, from = 0) =>
  Array.from({ length: count }, (_, i) => (
    <g key={i} transform={`rotate(${tidy(from + (360 / count) * i)})`}>
      {draw(i)}
    </g>
  ));

/** One decimal is plenty here, and it comes out the same on the server and in every browser. */
export const tidy = (n: number) => Math.round(n * 10) / 10;

/** The point `degrees` clockwise from the top, `r` from the middle. */
export function point(degrees: number, r: number): [x: number, y: number] {
  const angle = (degrees * Math.PI) / 180;
  return [tidy(Math.sin(angle) * r), tidy(-Math.cos(angle) * r)];
}

/** A closed curve around the middle, from how far out it is at each angle. */
export function loop(steps: number, reach: (degrees: number) => number) {
  const points = Array.from({ length: steps }, (_, i) => point((360 / steps) * i, reach((360 / steps) * i)).join(" "));
  return `M${points.join("L")}z`;
}
