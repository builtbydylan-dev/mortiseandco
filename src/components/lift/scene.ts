import { breathe, fontNames, loadFonts, loadPicture, makeCanvas } from "@/lib/canvas";
import { createProgram, createShape, createTexture, paintTexture, type GL } from "@/lib/gl";
import { createPace } from "@/lib/pace";
import { AWAY, DEPTH, DOOR, EYE, frameOf, LOAD, PAINT, plates, TRACK, TRIM, WALL, type Box, type Vec } from "./plan";
import { CASTERS, grain, KIND, lift, stone } from "./shaders";

/*
 * Draws the lift, one moment at a time. Loaded once the page is up. ride.ts decides what each moment looks
 * like, and where the doors are comes from the page itself.
 */

/** Where the camera stands, and how what it sees is laid out on the canvas (in CSS pixels). */
export type View = {
  z: number;
  /** A small step aside and up, following the mouse. */
  aside: number;
  up: number;
  /** The point straight ahead of it, and how big a meter is on the wall with the doors from where it stands first. */
  x: number;
  y: number;
  meter: number;
};

/** The lift, fitted to the page: half the width of the doors, and where the walls and the ceiling are. */
export type Fit = { half: number; left: number; right: number; height: number };

export type Moment = {
  /** Milliseconds, as from performance.now(), or 0 if the time since the last picture says nothing. */
  now: number;
  /** Seconds that have passed for the clouds. */
  time: number;
  view: View;
  /** How far the doors are open (0 to 1). */
  open: number;
  /** How bright the lamp is, and the day outside. */
  lamp: number;
  day: number;
  /** How many floors have gone by, and how fast they do. */
  passing: number;
  speed: number;
  /** What's behind the doors: the floor that isn't built (0), or the page the visitor picked (1). */
  there: number;
  /** How the beam on the crane hangs: how far it's turned, and how far it swings. */
  swing: [number, number];
  /** How much of the picture has turned into the page (0 to 1). */
  gone: number;
};

export type LiftScene = Awaited<ReturnType<typeof createScene>>;

/** The color of the page (--color-bg). */
const PAGE = [250, 247, 242].map((v) => v / 255);
const SIZE_OF = [3, 3, 2, 1];

/** What's painted on the beam that the crane is bringing. */
function paintStencil(width: number, height: number) {
  const [canvas, pen] = makeCanvas(width, height);
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = "#fff";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.font = `800 ${height * 0.86}px ${fontNames().sans}`;
  pen.letterSpacing = `${height * 0.08}px`;
  pen.fillText("No. 404", width / 2, height * 0.53);
  // The bridges of a stencil.
  pen.fillStyle = "#000";
  pen.fillRect(0, height * 0.47, width, height * 0.055);
  return canvas;
}

/** Sets everything up, a piece at a time, so the page keeps responding meanwhile. */
export async function createScene({ canvas, sky, fit }: { canvas: HTMLCanvasElement; sky: string; fit: Fit }) {
  const picture = loadPicture(sky);
  picture.catch(() => {}); // it's awaited below
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, stencil: false }) as GL | null;
  if (!gl) throw new Error("No WebGL");
  const program = await createProgram(gl, lift);
  const grainTexture = await paintTexture(gl, 512, grain, { repeat: true });
  await breathe();
  const stoneTexture = await paintTexture(gl, 1024, stone, { repeat: true });
  await loadFonts([`800 100px ${fontNames().sans}`]);
  const web = LOAD.height - 0.056;
  const stencilTexture = createTexture(gl, paintStencil(1024, Math.round((1024 * web) / LOAD.length)), { small: true });
  const skyTexture = createTexture(gl, await picture, { small: true });
  const sharper = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharper) {
    for (const texture of [grainTexture, stoneTexture]) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
  }
  await breathe();

  /* ---------- the lift and the steel, as flat sides ---------- */

  type Shape = ReturnType<typeof createShape>;
  let shapes: { cabin: Shape; doors: [Shape, Shape]; frame: Shape; load: Shape; sky: Shape } | undefined;
  let made = "";
  let { half, left, right, height: ceiling } = fit;
  const low = new Float32Array(CASTERS * 3);
  const high = new Float32Array(CASTERS * 3);
  let casters = 0;

  type Corners = [Vec, Vec, Vec, Vec];
  function face(into: number[], corners: Corners, normal: Vec, kind: number, uv = (p: Vec) => [p[0], p[1]]) {
    for (const i of [0, 1, 2, 2, 1, 3]) into.push(...corners[i], ...normal, ...uv(corners[i]), kind);
  }

  /** The sides of a box. `kindOf` can give a side (0 to 2, and which way it faces) a kind of its own. */
  function solid(
    into: number[],
    { min, max }: Box,
    kindOf: (axis: number, way: number) => number | undefined,
    uv?: (p: Vec) => number[],
  ) {
    for (const axis of [0, 1, 2]) {
      for (const way of [-1, 1]) {
        const kind = kindOf(axis, way);
        if (kind === undefined) continue;
        const [a, b] = [0, 1, 2].filter((i) => i !== axis);
        const corner = (p: number, q: number) => {
          const at: Vec = [0, 0, 0];
          at[axis] = way < 0 ? min[axis] : max[axis];
          at[a] = p;
          at[b] = q;
          return at;
        };
        const normal: Vec = [0, 0, 0];
        normal[axis] = way;
        const corners: Corners = [
          corner(min[a], min[b]),
          corner(max[a], min[b]),
          corner(min[a], max[b]),
          corner(max[a], max[b]),
        ];
        face(into, corners, normal, kind, uv);
      }
    }
  }

  function build() {
    const [height, depth] = [ceiling, DEPTH];
    const cabin: number[] = [];
    const front = (x0: number, y0: number, x1: number, y1: number) =>
      face(cabin, [[x0, y0, 0], [x1, y0, 0], [x0, y1, 0], [x1, y1, 0]], [0, 0, 1], KIND.wall); // prettier-ignore
    front(left, 0, -half, height);
    front(half, 0, right, height);
    front(-half, DOOR, half, height);
    for (const [x, way] of [[left, 1], [right, -1]]) // prettier-ignore
      face(cabin, [[x, 0, 0], [x, 0, depth], [x, height, 0], [x, height, depth]], [way, 0, 0], KIND.wall); // prettier-ignore
    for (const [y, way, kind] of [[0, 1, KIND.floor], [height, -1, KIND.ceiling]]) // prettier-ignore
      face(cabin, [[left, y, 0], [right, y, 0], [left, y, depth], [right, y, depth]], [0, way, 0], kind); // prettier-ignore
    // The brass frame around the doors.
    const { width: edge, out } = TRIM;
    const trim = () => KIND.trim;
    solid(cabin, { min: [-half - edge, 0, 0], max: [-half, DOOR + edge, out] }, trim);
    solid(cabin, { min: [half, 0, 0], max: [half + edge, DOOR + edge, out] }, trim);
    solid(cabin, { min: [-half, DOOR, 0], max: [half, DOOR + edge, out] }, trim);
    // The thickness of the wall.
    for (const [x, way] of [[-half, 1], [half, -1]]) // prettier-ignore
      face(cabin, [[x, 0, -WALL], [x, 0, 0], [x, DOOR, -WALL], [x, DOOR, 0]], [way, 0, 0], KIND.jamb); // prettier-ignore
    for (const [y, way] of [[0, 1], [DOOR, -1]]) // prettier-ignore
      face(cabin, [[-half, y, -WALL], [half, y, -WALL], [-half, y, 0], [half, y, 0]], [0, way, 0], KIND.jamb); // prettier-ignore

    const doors = [-1, 1].map((way) => {
      const leaf: number[] = [];
      const [x0, x1] = way < 0 ? [-half, 0] : [0, half];
      solid(
        leaf,
        { min: [x0, 0.004, TRACK.back], max: [x1, DOOR, TRACK.front] },
        (axis, to) => (axis === 1 || (axis === 2 && to < 0) || (axis === 0 && to === way) ? undefined : KIND.door),
        ([x, y]) => [Math.abs(x), y],
      );
      return createShape(gl!, SIZE_OF, leaf);
    }) as [Shape, Shape];

    const beams = frameOf(half);
    const frame: number[] = [];
    for (const { axis, box } of beams) for (const plate of plates(axis, box)) solid(frame, plate, () => KIND.steel);
    casters = 0;
    for (const { box } of beams) {
      low.set(box.min, casters * 3);
      high.set(box.max, casters * 3);
      casters++;
    }

    // The beam on the crane, hanging from where its ropes meet.
    const load: number[] = [];
    const { length, height: tall, width, rope } = LOAD;
    const body: Box = {
      min: [-length / 2, -rope - tall / 2, -width / 2],
      max: [length / 2, -rope + tall / 2, width / 2],
    };
    const [top, bottom, middle] = plates(0, body);
    solid(load, top, () => KIND.steel);
    solid(load, bottom, () => KIND.steel);
    solid(
      load,
      middle,
      (axis, way) => (axis === 2 && way > 0 ? KIND.stencil : KIND.steel),
      ([x, y]) => [x / length + 0.5, (middle.max[1] - y) / (middle.max[1] - middle.min[1])],
    );
    for (const way of [-1, 1]) {
      const [x, y] = [way * length * 0.36, body.max[1]];
      const thin = 0.009;
      face(load, [[x - thin, y, 0], [x + thin, y, 0], [-thin, 0, 0], [thin, 0, 0]], [0, 0, 1], KIND.rope); // prettier-ignore
      solid(load, { min: [x - 0.045, y, -0.06], max: [x + 0.045, y + 0.05, 0.06] }, () => KIND.rope);
    }

    const sky: number[] = [];
    face(sky, [[-1, -1, 0], [1, -1, 0], [-1, 1, 0], [1, 1, 0]], [0, 0, 1], KIND.sky); // prettier-ignore
    if (shapes) {
      for (const { shape } of [shapes.cabin, ...shapes.doors, shapes.frame, shapes.load, shapes.sky]) {
        gl!.deleteVertexArray(shape);
      }
    }
    const make = (numbers: number[]) => createShape(gl!, SIZE_OF, numbers);
    shapes = { cabin: make(cabin), doors, frame: make(frame), load: make(load), sky: make(sky) };
  }

  function setFit(next: Fit) {
    ({ half, left, right, height: ceiling } = next);
    const now = [half, left, right, ceiling].map((v) => v.toFixed(3)).join();
    if (now === made) return;
    made = now;
    build();
  }
  setFit(fit);

  /* ---------- size and sharpness ---------- */

  let width = 1;
  let height = 1;
  /** The most pixels to draw per CSS pixel, lowered on devices that can't keep up. */
  let sharpness = 2;
  const tooSlow = createPace();

  function applySize() {
    const ratio = Math.min(window.devicePixelRatio || 1, sharpness, Math.sqrt(5e6 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    return ratio;
  }
  let ratio = 1;

  function keepUp(now: number) {
    if (!tooSlow(now) || ratio <= 0.75) return;
    sharpness = Math.max(0.75, ratio * 0.75);
    ratio = applySize();
  }

  /* ---------- one moment ---------- */

  const at = (name: string) => program.at(name);
  const textures = [
    ["uSky", skyTexture],
    ["uGrain", grainTexture],
    ["uStone", stoneTexture],
    ["uStencil", stencilTexture],
  ] as const;

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  program.use();
  gl.uniform3fv(at("uPage"), PAGE);
  gl.uniform3fv(at("uWall"), PAINT.wall);
  gl.uniform3fv(at("uBrass"), PAINT.brass);
  gl.uniform3fv(at("uSteel"), PAINT.steel);

  function part({ shape, count }: Shape, move: Vec = [0, 0, 0], turn: [number, number] = [0, 0]) {
    gl!.uniform3fv(at("uMove"), move);
    gl!.uniform2fv(at("uTurn"), turn);
    gl!.bindVertexArray(shape);
    gl!.drawArrays(gl!.TRIANGLES, 0, count);
  }

  function draw(moment: Moment) {
    if (!gl || gl.isContextLost() || !shapes) return;
    const { view, open, swing } = moment;
    keepUp(moment.now);

    // The beam on the crane throws a shadow, too.
    const hook: Vec = [LOAD.at[0], LOAD.at[1] + LOAD.rope, LOAD.at[2]];
    const hangs = [hook[0] + Math.sin(swing[1]) * LOAD.rope, hook[1] - Math.cos(swing[1]) * LOAD.rope, hook[2]];
    const reach = [LOAD.length / 2, LOAD.height / 2, LOAD.width / 2];
    low.set(hangs.map((v, i) => v - reach[i]), casters * 3); // prettier-ignore
    high.set(hangs.map((v, i) => v + reach[i]), casters * 3); // prettier-ignore

    const far = view.meter * AWAY;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    program.use();
    textures.forEach(([name, texture], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(at(name), i);
    });
    gl.uniform3f(at("uEye"), view.aside, EYE + view.up, view.z);
    gl.uniform4f(
      at("uLens"),
      ((view.x + view.aside * view.meter) / width) * 2 - 1,
      1 - ((view.y - view.up * view.meter) / height) * 2,
      (2 * far) / width,
      (2 * far) / height,
    );
    gl.uniform2f(at("uSides"), left, right);
    gl.uniform1f(at("uHeight"), ceiling);
    gl.uniform1f(at("uHalf"), half);
    gl.uniform2f(at("uGap"), -half * open, half * open);
    gl.uniform1f(at("uLamp"), moment.lamp);
    gl.uniform1f(at("uDay"), moment.day);
    gl.uniform1f(at("uPassing"), moment.passing);
    gl.uniform1f(at("uSpeed"), moment.speed);
    gl.uniform1f(at("uTime"), moment.time);
    gl.uniform1f(at("uThere"), moment.there);
    gl.uniform1f(at("uGone"), moment.gone);
    gl.uniform3fv(at("uLow"), low);
    gl.uniform3fv(at("uHigh"), high);

    part(shapes.cabin);
    if (open < 1) shapes.doors.forEach((leaf, i) => part(leaf, [(i ? 1 : -1) * half * open, 0, 0]));
    if (open > 0) {
      if (moment.there < 0.5) {
        part(shapes.frame);
        part(shapes.load, hook, swing);
      }
      part(shapes.sky);
    }
    gl.bindVertexArray(null);
  }

  return {
    draw,
    fit: setFit,

    resize(w: number, h: number) {
      width = w;
      height = h;
      ratio = applySize();
    },
  };
}
