import { clamp, smooth } from "@/lib/ease";
import type { Energy, Tune } from "./tune";

/*
 * Color, for a website that somebody has made their own (see tune.ts). Every design is drawn in its own colors. A
 * coat of paint moves those over to a few others: its main color to the paint's, and its accents to the paint's
 * accents. How light each one is stays as it was, so what stood out before still does. That's worked out in OKLCH,
 * where lightness is a number of its own and the same number looks equally light in every color.
 */

type Lch = { l: number; c: number; /** In radians. */ h: number };
type Rgb = [r: number, g: number, b: number];

/** Turns a color the way CSS and a canvas write it into another one. */
export type Dye = ((color: string) => string) & {
  /** It's a coat of paint, and not just the same colors stronger or weaker. */
  paints?: boolean;
  /** That paint is black and white, with an accent. */
  inky?: boolean;
  /** The same for things that keep their own color (see natural in scenes/kit.ts): only how strong that is can change. */
  natural?: Dye;
};

/** What a design's colors do in it, by example: the ones it's mostly about, and the accents. */
export type Hues = { main: string[]; pop?: string[]; spark?: string[] };

/* ---------- the paints ---------- */

/** From dark to light. */
type Ramp = Lch[];
type Coat = Record<"main" | "pop" | "spark" | "plain", Ramp> & {
  /** How light things get in a paint that isn't about its color. Only what's in the first accent jumps out of that. */
  shade?: (l: number) => number;
};

const ramp = (colors: string): Ramp => colors.split(" ").map((hex) => toLch(parse(hex)!));

export type Cap = [main: string, accent: string];

/** White and near-white stay light, and everything under that gets a lot darker: ink on paper. */
const inky = (l: number) => l * 0.46 + smooth((l - 0.74) / 0.12) * (0.96 - l * 0.46);

export const paints = {
  pine: {
    label: "Pine",
    cap: ["#1e7c54", "#ffc23a"],
    main: ramp("#0c2a20 #16503a #1e7c54 #3dae76 #a6dcb4 #e4f4e4"),
    pop: ramp("#6e4300 #c98300 #ffc23a #ffe9ae"),
    spark: ramp("#6d1f10 #d9512c #ff8a5c #ffd6c2"),
    plain: ramp("#0f211a #66736b #f5f8ee"),
  },
  lake: {
    label: "Lake",
    cap: ["#1c62c6", "#ffad33"],
    main: ramp("#0a1d3d #123f7c #1c62c6 #4b94ec #a6d1fa #e6f2fd"),
    pop: ramp("#6b3400 #dd7d0c #ffad33 #ffe2b2"),
    spark: ramp("#6f1a18 #e0483a #ff8577 #ffd3cc"),
    plain: ramp("#0d192b #66707f #f5f8fb"),
  },
  brick: {
    label: "Brick",
    cap: ["#c23a22", "#ffc940"],
    main: ramp("#360d09 #7a2013 #c23a22 #e8694b #f9b9a0 #fdeae1"),
    pop: ramp("#5f4200 #cf9200 #ffc940 #ffedba"),
    spark: ramp("#08363a #14767a #41aeb0 #c2e7e3"),
    plain: ramp("#24130e #76675f #fcf5ee"),
  },
  marigold: {
    label: "Marigold",
    cap: ["#f3a51c", "#12707a"],
    main: ramp("#3d1407 #85340e #cf6a12 #f3a51c #ffce5c #fff1d0"),
    pop: ramp("#07363c #12707a #3fa9ad #c2e7e4"),
    spark: ramp("#651120 #c62a3c #f2687a #ffd0d6"),
    plain: ramp("#2a1a0c #7a6c5e #fdf8ec"),
  },
  plum: {
    label: "Plum",
    cap: ["#7a33a8", "#ff8fb0"],
    main: ramp("#220b31 #50207a #8a3fb8 #b878dc #dfbcf0 #f7ecfb"),
    pop: ramp("#6c113a #dd3f78 #ff8fb0 #ffdae4"),
    spark: ramp("#6b4100 #d99a12 #ffd055 #ffefbf"),
    plain: ramp("#1e1226 #6f6776 #fbf6fb"),
  },
  ink: {
    label: "Ink",
    cap: ["#1d1f24", "#d92a20"],
    main: ramp("#0b0c0f #1d1f24 #363a42 #8e9198 #d6d6d4 #f5f4f0"),
    pop: ramp("#620d0e #d92a20 #ff6a55 #ffcfc6"),
    spark: ramp("#2f2e2c #8a8780 #c9c5bb #f0ede5"),
    plain: ramp("#0e0f12 #6e6f72 #f8f7f3"),
    shade: inky,
  },
} satisfies Record<
  string,
  Coat & { label: string; /** What's on its key: the main color, and the accent. */ cap: Cap }
>;

export type PaintId = keyof typeof paints;
export const paintIds = Object.keys(paints) as PaintId[];

/** A whole paint made from one color. */
function coatOf(hex: string): Coat {
  const own = toLch(parse(hex)!);
  const plain = own.c < 0.035;
  /** One color from dark to light. The dark shades of yellow lean to orange, as they do in any paint shop. */
  const shades = ({ c, h }: Lch): Ramp =>
    [0.22, 0.4, 0.58, 0.74, 0.88, 0.96].map((l) => {
      const yellow = Math.max(0, Math.cos(h - 1.75)) ** 3;
      const hue = h - yellow * 0.85 * smooth((0.8 - l) / 0.5);
      return { l, h: hue, c: Math.min(c * 1.08, most(l, hue) * 0.9) };
    });
  const like = (color: string) => shades(toLch(parse(color)!));
  // Two accents that stand well away from it.
  const away = (color: string) => apart(toLch(parse(color)!).h, own.h);
  const [pop, spark] = plain
    ? ["#ffc23a", "#d92a20"]
    : ["#ffc23a", "#ff6a4c", "#17959b", "#2f6fe0", "#d9407c"].sort((a, b) => away(b) * lively(b) - away(a) * lively(a));
  return { main: shades(own), pop: like(pop), spark: like(spark), plain: tinted(own), shade: plain ? inky : undefined };
}
/** Warm accents do more for a page than cool ones. */
const lively = (color: string) => (/^#(ff|d9)/.test(color) ? 1.25 : 1);
const tinted = ({ c, h }: Lch): Ramp => [
  { l: 0.2, c: Math.min(0.035, c), h },
  { l: 0.55, c: Math.min(0.015, c), h },
  { l: 0.975, c: Math.min(0.009, c), h },
];

/* ---------- painting ---------- */

/** How strong the colors get, from calm to wild, and how far apart light and dark are. */
const VIVID = [0.5, 0.76, 1, 1.2, 1.42] as const;
const CONTRAST = [0.93, 0.97, 1, 1.02, 1.05] as const;

/** What changes a design's colors into the ones that somebody set. Nothing, if that's how it was drawn. */
export function dyeFor({ paint, energy }: Tune, hues: Hues): Dye | undefined {
  if (!paint && energy === 2) return;
  const natural = energy === 2 ? undefined : remembering((rgb) => strengthen(toLch(rgb), energy, 0.6));
  if (!paint)
    return Object.assign(
      remembering((rgb) => strengthen(toLch(rgb), energy)),
      { natural },
    );

  const coat: Coat = paint in paints ? paints[paint as PaintId] : coatOf(paint);
  const from = (["main", "pop", "spark"] as const).flatMap((role) =>
    (hues[role] ?? []).map((color) => {
      const { l, c, h } = toLch(parse(color)!);
      const shade = role === "pop" ? undefined : coat.shade;
      const pull = coat.shade && !shade ? 0.8 : 0.4;
      return { h, strong: Math.max(0.2, c / most(l, h)), ramp: coat[role], best: vivid(coat[role]), pull, shade };
    }),
  );
  const change = ({ l, c, h }: Lch): Lch => {
    // Each of the design's own colors has a say, and the one that's most like this by far the most.
    const near = from.map((it) => apart(h, it.h) ** 2);
    const nearest = Math.min(...near);
    const strong = c / Math.max(0.001, most(l, h));
    let [a, b, all, light] = [0, 0, 0, 0];
    from.forEach((it, i) => {
      const say = Math.exp((nearest - near[i]) / 0.16);
      // Bright yellow is light, and there's no blue that's both as light and as strong. So it comes down a little.
      const lower = l - Math.max(0, l - it.best) * it.pull * smooth((strong / it.strong - 0.4) / 0.6);
      const to = along(it.ramp, lower);
      const hue = to.h + turn(h - it.h) * 0.3;
      const much = to.c * clamp(strong / it.strong, 0, 1.15) * say;
      a += Math.cos(hue) * much;
      b += Math.sin(hue) * much;
      all += say;
      light += (it.shade?.(l) ?? lower) * say;
    });
    light /= all;
    // White, black and steel only get a hint of it. In black and white, cream counts as white.
    const color = smooth((c - 0.012 - (coat.shade ? 0.035 * smooth((l - 0.8) / 0.12) : 0)) / 0.045);
    const plain = along(coat.plain, l);
    a = (a / all) * color + Math.cos(plain.h) * plain.c * (1 - color);
    b = (b / all) * color + Math.sin(plain.h) * plain.c * (1 - color);
    const now = l + (light - l) * color;
    return { l: now, c: Math.hypot(a, b), h: Math.atan2(b, a) };
  };
  return Object.assign(
    remembering((rgb) => strengthen(change(toLch(rgb)), energy)),
    { natural, paints: true, inky: !!coat.shade },
  );
}

const strengthen = ({ l, c, h }: Lch, energy: Energy, share = 1): Lch => ({
  l: clamp(0.55 + (l - 0.55) * (1 + (CONTRAST[energy] - 1) * share)),
  c: c * (1 + (VIVID[energy] - 1) * share),
  h,
});

/** Works every color out once. */
function remembering(change: (rgb: Rgb) => Lch): Dye {
  const known = new Map<string, string>();
  return (color) => {
    // Something may fade away a little more on every beat, so how see-through it is isn't part of what's remembered.
    const cut = color.startsWith("rgba") ? color.lastIndexOf(",") : color.length;
    const solid = color.slice(0, cut);
    let changed = known.get(solid);
    if (changed === undefined) {
      const rgb = parse(solid);
      const next = rgb && toRgb(change(rgb));
      changed = !next ? color : color === solid ? hexOf(next) : `rgba(${next}`;
      known.set(solid, changed);
    }
    return changed + color.slice(cut);
  };
}

/** A color with another lightness, worked out from its own, and maybe less strong. */
export function shade(color: string, lightness: (own: number) => number, strong = 1) {
  const { l: own, c, h } = toLch(parse(color)!);
  const l = clamp(lightness(own));
  return hexOf(toRgb({ l, c: Math.min(c, most(l, h)) * strong, h }));
}

/** Whether two colors are so much alike that they'd better stay that way. */
export const alike = (one: string, other: string) => apart(toLch(parse(one)!).h, toLch(parse(other)!).h) < 0.9;

/** How light a ramp is where it's strongest. */
const vivid = (ramp: Ramp) => ramp.reduce((best, it) => (it.c > best.c ? it : best)).l;

/** What a color's share of a ramp is at this lightness. */
function along(ramp: Ramp, l: number) {
  const next = ramp.findIndex((it) => it.l >= l);
  if (next < 1) return ramp.at(next)!;
  const [low, high] = [ramp[next - 1], ramp[next]];
  const share = (l - low.l) / (high.l - low.l);
  return { c: low.c + (high.c - low.c) * share, h: low.h + turn(high.h - low.h) * share };
}

/* ---------- numbers ---------- */

/** The short way around from one hue to another, and how far that is. */
const turn = (by: number) => by - Math.PI * 2 * Math.round(by / (Math.PI * 2));
const apart = (one: number, other: number) => Math.abs(turn(one - other));

const hexOf = (rgb: Rgb) => `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;

/** Reads "#rgb", "#rrggbb" and "rgb(r,g,b". */
function parse(color: string): Rgb | undefined {
  if (color[0] === "#") {
    const hex = color.length === 4 ? color.replace(/\w/g, "$&$&") : color;
    const all = parseInt(hex.slice(1), 16);
    return hex.length === 7 && !isNaN(all) ? [all >> 16, (all >> 8) & 255, all & 255] : undefined;
  }
  const numbers = color.startsWith("rgb")
    ? color
        .match(/[\d.]+/g)
        ?.slice(0, 3)
        .map(Number)
    : undefined;
  return numbers?.length === 3 ? (numbers as Rgb) : undefined;
}

function toLch([red, green, blue]: Rgb): Lch {
  const [r, g, b] = [red, green, blue].map((n) => (n > 10.3 ? ((n / 255 + 0.055) / 1.055) ** 2.4 : n / 255 / 12.92));
  const x = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const y = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const z = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const one = 1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z;
  const two = 0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z;
  return {
    l: 0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z,
    c: Math.hypot(one, two),
    h: Math.atan2(two, one),
  };
}

/** The same the other way, as light: from 0 to 1, or outside that for a color that no screen has. */
function toLight({ l, c, h }: Lch) {
  const [one, two] = [c * Math.cos(h), c * Math.sin(h)];
  const x = (l + 0.3963377774 * one + 0.2158037573 * two) ** 3;
  const y = (l - 0.1055613458 * one - 0.0638541728 * two) ** 3;
  const z = (l - 0.0894841775 * one - 1.291485548 * two) ** 3;
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ];
}

const shows = (color: Lch) => toLight(color).every((n) => n > -0.0005 && n < 1.0005);

/** The strongest that a hue gets at this lightness. */
function most(l: number, h: number) {
  let [low, high] = [0, 0.4];
  for (let i = 0; i < 12; i++) {
    const c = (low + high) / 2;
    if (shows({ l, c, h })) low = c;
    else high = c;
  }
  return low;
}

function toRgb(color: Lch): Rgb {
  const { l, c, h } = color;
  const light = toLight(shows(color) ? color : { l, c: Math.min(c, most(l, h)), h });
  return light.map((n) => {
    const it = clamp(n);
    return Math.round(255 * (it > 0.0031308 ? 1.055 * it ** (1 / 2.4) - 0.055 : it * 12.92));
  }) as Rgb;
}
