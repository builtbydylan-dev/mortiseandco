/*
 * The floor plan of the rooms on the About page: a front wall, then three rooms in a row behind it, joined by
 * doorways that line up. In meters: the middle of the doorways is x = 0, the floor is y = 0, the front wall is
 * z = 0, and the rooms lie behind it, toward -z.
 *
 * The page (scene.ts) and the tool that works out the light (scripts/rooms-light.mjs) both build from this
 * file, so run the tool again after a change here.
 */

/** Wide rooms for wide windows, and tall ones for phones, where the words go above the door. */
export type Shape = "wide" | "tall";

export const EYE = 1.6;
export const DOOR = { width: 1.6, height: 2.8 };
/** How thick the walls are. */
export const WALL = 0.6;
/** How far from a wall you stand while reading it. */
export const AWAY = 7;
/**
 * How far each room reaches to the left and right of the doorways, how high it is, and how deep. `glow` is soft
 * light from the wall behind you, as from a big window. In the tall rooms the skylight is too far up to do it alone.
 * They're just high enough that the skylight itself stays out of view (see --foot and --door in rooms.module.css).
 */
export const SIZES = {
  wide: { left: 9.2, right: 2.4, height: 5, depth: 7.8, glow: 0.12 },
  tall: { left: 4.9, right: 3.3, height: 11.9, depth: 7.8, glow: 1.5 },
};
/** The skylight: a slot in the ceiling along the wall with the words. How wide it is, and how deep. */
export const SLOT = { width: 1.1, depth: 0.7 };
/** The last room's floor lies under shallow water, but for a path to the door and a dry strip as you come in. */
export const POOL = { path: 1.3, strip: 1.4 };

/** The paint on every wall. */
const paint = {
  front: "#f1e8da",
  ground: "#d9ccba",
  cream: "#f2eadd",
  creamFloor: "#ddd1c1",
  blush: "#edc6ae",
  clay: "#d48d68",
  blushFloor: "#dfc6b6",
  honey: "#f1d9a4",
  ochre: "#dfb062",
  honeyFloor: "#dfcba6",
  white: "#faf6ef",
};
export type Paint = keyof typeof paint;

/** The same colors as numbers for light to be multiplied by. */
export const PAINT = Object.fromEntries(
  Object.entries(paint).map(([name, hex]) => [
    name,
    [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    }),
  ]),
) as Record<Paint, [number, number, number]>;

const PALETTE: { far: Paint; right: Paint; floor: Paint }[] = [
  { far: "cream", right: "cream", floor: "creamFloor" },
  { far: "blush", right: "clay", floor: "blushFloor" },
  { far: "honey", right: "ochre", floor: "honeyFloor" },
];

/**
 * One flat side of a room or doorway. It lies across `axis` (0 is x, 1 is y, 2 is z) at `at`, facing `side`
 * (1 or -1). `a` and `b` are the two other axes, in order: z and y, x and z, or x and y.
 */
export type Surface = {
  axis: 0 | 1 | 2;
  at: number;
  side: 1 | -1;
  a: [number, number];
  b: [number, number];
  holes: { a: [number, number]; b: [number, number]; to: number }[];
  paint: Paint;
  /** Whose sunlight falls on it: 0 is outside, 1 to 3 are the rooms. */
  room: number;
  floor: boolean;
  /** Whether a visitor can ever see it. The rest only matters to the light. */
  seen: boolean;
  /** How much light it gives by itself. */
  glow: number;
};

/** A box of air. Its sides are surfaces, or open: to the next cell, the sky, or the daylight at the end. */
export type Cell = {
  min: number[];
  max: number[];
  /** x-, x+, y-, y+, z-, z+: the index of a surface, or what's there instead. */
  sides: (number | "sky" | "daylight")[];
  room: number;
};

export function planOf(shape: Shape) {
  const size = SIZES[shape];
  const surfaces: Surface[] = [];
  const cells: Cell[] = [];

  function addCell(
    room: number,
    min: number[],
    max: number[],
    paints: (Paint | "sky" | "daylight")[],
    hidden: number[] = [],
  ) {
    const sides = paints.map((side, i) => {
      if (side === "sky" || side === "daylight") return side;
      const axis = (i >> 1) as 0 | 1 | 2;
      const [a, b] = [
        [2, 1],
        [0, 2],
        [0, 1],
      ][axis];
      return (
        surfaces.push({
          axis,
          at: i % 2 ? max[axis] : min[axis],
          side: i % 2 ? -1 : 1,
          a: [min[a], max[a]],
          b: [min[b], max[b]],
          holes: [],
          paint: side,
          room,
          floor: i === 2,
          seen: !hidden.includes(i),
          glow: 0,
        }) - 1
      );
    });
    return cells.push({ min, max, sides, room }) - 1;
  }

  /** Opens a side of a cell to another cell. */
  function open(cell: number, side: number, a: [number, number], b: [number, number], to: number) {
    const surface = cells[cell].sides[side];
    if (typeof surface === "number") surfaces[surface].holes.push({ a, b, to });
  }

  const half = DOOR.width / 2;
  const across: [number, number] = [-half, half];
  const up: [number, number] = [0, DOOR.height];

  // The ends of a doorway are open all the way, so nothing of them can be seen.
  function doorway(from: number, z: number, wall: Paint, floor: Paint, last = false) {
    const door = addCell(
      Math.max(0, cells[from].room),
      [-half, 0, z - WALL],
      [half, DOOR.height, z],
      [wall, wall, floor, wall, last ? "daylight" : wall, wall],
      [4, 5],
    );
    open(from, 4, across, up, door);
    open(door, 5, across, up, from);
    return door;
  }

  let before = addCell(0, [-20, 0, 0], [12, 12, 9], ["sky", "sky", "ground", "sky", "front", "sky"]);
  let z = 0;
  let wall: Paint = "front";
  PALETTE.forEach(({ far, right, floor }, i) => {
    const door = doorway(before, z, wall, floor);
    const start = z - WALL;
    const end = start - size.depth;
    const room = addCell(
      i + 1,
      [-size.left, 0, end],
      [size.right, size.height, start],
      [far, right, floor, "white", far, "white"],
      [5],
    );
    open(door, 4, across, up, room);
    open(room, 5, across, up, door);
    surfaces[cells[room].sides[5] as number].glow = size.glow;

    const slot = addCell(
      i + 1,
      [-size.left, size.height, end],
      [size.right, size.height + SLOT.depth, end + SLOT.width],
      ["white", "white", "white", "sky", far, "white"],
      [2, 5],
    );
    open(room, 3, [-size.left, size.right], [end, end + SLOT.width], slot);
    open(slot, 2, [-size.left, size.right], [end, end + SLOT.width], room);

    before = room;
    z = end;
    wall = far;
  });
  doorway(before, z, wall, "honeyFloor", true);

  return { surfaces, cells };
}

/** Where the wall you're reading is, at each stop: the front wall, then the far wall of each room. */
export const wallAt = (shape: Shape, stop: number) => -stop * (SIZES[shape].depth + WALL);

/* ---------- sunlight ---------- */

const toward = (x: number, y: number, z: number) => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
};

/** Which way the sun is from the front wall, and how bright it is out there. */
export const FRONT_SUN = { toward: toward(-0.62, 0.8, 0.62), light: [1.16, 1.03, 0.84] };
/** And in the rooms, where it comes in from behind, high on the right. */
export const SUN = { toward: toward(0.6, 0.55, 0.75), light: [3.1, 2.68, 2.1] };
/** How much light the sky gives outside and through the skylights, and the open air behind the last door. */
export const SKY = { outside: 0.6, slots: [8.5, 9, 8.5], daylight: 2.6 };

/**
 * A patch of sunlight on the wall you're reading: rectangles (left, bottom, right, top), and its color. Colored
 * glass also keeps some of the room's own light out of its patch, so its colors can be less than nothing.
 */
export type Patch = { rects: number[][]; tint: number[] };

/** The two halves of the logo, on its grid of 64 with y down (see LogoMark in ui.tsx). */
export const MARK = {
  post: [
    [10, 10, 26, 54],
    [26, 10, 34, 24],
    [26, 40, 34, 54],
  ],
  tenon: [
    [40, 18, 58, 46],
    [29, 26, 40, 38],
  ],
};
export const TINTS = { post: [0.45, -0.18, -0.34], tenon: [0.42, 0.1, -0.42], clear: [1, 1, 1] };

/** Where the page has the logo, Dylan's picture and the rows, in meters on their walls: left, bottom, right, top. */
export type Places = { mark: number[]; picture: number[]; rows: number[][] };

/** Where the light lands in each room, once it has arrived. */
export function patchesAt({ mark, picture, rows }: Places): Patch[][] {
  // The logo fills its grid from 10 to 58.
  const [left, , right, top] = mark;
  const unit = (right - left) / 48;
  const half = (rects: number[][]) =>
    rects.map(([l, t, r, b]) => [
      left + (l - 10) * unit,
      top - (b - 10) * unit,
      left + (r - 10) * unit,
      top - (t - 10) * unit,
    ]);
  // A window's light: one pane around the picture, and a lower one above it.
  const [l, b, r, t] = picture;
  const rim = (r - l) * 0.13 + 0.06;
  const pane = [l - rim, b - rim * 1.1, r + rim, t + rim * 0.75];
  const above = [pane[0], pane[3] + 0.075, pane[2], pane[3] + 0.075 + (t - b) * 0.2];
  return [
    [
      { rects: half(MARK.post), tint: TINTS.post },
      { rects: half(MARK.tenon), tint: TINTS.tenon },
    ],
    [{ rects: [pane, above], tint: TINTS.clear }],
    rows.map((row) => ({ rects: [row], tint: TINTS.clear.map((v) => v * 0.8) })),
  ];
}

/** Where things are in a window of the usual size. Only used to work out what the light does to the room. */
export const USUAL: Record<Shape, Places> = {
  wide: {
    mark: [-2.96, 1.36, -1.13, 3.05],
    picture: [-2.97, 1.16, -1.28, 3.26],
    rows: [3.1, 2.5, 1.89, 1.29].map((top) => [-6.34, top - 0.53, -1.01, top]),
  },
  tall: {
    mark: [-3.1, 3.25, -0.66, 5.5],
    picture: [-2.97, 6.75, -1.16, 9],
    rows: [8.4, 7.1, 5.8, 4.5].map((top) => [-3.24, top - 1.22, 3.22, top]),
  },
};

/* ---------- the picture that holds the light ---------- */

/** Pixels per meter, how wide it is, and how much light a white pixel stands for. */
export const LIGHT = { density: 15, width: 512, edge: 3, most: 2.4 };

export type Chart = { x: number; y: number; w: number; h: number };

/**
 * Finds every surface that can be seen a place in the picture, tallest first, in rows. The same list always
 * gives the same places.
 */
export function chartsOf(surfaces: Surface[]) {
  const { density, width, edge } = LIGHT;
  const charts: (Chart | undefined)[] = surfaces.map(() => undefined);
  const order = surfaces
    .map((surface, i) => {
      // Outside there's hardly any difference from place to place.
      const scale = surface.room === 0 && surface.a[1] - surface.a[0] > 5 ? density / 4 : density;
      const [w, h] = [surface.a, surface.b].map(([from, to]) => Math.max(4, Math.round((to - from) * scale)));
      return { i, w, h, seen: surface.seen };
    })
    .filter(({ seen }) => seen)
    .sort((p, q) => q.h - p.h || q.w - p.w || p.i - q.i);
  let [x, y, row] = [0, 0, 0];
  for (const { i, w, h } of order) {
    if (x + w + edge * 2 > width) [x, y, row] = [0, y + row, 0];
    charts[i] = { x: x + edge, y: y + edge, w, h };
    x += w + edge * 2;
    row = Math.max(row, h + edge * 2);
  }
  return { charts, height: y + row };
}
