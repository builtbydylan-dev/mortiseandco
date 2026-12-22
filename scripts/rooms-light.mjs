/*
 * Works out the light in the rooms on the About page, and saves it as two small pictures (one for wide
 * windows, one for phones) that scene.ts lays over the walls. Run it after changing plan.ts:
 *
 *   node scripts/rooms-light.mjs
 *
 * The page draws direct sunlight itself, so what's in the pictures is the rest: light from the sky, and light
 * that has bounced off other walls. Every point of every wall looks around in a thousand directions and adds up
 * what it sees there. The first time that's only the sky and the sunlit spots; each time after, the walls it
 * sees are a little brighter, until nothing changes anymore.
 *
 * The left half of a picture is what's always there. The right half is what the patches of sun on the walls
 * add, which the page fades in as they arrive.
 */
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import * as plan from "../src/components/rooms/plan.ts";

const { DOOR, FRONT_SUN, LIGHT, PAINT, SKY, SLOT, SUN, WALL } = plan;
const ROUNDS = 14;

/* ---------- shared by all threads ---------- */

/** Everything about one shape of the rooms, with room for the light of every surface in `memory`. */
function setUp(shape, memory) {
  const { surfaces, cells } = plan.planOf(shape);
  const { charts, height } = plan.chartsOf(surfaces);
  let size = 0;
  const grids = surfaces.map((surface, i) => {
    const [w, h] = charts[i]
      ? [charts[i].w, charts[i].h]
      : [surface.a, surface.b].map(([from, to]) => Math.max(4, Math.round((to - from) * 4)));
    const grid = { w, h, at: size };
    size += w * h * 6; // always there and sun, times red, green and blue
    return grid;
  });
  const bytes = size * Float32Array.BYTES_PER_ELEMENT;
  const buffers = memory ?? [new SharedArrayBuffer(bytes), new SharedArrayBuffer(bytes)];
  return {
    surfaces,
    cells,
    charts,
    height,
    grids,
    buffers,
    light: buffers.map((buffer) => new Float32Array(buffer)),
    rooms: plan.SIZES[shape],
    patches: plan.patchesAt(plan.USUAL[shape]),
    walls: [0, 1, 2, 3].map((stop) => plan.wallAt(shape, stop)),
  };
}

/* ---------- a thread ---------- */

function gatherer(scene) {
  const { surfaces, cells, grids, rooms, patches, walls } = scene;
  const half = DOOR.width / 2;

  let seed = 1;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };

  const step = (v) => {
    const t = v < 0 ? 0 : v > 1 ? 1 : v;
    return t * t * (3 - 2 * t);
  };
  const within = (v, from, to, soft) => step((v - from) / soft + 0.5) - step((v - to) / soft + 0.5);

  /** Direct sun on a point: [still, sun], as scene.ts draws it. */
  const direct = new Float64Array(6);
  function sunAt(room, x, y, z, axis, side) {
    direct.fill(0);
    const outside = side * FRONT_SUN.toward[axis];
    if (room < 2 && outside > 0) {
      let lit = 1;
      // Inside, it only comes in through the front door: through both ends of the doorway.
      for (const at of room === 0 && z > -1e-3 ? [] : z < -WALL ? [0, -WALL] : [0]) {
        const s = (at - z) / FRONT_SUN.toward[2];
        lit *= within(x + s * FRONT_SUN.toward[0], -half, half, 0.05);
        lit *= within(y + s * FRONT_SUN.toward[1], -9, DOOR.height, 0.05);
      }
      for (let k = 0; k < 3; k++) direct[k] = lit * outside * FRONT_SUN.light[k];
    }
    const inside = side * SUN.toward[axis];
    if (room > 0 && inside > 0) {
      const s = (z - walls[room]) / SUN.toward[2];
      const [px, py] = [x - s * SUN.toward[0], y - s * SUN.toward[1]];
      for (const { rects, tint } of patches[room - 1]) {
        let lit = 0;
        for (const [l, b, r, t] of rects) lit += within(px, l, r, 0.08) * within(py, b, t, 0.08);
        if (lit > 0) for (let k = 0; k < 3; k++) direct[3 + k] += lit * inside * SUN.light[k] * Math.max(0, tint[k]);
      }
    }
  }

  /** What a ray sees: [still, sun]. `throughSlot` says whether it went up into the skylight of its own room. */
  const seen = new Float64Array(6);
  let throughSlot = false;
  function look(light, cell, x, y, z, dx, dy, dz) {
    seen.fill(0);
    throughSlot = false;
    for (let steps = 0; steps < 30; steps++) {
      const { min, max, sides, room } = cells[cell];
      const tx = dx ? ((dx < 0 ? min[0] : max[0]) - x) / dx : Infinity;
      const ty = dy ? ((dy < 0 ? min[1] : max[1]) - y) / dy : Infinity;
      const tz = dz ? ((dz < 0 ? min[2] : max[2]) - z) / dz : Infinity;
      const axis = tx < ty ? (tx < tz ? 0 : 2) : ty < tz ? 1 : 2;
      const t = Math.max(0, axis === 0 ? tx : axis === 1 ? ty : tz);
      x += dx * t;
      y += dy * t;
      z += dz * t;
      const side = axis * 2 + ((axis === 0 ? dx : axis === 1 ? dy : dz) > 0 ? 1 : 0);
      const what = sides[side];
      if (what === "sky") {
        const up = Math.max(0, dy);
        const sky = cell === 0 ? SKY.outside : SKY.slots[room - 1];
        seen[0] = sky * (1.02 - up * 0.1);
        seen[1] = sky;
        seen[2] = sky * (0.94 + up * 0.12);
        return;
      }
      if (what === "daylight") {
        seen[0] = SKY.daylight * 1.02;
        seen[1] = SKY.daylight;
        seen[2] = SKY.daylight * 0.95;
        return;
      }
      const surface = surfaces[what];
      const [a, b] = axis === 0 ? [z, y] : axis === 1 ? [x, z] : [x, y];
      const hole = surface.holes.find((h) => a > h.a[0] && a < h.a[1] && b > h.b[0] && b < h.b[1]);
      if (hole) {
        if (side === 3) throughSlot = true;
        cell = hole.to;
        continue;
      }
      // A wall: its paint, times the light on it so far and the sun it's in.
      const { w, h, at } = grids[what];
      const u = ((a - surface.a[0]) / (surface.a[1] - surface.a[0])) * w - 0.5;
      const v = ((b - surface.b[0]) / (surface.b[1] - surface.b[0])) * h - 0.5;
      const [u0, v0] = [Math.min(w - 1, Math.max(0, Math.floor(u))), Math.min(h - 1, Math.max(0, Math.floor(v)))];
      const [u1, v1] = [Math.min(w - 1, u0 + 1), Math.min(h - 1, v0 + 1)];
      const [fu, fv] = [Math.min(1, Math.max(0, u - u0)), Math.min(1, Math.max(0, v - v0))];
      sunAt(surface.room, x, y, z, axis, surface.side);
      const color = PAINT[surface.paint];
      for (let k = 0; k < 6; k++) {
        const top = light[at + (v0 * w + u0) * 6 + k] * (1 - fu) + light[at + (v0 * w + u1) * 6 + k] * fu;
        const low = light[at + (v1 * w + u0) * 6 + k] * (1 - fu) + light[at + (v1 * w + u1) * 6 + k] * fu;
        seen[k] = color[k % 3] * (top * (1 - fv) + low * fv + direct[k]) + (k < 3 ? surface.glow : 0);
      }
      return;
    }
  }

  const cellOf = surfaces.map((_, i) => cells.findIndex((cell) => cell.sides.includes(i)));
  const [any, slot, sum] = [new Float64Array(6), new Float64Array(6), new Float64Array(6)];

  /** Adds up the light on one point, from `n` × `n` directions. */
  function gather(light, index, a, b, n) {
    const { axis, at, side, room } = surfaces[index];
    const cell = cellOf[index];
    const [x, y, z] = (axis === 0 ? [at, b, a] : axis === 1 ? [a, at, b] : [a, b, at]).map((v, i) =>
      i === axis ? v + side * 1e-4 : v,
    );
    const inRoom = room > 0 && cells[cell].min[1] === 0 && cells[cell].max[1] === rooms.height;

    any.fill(0);
    slot.fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const [u, turn] = [(i + random()) / n, ((j + random()) / n) * Math.PI * 2];
        const [r, up] = [Math.sqrt(u), side * Math.sqrt(1 - u)];
        const [p, q] = [r * Math.cos(turn), r * Math.sin(turn)];
        if (axis === 0) look(light, cell, x, y, z, up, p, q);
        else if (axis === 1) look(light, cell, x, y, z, p, up, q);
        else look(light, cell, x, y, z, p, q, up);
        const into = inRoom && throughSlot ? slot : any;
        for (let k = 0; k < 6; k++) into[k] += seen[k];
      }
    }
    for (let k = 0; k < 6; k++) sum[k] = any[k] / (n * n);

    // The skylight is small from most places, so it's looked at on purpose. Right under it, chance does better.
    const wall = walls[room];
    const near = inRoom ? Math.hypot(rooms.height - y, Math.max(0, z - wall - SLOT.width)) : 0;
    const aimed = inRoom ? step((near - 0.7) / 0.8) : 0;
    if (aimed > 0) {
      const [long, short] = [n * 2, Math.max(4, n >> 2)];
      const area = ((rooms.left + rooms.right) * SLOT.width) / (long * short);
      for (let i = 0; i < long; i++) {
        for (let j = 0; j < short; j++) {
          const dx = -rooms.left + ((i + random()) / long) * (rooms.left + rooms.right) - x;
          const dy = rooms.height - y;
          const dz = wall + ((j + random()) / short) * SLOT.width - z;
          const far = dx * dx + dy * dy + dz * dz;
          const facing = side * (axis === 0 ? dx : axis === 1 ? dy : dz);
          if (facing <= 0) continue;
          const length = Math.sqrt(far);
          look(light, cell, x, y, z, dx / length, dy / length, dz / length);
          if (!throughSlot) continue;
          const share = (facing * dy * area) / (far * far * Math.PI);
          for (let k = 0; k < 6; k++) sum[k] += aimed * seen[k] * share;
        }
      }
    }
    for (let k = 0; k < 6; k++) sum[k] += ((1 - aimed) * slot[k]) / (n * n);
    return sum;
  }

  return (from, to, turn, turns, n) => {
    seed = 7919 * (turn + 1);
    let row = 0;
    surfaces.forEach((surface, index) => {
      const { w, h, at } = grids[index];
      for (let j = 0; j < h; j++) {
        if (row++ % turns !== turn) continue;
        const b = surface.b[0] + ((j + 0.5) / h) * (surface.b[1] - surface.b[0]);
        for (let i = 0; i < w; i++) {
          const a = surface.a[0] + ((i + 0.5) / w) * (surface.a[1] - surface.a[0]);
          to.set(gather(from, index, a, b, n), at + (j * w + i) * 6);
        }
      }
    });
  };
}

if (!isMainThread) {
  const scene = setUp(workerData.shape, workerData.buffers);
  const work = gatherer(scene);
  parentPort.on("message", ({ from, n }) => {
    work(scene.light[from], scene.light[1 - from], workerData.turn, workerData.turns, n);
    parentPort.postMessage("done");
  });
}

/* ---------- the main thread ---------- */

/** A touch of blur, to take out the last of the noise. */
function soften(light, { w, h, at }) {
  const before = light.slice(at, at + w * h * 6);
  const get = (i, j, k) => before[(Math.min(h - 1, Math.max(0, j)) * w + Math.min(w - 1, Math.max(0, i))) * 6 + k];
  const weights = [1, 4, 7, 4, 1];
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      for (let k = 0; k < 6; k++) {
        let sum = 0;
        for (let q = -2; q <= 2; q++) {
          for (let p = -2; p <= 2; p++) sum += get(i + p, j + q, k) * weights[p + 2] * weights[q + 2];
        }
        light[at + (j * w + i) * 6 + k] = sum / 289;
      }
    }
  }
}

async function run(shape, file) {
  const scene = setUp(shape);
  const turns = availableParallelism();
  const workers = Array.from(
    { length: turns },
    (_, turn) =>
      new Worker(fileURLToPath(import.meta.url), { workerData: { shape, buffers: scene.buffers, turn, turns } }),
  );
  // If a thread runs into an error, there's nothing to wait for: the whole thing stops.
  for (const worker of workers) {
    worker.on("error", (error) => {
      throw error;
    });
  }
  const round = (from, n) =>
    Promise.all(
      workers.map((worker) => {
        worker.postMessage({ from, n });
        return new Promise((done) => worker.once("message", done));
      }),
    );
  let from = 0;
  for (let i = 0; i < ROUNDS; i++, from = 1 - from) await round(from, i < ROUNDS - 1 ? 8 : 32);
  await Promise.all(workers.map((worker) => worker.terminate()));

  // Into the picture, with a border around every piece so its neighbors don't bleed in.
  const light = scene.light[from];
  const { width, edge, most } = LIGHT;
  const pixels = Buffer.alloc(width * 2 * scene.height * 3);
  scene.charts.forEach((chart, i) => {
    if (!chart) return;
    const grid = scene.grids[i];
    soften(light, grid);
    for (let j = -edge; j < chart.h + edge; j++) {
      for (let k = -edge; k < chart.w + edge; k++) {
        const [u, v] = [Math.min(chart.w - 1, Math.max(0, k)), Math.min(chart.h - 1, Math.max(0, j))];
        for (let c = 0; c < 6; c++) {
          const value = Math.sqrt(Math.min(1, light[grid.at + (v * chart.w + u) * 6 + c] / most));
          const x = chart.x + k + (c < 3 ? 0 : width);
          pixels[((chart.y + j) * width * 2 + x) * 3 + (c % 3)] = Math.round(value * 255);
        }
      }
    }
  });
  const { default: sharp } = await import("sharp");
  const saved = await sharp(pixels, { raw: { width: width * 2, height: scene.height, channels: 3 } })
    .webp({ quality: 90, smartSubsample: true, effort: 6 })
    .toFile(file);
  console.log(`${shape}: ${saved.width} × ${saved.height}, ${Math.round(saved.size / 1024)} KB`);
}

if (isMainThread) {
  // Both, or only the one that's asked for: node scripts/rooms-light.mjs tall
  for (const shape of Object.keys(plan.SIZES).filter((name) => (process.argv[2] ?? name) === name)) {
    await run(shape, fileURLToPath(new URL(`../src/components/rooms/light/${shape}.webp`, import.meta.url)));
  }
}
