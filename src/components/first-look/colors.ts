import type { KindId } from "./kinds";

/* The colors the three shared looks have for each kind of place. */

type Colors = Record<`--${string}`, string>;

/* ---------- Sunrise: a sky, the hills under it, and the building ---------- */

/** From the edge of the picture in to the sun, and the path under it. */
const skies = {
  peach: ["#fbe6cb", "#f9d8b2", "#f7c798", "#f4b17c", "#fff3da", "#f3d9ae"],
  gold: ["#fff0c9", "#ffe5a6", "#ffd67f", "#ffc158", "#fff8e2", "#f6dfae"],
  dew: ["#e3eeec", "#d2e4e3", "#bfd8d9", "#f8d9a4", "#fff6df", "#ead9b4"],
  rose: ["#fde8e2", "#fbd6d0", "#f8c0be", "#f4a4a8", "#fff4e6", "#f8dcc6"],
  cream: ["#fdf0d2", "#fbe3b2", "#f8d290", "#f4bb6a", "#fff7e2", "#f3deb4"],
  mint: ["#e6f5ea", "#d0ecd9", "#b5dfc6", "#ffe39a", "#fffbe8", "#f0e2b8"],
  lilac: ["#efe6f7", "#e2d3f1", "#d2bde8", "#f7b9c9", "#fff1ec", "#f3dccb"],
  ice: ["#e4f1fa", "#cfe6f5", "#b3d7ee", "#ffe0a8", "#fffaf0", "#f0dfba"],
  coral: ["#ffe5dc", "#ffd0c2", "#ffb5a1", "#ff977f", "#fff2df", "#fbdcc0"],
  melon: ["#fff1dc", "#ffe0b8", "#ffc98a", "#ff9f6b", "#fff6dc", "#f8ddb0"],
  sand: ["#f8eddc", "#f1dfc3", "#e8cda6", "#dcb685", "#fffaf0", "#f4e4c6"],
  bubble: ["#ffe7f0", "#ffd2e3", "#ffb6d2", "#ff97be", "#fff5ee", "#fbdccd"],
  aqua: ["#dff6f4", "#c3ece9", "#9fdfdc", "#ffd98f", "#fffaea", "#f2e2b6"],
} satisfies Record<string, string[]>;

/** From the farthest to the nearest. The nearest one's color is also the text's and the roofs'. */
const hills = {
  pine: ["#8fae9a", "#5d8a78", "#2f6152", "#17332f"],
  olive: ["#b9bd7c", "#8a9a55", "#5b7239", "#2c3d22"],
  sea: ["#93b4b5", "#5f8d94", "#2f6270", "#12303d"],
  plum: ["#dba0a8", "#b96f8a", "#87446a", "#4a1330"],
  navy: ["#94aec2", "#6386a5", "#395f85", "#1b2f4f"],
  meadow: ["#b6d98a", "#84bd62", "#4b8f45", "#1f4a2c"],
  moss: ["#a9b588", "#7c9161", "#4e6a42", "#243a26"],
  rust: ["#e2a679", "#c97b4c", "#9a4e2c", "#4a2015"],
  teal: ["#8fd0c5", "#4fa99d", "#1f776f", "#0e3f3f"],
  grape: ["#b7a4dd", "#8a73c0", "#5b4596", "#2b1e57"],
  indigo: ["#9fb0e6", "#6c80cf", "#3c4fa3", "#1a2358"],
  wine: ["#dc9b94", "#b9605f", "#84343f", "#42121f"],
  berry: ["#eaa0bd", "#cf6a95", "#98386a", "#4d1038"],
  cocoa: ["#cfab88", "#a87f5c", "#754f36", "#38200f"],
  slate: ["#a9b5be", "#7b8b98", "#4d5f6f", "#1f2b38"],
} satisfies Record<string, string[]>;

type Dawn = {
  door: string;
  glass: string;
  ink?: string;
  shade?: string;
  /** For buildings with something white on the roof, which wouldn't show against a pale one. */
  sun?: string;
};

function dawn(
  sky: keyof typeof skies,
  land: keyof typeof hills,
  { door, glass, ink, shade = "#ecdfc6", ...own }: Dawn,
): Colors {
  const [sky1, sky2, sky3, sky4, sun, path] = skies[sky];
  const [h1, h2, h3, h4] = hills[land];
  return {
    "--name": ink ?? h4,
    "--ink": ink ?? h4,
    "--paper": "#fffaf0",
    "--sky": sky1,
    "--sky2": sky2,
    "--sky3": sky3,
    "--sky4": sky4,
    "--sun": own.sun ?? sun,
    "--h1": h1,
    "--h2": h2,
    "--h3": h3,
    "--h4": h4,
    "--path": path,
    "--wall": "#fffaf0",
    "--shade": shade,
    "--roof": ink ?? h4,
    "--glass": glass,
    "--door": door,
  };
}

export const sunrise: Record<KindId, Colors> = {
  church: dawn("peach", "pine", { door: "#a4482f", glass: "#e58b56" }),
  youth: dawn("aqua", "indigo", { door: "#ff5a3c", glass: "#ffd23f" }),
  nonprofit: dawn("cream", "teal", { door: "#d9502e", glass: "#ffb93f", sun: "#ffe2a3" }),
  school: dawn("ice", "meadow", { door: "#d8402c", glass: "#ffc93a", ink: "#1f3350" }),
  restaurant: dawn("gold", "olive", { door: "#d2412a", glass: "#ffc658", ink: "#3f1d14", shade: "#eedfc0" }),
  pizza: dawn("rose", "olive", { door: "#d8321f", glass: "#ffc33d", ink: "#4f1712" }),
  coffee: dawn("sand", "cocoa", { door: "#b5532a", glass: "#ffce85" }),
  bakery: dawn("aqua", "berry", { door: "#f0508c", glass: "#eeb060", ink: "#4d1038" }),
  bar: dawn("melon", "wine", { door: "#b3622c", glass: "#ffb72e", sun: "#ffd08a" }),
  farm: dawn("cream", "meadow", { door: "#c5301f", glass: "#ffd257", ink: "#2f2413" }),
  builder: dawn("ice", "slate", { door: "#f0761f", glass: "#e3a951" }),
  plumbing: dawn("dew", "navy", { door: "#e0452c", glass: "#e8ae38" }),
  electric: dawn("lilac", "indigo", { door: "#f2542d", glass: "#ffc81f" }),
  heating: dawn("ice", "rust", { door: "#e8502c", glass: "#ffc463", sun: "#ffc66b" }),
  lawn: dawn("mint", "meadow", { door: "#e0452c", glass: "#ffcf4d" }),
  cleaning: dawn("mint", "teal", { door: "#ff6a4d", glass: "#ffcf52", sun: "#8fd6cf" }),
  handy: dawn("dew", "sea", { door: "#d9571f", glass: "#ffcf73", shade: "#e2dcc9" }),
  auto: dawn("sand", "slate", { door: "#d2341f", glass: "#ffd27a", shade: "#d9d5cb" }),
  salon: dawn("rose", "plum", { door: "#cf2f55", glass: "#ffd08a", shade: "#f1dcd3" }),
  barber: dawn("peach", "navy", { door: "#c62f2c", glass: "#ffd27a" }),
  nails: dawn("bubble", "grape", { door: "#e8274b", glass: "#ffd27a" }),
  gym: dawn("coral", "slate", { door: "#e8402a", glass: "#ffd257" }),
  dentist: dawn("ice", "teal", { door: "#ff6f61", glass: "#ffd77a", shade: "#dfe6e4", sun: "#ffc45e" }),
  health: dawn("mint", "sea", { door: "#e8505b", glass: "#ffdf96" }),
  shop: dawn("rose", "berry", { door: "#1a8f8a", glass: "#ffd27a" }),
  flowers: dawn("lilac", "moss", { door: "#e23a6a", glass: "#ffd76a", sun: "#ffdc9c" }),
  pets: dawn("ice", "olive", { door: "#d9732f", glass: "#ffd257", ink: "#3a2418" }),
  photo: dawn("melon", "plum", { door: "#f2543d", glass: "#ffcf5c", ink: "#2a1533" }),
  events: dawn("lilac", "plum", { door: "#c5213f", glass: "#ffcf4d" }),
  inn: dawn("melon", "pine", { door: "#b5402a", glass: "#ffcf6a" }),
  realty: dawn("dew", "moss", { door: "#c9452f", glass: "#ffd27a" }),
  office: dawn("sand", "navy", { door: "#8f2f2a", glass: "#ffd78f" }),
  startup: dawn("lilac", "grape", { door: "#ff5a3c", glass: "#ffd23f" }),
  other: dawn("cream", "navy", { door: "#c4432d", glass: "#ffc868", shade: "#e6dcc8" }),
};

/* ---------- Big and bright: one loud color behind one round thing ---------- */

/** Dark words on a loud color. */
const loud = (back: string, ink: string, paper = "#fff3da"): Colors => ({
  "--name": ink,
  "--ink": ink,
  "--back": back,
  "--button": ink,
  "--on-button": paper,
  "--panel": ink,
  "--panel-ink": paper,
  "--pop": back,
});

/** Light words on a deep one, with a button that jumps out. */
const deep = (back: string, dark: string, pop: string, paper = "#fff3da"): Colors => ({
  "--name": paper,
  "--ink": paper,
  "--back": back,
  "--button": pop,
  "--on-button": dark,
  "--panel": dark,
  "--panel-ink": paper,
  "--pop": pop,
});

export const bright: Record<KindId, Colors> = {
  church: deep("#2546b8", "#0d1a45", "#ffc02e", "#fff3d0"),
  youth: loud("#ffd21f", "#1b1033"),
  nonprofit: deep("#0f766e", "#0a3b3a", "#ffc02e"),
  school: loud("#9bdcff", "#1c2a5e"),
  restaurant: loud("#ffd23f", "#5a1a12", "#fff0c2"),
  pizza: deep("#157a4c", "#0c3a26", "#ffcf3f"),
  coffee: deep("#6b2f1a", "#35140a", "#ffc56b"),
  bakery: loud("#8be3d8", "#5a1238"),
  bar: loud("#ffb627", "#3a1608"),
  farm: deep("#196fc1", "#0c2f5c", "#ffd23f"),
  builder: loud("#ffc21f", "#1b1b1f"),
  plumbing: deep("#14507e", "#0b2b47", "#ffcf3f"),
  electric: deep("#4a32c9", "#1d1459", "#ffdc2e"),
  heating: loud("#ff9d7a", "#14264f"),
  lawn: loud("#ffe56b", "#14452a"),
  cleaning: loud("#4fd4c8", "#083f45"),
  handy: loud("#ff7a33", "#12244a"),
  auto: deep("#cf2a1a", "#3d0a06", "#ffd23f"),
  salon: loud("#ffbccb", "#7a0f34", "#fff0ee"),
  barber: loud("#a9ddd0", "#14203f"),
  nails: deep("#6a2c9e", "#2c0f47", "#ffb1c4", "#fff1ee"),
  gym: loud("#d4f53c", "#17171b"),
  dentist: loud("#86e3ea", "#0b3d5c"),
  health: loud("#ffc2b0", "#1f3f66"),
  shop: loud("#ffd35c", "#5a1030"),
  flowers: loud("#bdebc9", "#7a0f44"),
  pets: loud("#ffb54a", "#3b1d0c"),
  photo: loud("#ff8257", "#1d0f26"),
  events: deep("#cf2470", "#3f0a3a", "#ffe45c"),
  inn: deep("#1f5f50", "#0e2e28", "#ffbe5c"),
  realty: loud("#ffc861", "#17382c"),
  office: deep("#123f66", "#0a2238", "#f2c14e"),
  startup: deep("#2d5bff", "#0d1a4f", "#ffd21f"),
  other: deep("#0f6b52", "#16302a", "#ffc94a"),
};

/* ---------- Roadside: the sign's box, the night around it, its bulbs, and the green of a road sign ---------- */

const sign = (cabinet: string): Colors => ({
  "--name": "#fff6dc",
  "--cabinet": cabinet,
  "--night": "#0f1c31",
  "--late": "#16294a",
  "--glow": "#ffcf5c",
  "--road": "#0b6248",
});

export const roadside: Record<KindId, Colors> = {
  church: sign("#1f6b52"),
  youth: sign("#7a2fb5"),
  nonprofit: sign("#b94d16"),
  school: sign("#c23a1e"),
  restaurant: sign("#c5301f"),
  pizza: sign("#1c7a45"),
  coffee: sign("#86431f"),
  bakery: sign("#c73472"),
  bar: sign("#a8480f"),
  farm: sign("#b5301c"),
  builder: sign("#b55a08"),
  plumbing: sign("#1f5fa8"),
  electric: sign("#5a3fd0"),
  heating: sign("#c2401f"),
  lawn: sign("#2f7a34"),
  cleaning: sign("#0f7a90"),
  handy: sign("#1f5fa8"),
  auto: sign("#b8261c"),
  salon: sign("#b8265c"),
  barber: sign("#2850a8"),
  nails: sign("#9a2fa8"),
  gym: sign("#c22a2a"),
  dentist: sign("#0f7f9a"),
  health: sign("#0f7a6a"),
  shop: sign("#a8283f"),
  flowers: sign("#b02a6e"),
  pets: sign("#b85a12"),
  photo: sign("#6a42b8"),
  events: sign("#a81f58"),
  inn: sign("#8f4a1c"),
  realty: sign("#1f6b52"),
  office: sign("#2a5a9a"),
  startup: sign("#4549d6"),
  other: sign("#0f7a80"),
};
