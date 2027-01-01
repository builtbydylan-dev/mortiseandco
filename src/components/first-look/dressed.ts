import { contrast, readable } from "./contrast";
import { designs, type Design } from "./designs";
import type { KindId } from "./kinds";
import { looks, type LookId } from "./looks";
import { alike, dyeFor, shade, type Cap, type Hues } from "./paint";
import type { Tune } from "./tune";

/* The colors of a whole page, the way somebody set them on the desk. */

export type Colors = Record<`--${string}`, string>;

/** What's written on what. Whatever a page is painted, this has to be easy to read. */
const WRITTEN: [text: `--${string}`, ground: `--${string}`][] = [
  ["--on-button", "--button"],
  ["--paper-ink", "--paper"],
  ["--band-ink", "--band"],
  ["--panel-ink", "--panel"],
  ["--name", "--cabinet"],
];
/** And where the words aren't in front of a picture, but on the page itself. */
const ON_PAGE: typeof WRITTEN = (["--back", "--sky"] as const).flatMap((ground) => [
  ["--ink", ground],
  ["--name", ground],
]);

const CREAM = "#fbf0da";

export function colorsFor(kind: KindId, look: LookId, tune: Tune): Colors {
  const design = look === "own" ? designs[kind] : undefined;
  const drawn: Colors = design?.colors ?? looks[look as Exclude<LookId, "own">].colors[kind];
  const hues = design?.hues ?? huesOf(drawn);
  const dye = dyeFor(tune, hues);
  let colors = { ...drawn };
  if (dye) {
    for (const [name, color] of Object.entries(drawn)) colors[name as keyof Colors] = dye(color);
    // A calm picture is a little paler. The words on it aren't, or they'd get hard to read.
    if (tune.energy < 2) {
      const words = dyeFor({ ...tune, energy: 2 }, hues);
      for (const name of ["--ink", "--menu"] as const) {
        if (drawn[name]) colors[name] = words?.(drawn[name]) ?? drawn[name];
      }
    }
    if (design?.over && dye.paints) {
      const [ground, ink] = [dye(design.over), colors["--ink"]];
      colors["--menu"] = legible(readable(ground, colors["--menu"] ?? ink, ink), ground, 4.6);
    }
    // In black and white, a loud page is paper. Gray would look like its color had gone missing.
    if (dye.inky && isLoud(drawn)) colors["--back"] = colors["--pop"] = "#f5f4f0";
  }
  if (tune.dark) colors = atNight(colors, design);
  if (dye || tune.dark) {
    for (const [text, ground] of design ? WRITTEN : [...WRITTEN, ...ON_PAGE]) {
      if (!colors[text] || !colors[ground]) continue;
      // As easy to read as it was drawn, unless that was more than it takes.
      const enough = tune.dark ? 4.6 : Math.min(4.6, contrast(drawn[text], drawn[ground]));
      colors[text] = legible(colors[text], colors[ground], enough);
    }
  }
  if (design) {
    // Two more grounds that something is written on, which aren't a pair in every design.
    const [light, dark] = [colors["--paper"], colors["--paper-ink"]];
    colors["--on-back"] = legible(readable(colors["--back"], light, dark), colors["--back"], 4.5);
    colors["--on-street"] = legible(readable(colors["--street"], light, dark), colors["--street"], 4.5);
    // And a slip of paper under the words on the picture
    colors["--slip"] = legible(readable(colors["--ink"], light, dark), colors["--ink"], 4.5);
  }
  // Sunrise has its first button in the color of the door, only deep enough for the white words on it.
  if (colors["--door"]) colors["--button"] = legible(colors["--door"], "#fffaf0", 4.5);
  return colors;
}

/** The same color, as much lighter or darker as it takes to read it on `ground`. */
function legible(text: string, ground: string, enough: number) {
  if (contrast(text, ground) >= enough) return text;
  const lighter = contrast("#ffffff", ground) > contrast("#000000", ground);
  let next = text;
  for (let l = 0.05; l <= 1 && contrast(next, ground) < enough; l += 0.05) {
    next = shade(text, (own) => (lighter ? Math.min(1, own + l) : Math.max(0, own - l)));
  }
  return next;
}

/* ---------- with the lights off ---------- */

/** No lighter than this, and a little less strong than by day. */
const under = (color: string, most: number, strong = 0.78) => shade(color, (own) => Math.min(own, most), strong);
const darkOn = (ground: string) => contrast(ground, "#000000") < contrast(ground, "#ffffff");

/** Light words on everything, every ground dark, and a button that was dark is a light one now. */
function atNight(day: Colors, design: Design | undefined): Colors {
  const night: Colors = { ...day, "--ink": CREAM, "--name": CREAM };
  const button = day["--button"];
  if (button && darkOn(button) && contrast(button, "#ffffff") > 7) {
    Object.assign(night, { "--button": CREAM, "--on-button": under(button, 0.3) });
  }
  if (design) {
    Object.assign(night, {
      "--menu": CREAM,
      "--back": under(day["--back"], 0.3),
      "--paper": under(day["--paper-ink"], 0.2),
      "--paper-ink": CREAM,
      "--band": under(day["--band"], 0.42, 0.9),
      "--band-ink": CREAM,
      "--street": "#17234a",
    });
  } else if (day["--h4"]) {
    // Sunrise: the moon is out.
    Object.assign(night, {
      "--paper": under(day["--h4"], 0.2),
      "--on-h4": CREAM,
      "--sky": "#101a3c",
      "--sky2": "#17254f",
      "--sky3": "#213463",
      "--sky4": "#33497c",
      "--sun": "#fbf3df",
      ...Object.fromEntries((["--h1", "--h2", "--h3", "--h4"] as const).map((h, i) => [h, moonlit(day[h], i)])),
      "--path": moonlit(day["--path"], 0),
      ...HOUSE,
    });
  } else if (day["--panel"]) {
    Object.assign(night, { "--back": under(day["--back"], 0.27), "--panel": under(day["--panel"], 0.17) });
    night["--panel-ink"] = CREAM;
    if (isLoud(day)) night["--pop"] = shade(day["--pop"], (own) => Math.max(own, 0.72));
  } else {
    Object.assign(night, {
      "--cabinet": under(day["--cabinet"], 0.4, 1),
      "--night": under(day["--night"], 0.15),
      "--late": under(day["--late"], 0.19),
      "--road": under(day["--road"], 0.36),
    });
  }
  return night;
}

/** A building with its lights on. */
const HOUSE = { "--wall": "#2b4469", "--shade": "#223858", "--roof": "#0b1526", "--glass": "#ffd27a" };
/** A hill, from the farthest (0) to the nearest. */
const moonlit = (color: string, near: number) => under(color, [0.42, 0.34, 0.27, 0.19][near]);

/** The two colors that say what a look is like before anybody paints it. */
export function capOf(kind: KindId, look: LookId): Cap {
  const { main, pop, spark } = look === "own" ? designs[kind].hues : huesOf(looks[look].colors[kind]);
  return [main[0], pop?.[0] ?? spark?.[0] ?? main.at(-1)!];
}

/** One loud color with dark words on it, and not a deep one with a button that jumps out. */
const isLoud = (colors: Colors) => !!colors["--pop"] && colors["--pop"] === colors["--back"];

/** What the colors of a shared look do. */
function huesOf(colors: Colors): Hues {
  const { "--h3": hill, "--sky4": sky, "--door": door, "--back": back, "--pop": pop, "--cabinet": cabinet } = colors;
  if (hill) return { main: [hill], pop: [sky], spark: [sky, hill].some((it) => alike(it, door)) ? undefined : [door] };
  if (cabinet) return { main: [cabinet], pop: [colors["--glow"]] };
  return isLoud(colors) ? { main: [back, colors["--ink"]] } : { main: [back], pop: [pop] };
}
