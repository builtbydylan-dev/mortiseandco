import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2 } from "three";

/* Flat pieces with soft edges, which is all the card is made of: an outline, as thick as you like, with holes in it. */

/** A point on an outline, and which way is out of the piece there. */
type Edge = { x: number; y: number; nx: number; ny: number };
type Corner = [x: number, y: number, radius: number];

/** An outline from its corners, counterclockwise around a piece, and clockwise around a hole in one. */
export function outline(corners: Corner[], steps = 7): Edge[] {
  return corners.flatMap(([x, y, radius], i) => {
    const before = corners.at(i - 1)!;
    const after = corners[(i + 1) % corners.length];
    const from = new Vector2(x - before[0], y - before[1]).normalize();
    const to = new Vector2(after[0] - x, after[1] - y).normalize();
    const turn = Math.atan2(from.cross(to), from.dot(to));
    const start = Math.atan2(-from.x, from.y);
    const outward = Math.sign(turn);
    const reach = radius * Math.tan(Math.abs(turn) / 2);
    // The middle of the arc is inside the piece, or outside where the outline turns in.
    const middle = {
      x: x - from.x * reach - from.y * radius * outward,
      y: y - from.y * reach + from.x * radius * outward,
    };
    return Array.from({ length: steps + 1 }, (_, step) => {
      const angle = start + (turn * step) / steps;
      const [nx, ny] = [Math.cos(angle), Math.sin(angle)];
      return { x: middle.x + nx * radius * outward, y: middle.y + ny * radius * outward, nx, ny };
    });
  });
}

/** A rounded rectangle, by its middle. */
export const plate = (x: number, y: number, w: number, h: number, radius: number, steps?: number) =>
  outline(
    [
      [x - w / 2, y - h / 2, radius],
      [x + w / 2, y - h / 2, radius],
      [x + w / 2, y + h / 2, radius],
      [x - w / 2, y + h / 2, radius],
    ],
    steps,
  );

/** The same, as a hole. */
export const hole = (x: number, y: number, w: number, h: number, radius: number, steps?: number) =>
  outline(
    [
      [x - w / 2, y - h / 2, radius],
      [x - w / 2, y + h / 2, radius],
      [x + w / 2, y + h / 2, radius],
      [x + w / 2, y - h / 2, radius],
    ],
    steps,
  );

/**
 * A piece between two heights, with its edges rounded by `front` and `back`, and those of its holes by `rim`. All of
 * that has to be less than the radius of the corners in the outline.
 */
export function slab(
  outer: Edge[],
  holes: Edge[][],
  [low, high]: [number, number],
  front: number,
  back: number,
  rim = front,
) {
  const points: number[] = [];
  const normals: number[] = [];
  const faces: number[] = [];
  const loops = [outer, ...holes];
  const add = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
    points.push(x, y, z);
    normals.push(nx, ny, nz);
  };

  // The flat of the front and of the back.
  for (const side of [1, -1]) {
    const z = side > 0 ? high : low;
    const first = points.length / 3;
    const inner = loops.map((loop, i) => {
      const inset = side < 0 ? back : i ? rim : front;
      return loop.map(({ x, y, nx, ny }) => new Vector2(x - nx * inset, y - ny * inset));
    });
    for (const { x, y } of inner.flat()) add(x, y, z, 0, 0, side);
    for (const [a, b, c] of ShapeUtils.triangulateShape(inner[0], inner.slice(1))) {
      faces.push(first + a, first + (side > 0 ? b : c), first + (side > 0 ? c : b));
    }
  }

  // The sides, from the front over its rounded edge to the back: how far in, how high, and which way each ring faces.
  const ROUND = 5;
  const quarter = Array.from({ length: ROUND + 1 }, (_, i) => ((i / ROUND) * Math.PI) / 2);
  for (const loop of loops) {
    const round = loop === outer ? front : rim;
    const rings = [
      ...quarter.map((a) => [round * (1 - Math.sin(a)), high - round * (1 - Math.cos(a)), Math.sin(a), Math.cos(a)]),
      ...quarter
        .toReversed()
        .map((a) => [back * (1 - Math.sin(a)), low + back * (1 - Math.cos(a)), Math.sin(a), -Math.cos(a)]),
    ];
    const first = points.length / 3;
    const n = loop.length;
    for (const [inset, z, out, up] of rings) {
      for (const { x, y, nx, ny } of loop) add(x - nx * inset, y - ny * inset, z, nx * out, ny * out, up);
    }
    for (let ring = 0; ring < rings.length - 1; ring++) {
      for (let i = 0; i < n; i++) {
        const a = first + ring * n + i;
        const b = first + ring * n + ((i + 1) % n);
        faces.push(a, a + n, b, b, a + n, b + n);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(points), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  geometry.setIndex(faces);
  return geometry;
}
