import { breathe, loadPicture } from "@/lib/canvas";
import { createProgram, createShape, createTexture, paintTexture, type GL } from "@/lib/gl";
import { createPace } from "@/lib/pace";
import { paintLeaves } from "./leaves";
import {
  AWAY,
  chartsOf,
  DOOR,
  EYE,
  LIGHT,
  PAINT,
  planOf,
  SIZES,
  WALL,
  wallAt,
  type Patch,
  type Shape,
  type Surface,
} from "./plan";
import { DROPS, KIND, PATCHES, penumbra, plaster, rooms } from "./shaders";
import { project, type View } from "./view";

/*
 * Draws the rooms, one moment at a time. Loaded once the page is up. walk.ts decides what each moment looks
 * like, and where things go comes from the page itself.
 */

export type Moment = {
  /** Milliseconds, as from performance.now(). */
  now: number;
  /** Seconds that have passed for the leaves and the water. */
  time: number;
  view: View;
  /** The sunlight on the wall of each room, and how much of it has arrived (0 to 1). */
  patches: Patch[][];
  sunny: number[];
  /** The picture on the wall of the second room: left, bottom, right, top, in meters. */
  picture: number[];
  /** Drops in the pool: x, z, seconds since it fell, how strong. */
  drops: number[][];
  /** How much of the picture has turned into the page (0 to 1). */
  gone: number;
};

export type RoomsScene = Awaited<ReturnType<typeof createScene>>;

/** The color of the page (--color-bg). The last door opens onto it. */
const PAGE = [250, 247, 242].map((v) => v / 255);
/** How bright the light from rooms-light.mjs is drawn: outside, then each room. */
const CALM: Record<Shape, number[]> = { wide: [0.78, 0.92, 0.86, 0.86], tall: [0.78, 0.68, 0.71, 0.67] };
/**
 * Where the shadow of the tree falls on the front wall: how far it reaches to the left, how high up it starts,
 * and how far to the right at least. It always comes in from beyond the right edge of the window.
 */
const TREE = {
  wide: { left: -2.4, top: 5.8, right: 3.4 },
  tall: { left: -0.9, top: 10.9, right: 4.3 },
};

const FRAME = { color: [0.045, 0.027, 0.017], mat: [0.86, 0.83, 0.77], edge: 0.028, out: 0.05, deep: 0.05 };

/** Sets everything up, a piece at a time, so the page keeps responding meanwhile. */
export async function createScene({
  canvas,
  shape,
  light,
  photo,
}: {
  canvas: HTMLCanvasElement;
  shape: Shape;
  /** The addresses of the pictures rooms-light.mjs made. */
  light: Record<Shape, string>;
  photo: string;
}) {
  const pictures = Promise.all([loadPicture(light[shape]), loadPicture(photo)]);
  pictures.catch(() => {}); // it's awaited below
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, stencil: false }) as GL | null;
  if (!gl) throw new Error("No WebGL");
  const walls = await createProgram(gl, rooms);
  const plasterTexture = await paintTexture(gl, 1024, plaster, { repeat: true });
  await breathe();
  const leaves = createTexture(gl, paintLeaves(1024));
  const leavesTexture = await paintTexture(gl, 1024, penumbra, { from: leaves });
  gl.deleteTexture(leaves);
  const [lightPicture, photoPicture] = await pictures;
  const lightTexture = createTexture(gl, lightPicture);
  const photoTexture = createTexture(gl, photoPicture, { small: true });
  await breathe();

  /* ---------- the building ---------- */

  const { surfaces, cells } = planOf(shape);
  const { charts, height: lightHeight } = chartsOf(surfaces);
  const size = SIZES[shape];
  const wallsAt = [0, 1, 2, 3].map((stop) => wallAt(shape, stop));

  /** Where a surface's light is in the picture: left, top, width and height, from 0 to 1. */
  const chartOf = (i: number) => {
    const chart = charts[i] ?? { x: 0, y: 0, w: 1, h: 1 };
    return [chart.x / LIGHT.width, chart.y / lightHeight, chart.w / LIGHT.width, chart.h / lightHeight];
  };

  const SIZE_OF = [3, 3, 2, 3, 2];
  type Point = [number, number, number];
  /** Two triangles between four corners. */
  function face(
    into: number[],
    corners: [Point, Point, Point, Point],
    normal: number[],
    lights: number[][],
    paint: number[],
    what: number[],
  ) {
    for (const i of [0, 1, 2, 2, 1, 3]) into.push(...corners[i], ...normal, ...lights[i], ...paint, ...what);
  }

  const points: number[] = [];
  /** Part of a surface, from and to along its two sides. */
  function part(surface: Surface, chart: number[], [a0, a1]: number[], [b0, b1]: number[]) {
    const { axis, at, side, a, b } = surface;
    const corner = (p: number, q: number): Point => (axis === 0 ? [at, q, p] : axis === 1 ? [p, at, q] : [p, q, at]);
    const lightAt = (p: number, q: number) => [
      chart[0] + ((p - a[0]) / (a[1] - a[0])) * chart[2],
      chart[1] + ((q - b[0]) / (b[1] - b[0])) * chart[3],
    ];
    const ends = [
      [a0, b0],
      [a1, b0],
      [a0, b1],
      [a1, b1],
    ];
    face(
      points,
      ends.map(([p, q]) => corner(p, q)) as [Point, Point, Point, Point],
      [0, 1, 2].map((k) => (k === axis ? side : 0)),
      ends.map(([p, q]) => lightAt(p, q)),
      PAINT[surface.paint],
      [surface.room, surface.floor ? KIND.floor : KIND.wall],
    );
  }
  surfaces.forEach((surface, i) => {
    if (!surface.seen) return;
    const cuts = (from: [number, number], holes: [number, number][]) =>
      [...new Set([...from, ...holes.flat()])].sort((p, q) => p - q);
    const across = cuts(
      surface.a,
      surface.holes.map(({ a }) => a),
    );
    const up = cuts(
      surface.b,
      surface.holes.map(({ b }) => b),
    );
    const chart = chartOf(i);
    for (let j = 0; j < across.length - 1; j++) {
      for (let k = 0; k < up.length - 1; k++) {
        const [p, q] = [(across[j] + across[j + 1]) / 2, (up[k] + up[k + 1]) / 2];
        const open = surface.holes.some(({ a, b }) => p > a[0] && p < a[1] && q > b[0] && q < b[1]);
        if (!open) part(surface, chart, [across[j], across[j + 1]], [up[k], up[k + 1]]);
      }
    }
  });
  // The sky over the skylights, and the open air behind the last door.
  for (const { min, max, sides, room } of cells) {
    const nothing = [0, 0, 0];
    const dark = [nothing, nothing, nothing, nothing].map((v) => v.slice(0, 2));
    if (room && sides[3] === "sky") {
      const y = max[1];
      const corners: [Point, Point, Point, Point] = [
        [min[0], y, min[2]],
        [max[0], y, min[2]],
        [min[0], y, max[2]],
        [max[0], y, max[2]],
      ];
      face(points, corners, [0, -1, 0], dark, nothing, [room, KIND.air]);
    }
    if (sides[4] === "daylight") {
      const z = min[2];
      const corners: [Point, Point, Point, Point] = [
        [min[0], min[1], z],
        [max[0], min[1], z],
        [min[0], max[1], z],
        [max[0], max[1], z],
      ];
      face(points, corners, [0, 0, 1], dark, nothing, [4, KIND.air]);
    }
  }
  const building = createShape(gl, SIZE_OF, points);

  /** The far, left and right walls and the ceiling of each room, for what the floors reflect. */
  const mirrored = [1, 2, 3].flatMap((room) => {
    const { sides } = cells.find((cell) => cell.room === room && cell.max[1] === size.height && cell.min[1] === 0)!;
    return [4, 0, 1, 3].map((side) => sides[side] as number);
  });

  /* ---------- the picture on the wall ---------- */

  let framed: ReturnType<typeof createShape> | undefined;
  let hung = "";

  /** Hangs the picture: the photo, a mat, and a thin frame that stands out from the wall. */
  function hang([left, bottom, right, top]: number[]) {
    const place = [left, bottom, right, top].map((v) => v.toFixed(3)).join();
    if (place === hung || right <= left) return;
    hung = place;
    const back = wallsAt[2];
    const front = back + FRAME.deep;
    const wall = cells.find((cell) => cell.room === 2 && cell.max[1] === size.height && cell.min[1] === 0)!
      .sides[4] as number;
    const chart = chartOf(wall);
    const lightOf = ([x, y]: Point) => [
      chart[0] + ((x + size.left) / (size.left + size.right)) * chart[2],
      chart[1] + (y / size.height) * chart[3],
    ];
    const made: number[] = [];
    const add = (corners: [Point, Point, Point, Point], normal: number[], paint: number[], kind: number) =>
      face(made, corners, normal, corners.map(lightOf), paint, [2, kind]);
    const box = (grow: number, z: number): [Point, Point, Point, Point] => [
      [left - grow, bottom - grow, z],
      [right + grow, bottom - grow, z],
      [left - grow, top + grow, z],
      [right + grow, top + grow, z],
    ];
    const { out, edge } = FRAME;
    // From the front backward: the frame's edge lies a little over the mat, and the mat over the photo.
    add(box(0, front - 0.012), [0, 0, 1], [0, 0, 0], KIND.photo);
    add(box(out - edge, front - 0.013), [0, 0, 1], FRAME.mat, KIND.frame);
    const [inner, outer] = [box(out - edge, front), box(out, front)];
    const far = box(out, back);
    const deep = box(out - edge, front - 0.013);
    const sides: [number, number, number[]][] = [
      [0, 1, [0, -1, 0]],
      [1, 3, [1, 0, 0]],
      [3, 2, [0, 1, 0]],
      [2, 0, [-1, 0, 0]],
    ];
    for (const [p, q, normal] of sides) {
      add([outer[p], outer[q], inner[p], inner[q]], [0, 0, 1], FRAME.color, KIND.frame);
      add([far[p], far[q], outer[p], outer[q]], normal, FRAME.color, KIND.frame);
      add(
        [inner[p], inner[q], deep[p], deep[q]],
        normal.map((v) => -v),
        FRAME.color,
        KIND.frame,
      );
    }
    if (framed) gl!.deleteVertexArray(framed.shape);
    framed = createShape(gl!, SIZE_OF, made);
  }

  /* ---------- size and sharpness ---------- */

  let width = 1;
  let height = 1;
  let ratio = 1;
  /** The most pixels to draw per CSS pixel, lowered on devices that can't keep up. */
  let sharpness = 2;
  const tooSlow = createPace();

  function applySize() {
    // No more than about five million pixels in all, however big the window.
    ratio = Math.min(window.devicePixelRatio || 1, sharpness, Math.sqrt(5e6 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }

  function keepUp(now: number) {
    if (!tooSlow(now) || ratio <= 0.75) return;
    sharpness = Math.max(0.75, ratio * 0.75);
    applySize();
  }

  /* ---------- one moment ---------- */

  const textures = [
    ["uLight", lightTexture],
    ["uPlaster", plasterTexture],
    ["uLeaves", leavesTexture],
    ["uPhoto", photoTexture],
  ] as const;
  const rects = new Float32Array(PATCHES * 3 * 4);
  const tints = new Float32Array(PATCHES * 3 * 3);
  const rings = new Float32Array(DROPS * 4);

  gl.enable(gl.DEPTH_TEST);
  walls.use();
  gl.uniform1fv(walls.at("uWalls"), wallsAt);
  gl.uniform4f(walls.at("uSize"), size.left, size.right, size.height, size.depth);
  gl.uniform4fv(walls.at("uCharts"), mirrored.flatMap(chartOf));
  gl.uniform3fv(
    walls.at("uPaints"),
    mirrored.flatMap((i) => PAINT[surfaces[i].paint]),
  );
  gl.uniform3fv(walls.at("uPage"), PAGE);
  gl.uniform1fv(walls.at("uCalm"), CALM[shape]);

  function draw(moment: Moment) {
    if (!gl || gl.isContextLost()) return;
    const { view, patches, sunny, drops, picture, time } = moment;
    keepUp(moment.now);
    hang(picture);

    rects.fill(0);
    tints.fill(0);
    patches.forEach((list, room) => {
      let i = room * PATCHES;
      for (const patch of list) {
        for (const rect of patch.rects) {
          rects.set(rect, i * 4);
          tints.set(patch.tint, i * 3);
          i++;
        }
      }
    });
    rings.fill(0);
    drops.slice(-DROPS).forEach((drop, i) => rings.set(drop, i * 4));

    // The lens: where the point straight ahead is, and how big things are, on a canvas from -1 to 1.
    const far = view.meter * AWAY;
    const lens = [
      ((view.x + view.aside * view.meter) / width) * 2 - 1,
      1 - ((view.y - view.up * view.meter) / height) * 2,
      (2 * far) / width,
      (2 * far) / height,
    ];
    const eye = [view.aside, EYE + view.up, view.z];
    // The branches reach a little over halfway across their picture.
    const tree = TREE[shape];
    const right = Math.max(tree.right, (width - view.x) / view.meter + 0.2);
    const spread = (right - tree.left) / 0.58;
    // The last door, for its glare.
    const end = wallsAt[3] - WALL;
    const near = Math.max(end + 0.4, Math.min(view.z, end + 60));
    const [low, high] = [
      project({ ...view, z: near }, -DOOR.width / 2, 0, end),
      project({ ...view, z: near }, DOOR.width / 2, DOOR.height, end),
    ];

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.86, 0.81, 0.74, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    walls.use();
    textures.forEach(([name, texture], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(walls.at(name), i);
    });
    gl.uniform3fv(walls.at("uEye"), eye);
    gl.uniform4fv(walls.at("uLens"), lens);
    gl.uniform1f(walls.at("uTime"), time);
    gl.uniform4f(walls.at("uTree"), right - spread, tree.top - spread, spread, spread);
    gl.uniform1fv(walls.at("uSunny"), [0, ...sunny]);
    gl.uniform4fv(walls.at("uRects"), rects);
    gl.uniform3fv(walls.at("uTints"), tints);
    gl.uniform4fv(walls.at("uPicture"), picture);
    gl.uniform4fv(walls.at("uDrops"), rings);
    gl.uniform4f(
      walls.at("uGlare"),
      low.x * ratio,
      (height - low.y) * ratio,
      high.x * ratio,
      (height - high.y) * ratio,
    );
    gl.uniform1f(walls.at("uReach"), (high.x - low.x) * 0.55 * ratio);
    gl.uniform1f(walls.at("uGone"), moment.gone);
    for (const thing of [framed, building]) {
      if (!thing) continue;
      gl.bindVertexArray(thing.shape);
      gl.drawArrays(gl.TRIANGLES, 0, thing.count);
    }
    gl.bindVertexArray(null);
  }

  return {
    draw,

    resize(w: number, h: number) {
      width = w;
      height = h;
      applySize();
    },
  };
}
