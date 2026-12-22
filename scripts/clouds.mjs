/*
 * Paints the sky you see from the lift on the 404 page (src/components/lift): a sea of clouds late in the
 * afternoon, seen from a floor that's far too high. Real clouds in the sense that light is followed through
 * them, so it takes a minute or two.
 *
 *   node scripts/clouds.mjs            makes src/components/lift/sky.webp
 *   node scripts/clouds.mjs 480 a.webp a quick, small one to look at
 *
 * The picture is what's behind the doors straight ahead: SPAN says how much of the view it covers, as how far
 * to the side and up or down you look for each step ahead.
 */
import { fileURLToPath } from "node:url";
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";

/** Left, bottom, right and top edge. The same as SKY_SPAN in src/components/lift/plan.ts. */
const SPAN = [-0.58, -0.4, 0.58, 0.4];
const SEED = 11;

/** Where the sun is: ahead, to the right, and not very high anymore. */
const SUN = unit([0.74, 0.36, -0.57]);
const SUNLIGHT = [1, 0.72, 0.45].map((v) => v * 12);
/** Light from the sky above the clouds, and from what's under them. */
const ABOVE = [0.62, 0.73, 0.95].map((v) => v * 0.92);
const BELOW = [0.74, 0.62, 0.72].map((v) => v * 0.42);

/* ---------- a sky without clouds ---------- */

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
function unit(v) {
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Colors are worked out as light; pictures store them differently. */
const light = (hex) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });

const HIGH = light("#7fb0cd");
const MIDDLE = light("#dbe2df");
const LOW = light("#fbdfbb");

function skyIn(d) {
  const up = Math.max(0, d[1]);
  const color = [0, 1, 2].map((i) =>
    mix(mix(LOW[i], MIDDLE[i], smooth(-0.03, 0.14, up)), HIGH[i], smooth(0.05, 0.44, up)),
  );
  const near = Math.max(0, dot(d, SUN));
  const glow = 0.32 * near ** 5 + 0.3 * near ** 28;
  return color.map((v, i) => v + glow * [1, 0.68, 0.36][i]);
}

/* ---------- noise ---------- */

function randomizer(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A cube of numbers that repeats in every direction, with a smooth value anywhere in between. */
class Cube {
  constructor(size, data) {
    this.size = size;
    this.data = data;
  }
  at(x, y, z) {
    const { size, data } = this;
    x = (x - Math.floor(x)) * size;
    y = (y - Math.floor(y)) * size;
    z = (z - Math.floor(z)) * size;
    const [x0, y0, z0] = [x | 0, y | 0, z | 0];
    const [fx, fy, fz] = [x - x0, y - y0, z - z0];
    const x1 = (x0 + 1) % size;
    const [a, b] = [y0 * size, ((y0 + 1) % size) * size];
    const [c, d] = [z0 * size * size, ((z0 + 1) % size) * size * size];
    const low = mix(mix(data[c + a + x0], data[c + a + x1], fx), mix(data[c + b + x0], data[c + b + x1], fx), fy);
    const high = mix(mix(data[d + a + x0], data[d + a + x1], fx), mix(data[d + b + x0], data[d + b + x1], fx), fy);
    return mix(low, high, fz);
  }
}

/** Rounded lumps, `cells` across: 1 in the middle of each, 0 between them. */
function lumps(cells, random) {
  const points = Array.from({ length: cells ** 3 }, () => [random(), random(), random()]);
  return (x, y, z) => {
    x *= cells;
    y *= cells;
    z *= cells;
    const [cx, cy, cz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
    let best = 9;
    for (let k = -1; k <= 1; k++)
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const [px, py, pz] = [(cx + i + cells) % cells, (cy + j + cells) % cells, (cz + k + cells) % cells];
          const p = points[px + py * cells + pz * cells * cells];
          best = Math.min(best, (cx + i + p[0] - x) ** 2 + (cy + j + p[1] - y) ** 2 + (cz + k + p[2] - z) ** 2);
        }
    return 1 - Math.min(1, Math.sqrt(best));
  };
}

/** Smooth hills, `cells` across, from about -1 to 1. */
function hills(cells, random) {
  const slopes = Array.from({ length: cells ** 3 }, () => {
    const z = random() * 2 - 1;
    const a = random() * Math.PI * 2;
    const r = Math.sqrt(1 - z * z);
    return [r * Math.cos(a), r * Math.sin(a), z];
  });
  const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y, z) => {
    x *= cells;
    y *= cells;
    z *= cells;
    const [cx, cy, cz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
    const [fx, fy, fz] = [x - cx, y - cy, z - cz];
    const [ux, uy, uz] = [ease(fx), ease(fy), ease(fz)];
    const corner = (i, j, k) => {
      const g = slopes[((cx + i) % cells) + ((cy + j) % cells) * cells + ((cz + k) % cells) * cells * cells];
      return g[0] * (fx - i) + g[1] * (fy - j) + g[2] * (fz - k);
    };
    const plane = (k) => mix(mix(corner(0, 0, k), corner(1, 0, k), ux), mix(corner(0, 1, k), corner(1, 1, k), ux), uy);
    return 1.5 * mix(plane(0), plane(1), uz);
  };
}

function fill(size, value, shared) {
  const data = new Float32Array(shared);
  for (let z = 0, i = 0; z < size; z++)
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) data[i++] = value(x / size, y / size, z / size);
}

const COARSE = 96;
const FINE = 48;

function makeNoise(coarse, fine) {
  const random = randomizer(SEED);
  const [h1, h2, h3] = [hills(4, random), hills(8, random), hills(16, random)];
  const [l1, l2, l3] = [lumps(5, random), lumps(10, random), lumps(20, random)];
  fill(
    COARSE,
    (x, y, z) => {
      const hill = 0.5 + 0.5 * (h1(x, y, z) + 0.5 * h2(x, y, z) + 0.25 * h3(x, y, z));
      const lump = 0.625 * l1(x, y, z) + 0.25 * l2(x, y, z) + 0.125 * l3(x, y, z);
      return clamp((hill - (1 - lump)) / lump) * 0.55 + lump * 0.55;
    },
    coarse,
  );
  const [f1, f2, f3] = [lumps(4, random), lumps(8, random), lumps(16, random)];
  fill(FINE, (x, y, z) => 0.625 * f1(x, y, z) + 0.25 * f2(x, y, z) + 0.125 * f3(x, y, z), fine);
}

/* ---------- clouds, in kilometers from the lift ---------- */

const FLOOR = -1.5;
const TOP = 1.15;

/** Tall clouds: where they stand (x, z), how wide, and how high they reach. */
const TOWERS = [
  [3.1, -6.6, 1.3, 0.85],
  [4.6, -8.2, 1.7, 0.98],
  [1.5, -9.4, 1.1, 0.24],
  [-4.4, -8.8, 1.5, 0.95],
  [-3, -11.5, 1.5, 0.4],
  [-7.6, -13.5, 2.4, 1.1],
  [8.4, -14, 2.6, 1],
  [0.4, -16, 2.4, 0.12],
];

function makeClouds(coarse, fine) {
  /** How high the clouds reach at a place. */
  const heightAt = (x, z) => {
    let top = -0.62 + 0.34 * (coarse.at(x * 0.031 + 0.2, 0.37, z * 0.031) - 0.5) * 2;
    for (const [tx, tz, wide, high] of TOWERS) {
      const r = ((x - tx) ** 2 + (z - tz) ** 2) / (wide * wide);
      if (r < 1) top = Math.max(top, mix(top, high, (1 - r) ** 1.15));
    }
    return top;
  };
  return (x, y, z, detail) => {
    if (y < FLOOR || y > TOP) return 0;
    const top = heightAt(x, z) + 0.12;
    if (y > top) return 0;
    const h = (y - FLOOR) / (top - FLOOR);
    // Solid at the bottom, and looser toward the top.
    const cover = smooth(1, 0.55, h) * 0.86 + 0.02;
    let shape =
      coarse.at(x * 0.27, y * 0.27 + 0.13, z * 0.27) * 0.62 + coarse.at(x * 0.083 + 0.5, y * 0.083, z * 0.083) * 0.38;
    shape = (shape - (1 - cover)) / cover;
    if (shape <= 0) return 0;
    if (detail) {
      const small = fine.at(x * 1.7, y * 1.7, z * 1.7) * 0.6 + fine.at(x * 5.3 + 0.3, y * 5.3, z * 5.3) * 0.4;
      shape -= (1 - small) * 0.46 * smooth(0.7, 0, shape);
    }
    return shape <= 0 ? 0 : Math.min(1, shape * 4.2) * 26;
  };
}

/** How much light goes on in the direction it came from, and how much is thrown back. */
const lobe = (c, g) => (1 - g * g) / (4 * Math.PI * (1 + g * g - 2 * g * c) ** 1.5);
const phase = (c, much) => mix(lobe(c, 0.72 * much), lobe(c, -0.22 * much), 0.45);

/** The light that comes from a direction. */
function look(density, d, jitter) {
  const back = skyIn(d);
  const color = [0, 0, 0];
  let through = 1;
  let distance = 0;
  let weight = 0;
  const c = dot(d, SUN);
  const phases = [phase(c, 1), phase(c, 0.5), phase(c, 0.25)];
  let t = 1.6;
  let first = true;
  while (t < 42 && through > 0.012) {
    const step = Math.max(0.02, t * 0.0075);
    if (first) {
      t += step * jitter;
      first = false;
    }
    const [x, y, z] = [d[0] * t, d[1] * t, d[2] * t];
    if ((y > TOP && d[1] >= 0) || (y < FLOOR && d[1] <= 0)) break;
    const thick = density(x, y, z, t < 24);
    if (thick > 0.001) {
      // How much cloud there is between here and the sun.
      let cloud = 0;
      let s = 0.018;
      let from = 0;
      for (let i = 0; i < 9; i++) {
        const m = from + s * 0.5;
        cloud += density(x + SUN[0] * m, y + SUN[1] * m, z + SUN[2] * m, i < 3) * s;
        from += s;
        s *= 1.75;
      }
      let sun = 0;
      // Light that bounces around inside gets farther, and loses its direction.
      for (let k = 0, a = 1, e = 1; k < 3; k++, a *= 0.55, e *= 0.32) sun += a * phases[k] * Math.exp(-cloud * e);
      const h = clamp((y + 1.05) / 1.6);
      const open = Math.exp(-thick * 0.05);
      const gone = 1 - Math.exp(-thick * step);
      const part = through * gone;
      for (let i = 0; i < 3; i++)
        color[i] += part * (SUNLIGHT[i] * sun + mix(BELOW[i], ABOVE[i], h) * mix(0.55, 1, open) * 0.8);
      distance += t * part;
      weight += part;
      through *= 1 - gone;
    }
    t += thick > 0.001 ? step : step * 1.35;
  }
  // The farther away, the more the air between shows.
  const haze = weight ? 1 - Math.exp(-((distance / weight / 17) ** 1.35)) : 0;
  const low = skyIn(unit([d[0], Math.max(d[1], 0) * 0.35, d[2]]));
  const under = d[1] < 0 ? smooth(0, -0.05, d[1]) : 0;
  return color.map((v, i) => {
    const behind = mix(back[i], low[i], under);
    return mix(v, low[i] * weight, haze) + behind * (1 - weight);
  });
}

/** Bright colors fade to white instead of clipping. The same as in the scene. */
function develop(c) {
  const low = Math.min(...c);
  c = c.map((v) => v - (low < 0.08 ? low - 6.25 * low * low : 0.04));
  const peak = Math.max(...c);
  if (peak < 0.76) return c;
  const pressed = 1 - 0.0576 / (peak - 0.52);
  const fade = 1 / (0.15 * (peak - pressed) + 1);
  return c.map((v) => mix(pressed, (v * pressed) / peak, fade));
}
const stored = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/* ---------- one worker's share, and putting it together ---------- */

if (!isMainThread) {
  const { width, height, coarse, fine, pixels, rows, rays } = workerData;
  const density = makeClouds(new Cube(COARSE, new Float32Array(coarse)), new Cube(FINE, new Float32Array(fine)));
  const out = new Uint8Array(pixels);
  const next = new Int32Array(rows);
  const random = randomizer(99);
  const [left, bottom, right, top] = SPAN;
  for (let y; (y = Atomics.add(next, 0, 1)) < height; ) {
    for (let x = 0; x < width; x++) {
      const sum = [0, 0, 0];
      for (let i = 0; i < rays; i++) {
        const u = mix(left, right, (x + ((i * 0.618 + 0.31) % 1)) / width);
        const v = mix(top, bottom, (y + (i + 0.5) / rays) / height);
        look(density, unit([u, v, -1]), (random() + i) / rays).forEach((c, k) => (sum[k] += c / rays));
      }
      develop(sum).forEach((c, k) => {
        out[(y * width + x) * 3 + k] = clamp(Math.round(stored(clamp(c)) * 255 + (random() - 0.5) * 0.9), 0, 255);
      });
    }
  }
  parentPort.postMessage("done");
} else {
  const { default: sharp } = await import("sharp");
  const width = Number(process.argv[2] ?? 1392);
  const height = Math.round((width * (SPAN[3] - SPAN[1])) / (SPAN[2] - SPAN[0]));
  const file = process.argv[3] ?? fileURLToPath(new URL("../src/components/lift/sky.webp", import.meta.url));
  const coarse = new SharedArrayBuffer(COARSE ** 3 * 4);
  const fine = new SharedArrayBuffer(FINE ** 3 * 4);
  makeNoise(coarse, fine);
  const pixels = new SharedArrayBuffer(width * height * 3);
  const rows = new SharedArrayBuffer(4);
  const share = { width, height, coarse, fine, pixels, rows, rays: process.argv[2] ? 2 : 6 };
  await Promise.all(
    Array.from(
      { length: availableParallelism() },
      () =>
        new Promise((resolve, reject) => {
          const worker = new Worker(fileURLToPath(import.meta.url), { workerData: share });
          worker.on("message", resolve).on("error", reject);
        }),
    ),
  );
  const { size } = await sharp(Buffer.from(new Uint8Array(pixels)), { raw: { width, height, channels: 3 } })
    .webp({ quality: 84, effort: 6, smartSubsample: true })
    .toFile(file);
  console.log(`${file}: ${width} × ${height}, ${Math.round(size / 1024)} KB`);
}
