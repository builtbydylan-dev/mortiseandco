/*
 * Takes the pictures that stand in for the 3D on the Work, About and 404 pages and for Dylan's card: until it's ready,
 * and in browsers without it. Take them again after changing how any of it looks, or it will jump when the 3D takes over:
 *
 *   node scripts/stills.mjs          all of them
 *   node scripts/stills.mjs shelf    just the shelf (Work), the rooms (About), the lift (404) or the card
 *
 * It draws the pages' own 3D in a browser, by way of Playwright, which isn't part of this project. To add it to
 * this computer: npm install --no-save playwright && npx playwright install chromium
 *
 * The computer on the homepage is the exception: the README says how to take its pictures.
 */
import { existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const COMPONENTS = join(ROOT, "src/components");

/* ---------- a page with nothing but a canvas, and the project's own files to draw on it ---------- */

const PAGE = `<!doctype html>
<script type="importmap">{
  "imports": {
    "@/": "/src/",
    "three": "/node_modules/three/build/three.module.js",
    "three/": "/node_modules/three/",
    "uqr": "/node_modules/uqr/dist/index.mjs",
    "next/image": "data:text/javascript,export const getImageProps = ({ src }) => ({ props: { srcSet: src } })"
  }
}</script>
<style>
  @font-face { font-family: Fraunces; src: url(/src/app/fonts/fraunces.woff2); font-weight: 100 900 }
  @font-face { font-family: Fraunces; src: url(/src/app/fonts/fraunces-italic.woff2); font-weight: 100 900; font-style: italic }
  @font-face { font-family: Franklin; src: url(/src/app/fonts/libre-franklin.woff2); font-weight: 100 900 }
  @font-face { font-family: Caveat; src: url(/src/app/fonts/caveat.woff2); font-weight: 400 700 }
  @font-face { font-family: Geist; src: url(/src/app/fonts/geist-mono.woff2); font-weight: 500 600 }
  :root { --font-fraunces: Fraunces; --font-franklin: Franklin; --font-caveat: Caveat; --font-geist-mono: Geist }
  html, body { height: 100%; margin: 0; overflow: hidden }
  canvas { position: absolute; width: 100%; height: 100% }
</style>
<canvas></canvas>`;

const TYPES = {
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".ts": "text/javascript",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};

const server = createServer(async ({ url }, response) => {
  const path = decodeURIComponent(new URL(url, "http://localhost").pathname);
  if (path === "/") return response.setHeader("content-type", "text/html").end(PAGE);
  const places = [join(ROOT, path), join(ROOT, `${path}.ts`), join(ROOT, "public", path)];
  const file = places.find((place) => place.startsWith(ROOT) && existsSync(place) && statSync(place).isFile());
  if (!file) return response.writeHead(404).end();
  let body = await readFile(file);
  if (extname(file) === ".ts") {
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext };
    body = ts.transpileModule(body.toString(), { compilerOptions }).outputText;
  }
  response.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream").end(body);
});

/* ---------- what to draw (these run in the browser) ---------- */

/** A room from where you stop to read. The door in it is `door` pixels high, on a floor `foot` pixels down. */
async function drawRoom({ shape, stop, door, foot, middle }) {
  const { createScene } = await import("/src/components/rooms/scene");
  const { AWAY, DOOR, EYE, USUAL, patchesAt, wallAt } = await import("/src/components/rooms/plan");
  const room = await createScene({
    canvas: document.querySelector("canvas"),
    shape,
    light: { [shape]: `/src/components/rooms/light/${shape}.webp` },
    photo: "/dylan-hovanec.jpg",
  });
  room.resize(innerWidth, innerHeight);
  const meter = door / DOOR.height;
  room.draw({
    now: 0,
    time: 3,
    view: { z: wallAt(shape, stop) + AWAY, aside: 0, up: 0, x: innerWidth * middle, y: foot - EYE * meter, meter },
    // Without the sun on the walls and the photo: the page puts those there itself.
    patches: patchesAt(USUAL[shape]).map((patches) => patches.map((patch) => ({ ...patch, tint: [0, 0, 0] }))),
    sunny: [0, 0, 0],
    picture: [0, 0, 0, 0],
    drops: [],
    gone: 0,
  });
}

/** The shelf at rest, with its front book's cover in the place given. */
async function drawShelf(front) {
  const { createScene } = await import("/src/components/bookshelf/scene");
  const { books } = await import("/src/components/bookshelf/books");
  const shelf = await createScene({ canvas: document.querySelector("canvas"), books, small: false });
  shelf.resize(innerWidth, innerHeight);
  const still = { now: 0, turn: 0, leanX: 0, leanY: 0, peek: 0, out: 0, open: 0, turned: [0, 0, 0], forward: true };
  shelf.draw({ ...still, front, reading: front });
}

/** The lift from inside. The doorway is `door` pixels high and `wide` times as wide, on a floor `foot` pixels down. */
async function drawLift({ door, foot, wide, ceiling, sides = [0.6, 1.75], ...rest }) {
  const { createScene } = await import("/src/components/lift/scene");
  const { AWAY, DOOR, EYE } = await import("/src/components/lift/plan");
  const meter = door / DOOR;
  const half = (DOOR * wide) / 2;
  const lift = await createScene({
    canvas: document.querySelector("canvas"),
    sky: "/src/components/lift/sky.webp",
    fit: { half, left: -half - sides[0], right: half + sides[1], height: DOOR + (foot - door - ceiling) / meter },
  });
  lift.resize(innerWidth, innerHeight);
  const view = { x: innerWidth / 2, y: foot - EYE * meter, meter, z: AWAY, aside: 0, up: 0 };
  const still = { now: 0, time: 0, view, lamp: 1, day: 1, passing: 0, speed: 0, there: 0, swing: [0.1, 0], gone: 0 };
  lift.draw({ ...still, ...rest });
}

/** Dylan's card from the front, or as far as it has `turn`ed, with the middle of it in the middle of the window. */
async function drawCard({ unit, on, turn = 0, tilt = 0 }) {
  const { createScene } = await import("/src/components/card/scene");
  const { createScreen } = await import("/src/components/card/screen");
  const { createSlides } = await import("/src/components/card/slides");
  const { card: words } = await import("/src/content/card");
  const { fontNames, loadFonts } = await import("/src/lib/canvas");
  const { encode } = await import("uqr");
  const fonts = fontNames();
  await loadFonts(
    Object.values(fonts).flatMap((font) => [400, 500, 600, 700].map((weight) => `${weight} 20px ${font}`)),
  );
  const screen = createScreen({ fonts, scale: 1 });
  const card = await createScene({ canvas: document.querySelector("canvas"), fonts, words, screen: screen.material });
  card.label(encode("https://www.mortiseandco.com/card", { ecc: "M", boostEcc: true, border: 0 }).data, "");
  screen.say({ text: "", hint: "your church or business name" });
  if (on) {
    const { hello } = createSlides({ fonts, scale: 1, words, photo: "/dylan-hovanec.jpg" });
    screen.show((await hello(0, true)).picture, true);
    screen.switch(true);
    card.light(true);
  }
  screen.update(0, 1, turn);
  card.resize(innerWidth, innerHeight, unit);
  card.draw(0, { turn, tilt, away: 0, apart: 0 });
}

/** Both sides of the card, next to each other on its wall. */
async function hangCards(pictures) {
  const { WALL } = await import("/src/components/card/layout");
  const { card: words } = await import("/src/content/card");
  await document.fonts.load("600 20px Fraunces");
  document.body.style.background = `
    radial-gradient(110% 80% at 24% 4%, rgb(255 255 255 / 0.17), transparent 62%),
    radial-gradient(130% 90% at 64% 112%, rgb(0 0 0 / 0.36), transparent 64%), ${WALL}`;
  const sign = document.createElement("p");
  sign.textContent = words.wall;
  sign.style.cssText = `position: absolute; inset: 0; margin: 0; text-align: center; font: 600 520px / 560px Fraunces;
    letter-spacing: -0.045em; color: rgb(255 255 255 / 0.1)`;
  const sides = pictures.map(({ src, width, x, lean }) => {
    const side = new Image();
    side.src = src;
    side.width = width;
    side.style.cssText = `position: absolute; left: ${x}px; top: 50%; translate: -50% -50%; rotate: ${lean}deg`;
    return side;
  });
  document.body.replaceChildren(sign, ...sides);
  await Promise.all(sides.map((side) => side.decode()));
}

/* ---------- taking the pictures ---------- */

async function take(browser, [width, height], draw, options, deviceScaleFactor = 1) {
  const page = await browser.newPage({
    viewport: { width: Math.round(width), height: Math.round(height) },
    deviceScaleFactor,
  });
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.evaluate(draw, options);
  const picture = await page.screenshot({ omitBackground: true });
  await page.close();
  return sharp(picture);
}

async function save(picture, file, options) {
  const { width, height, size } = await picture.webp({ effort: 6, ...options }).toFile(join(COMPONENTS, file));
  console.log(`src/components/${file}: ${width} × ${height}, ${Math.round(size / 1024)} KB`);
}

const jobs = {
  /** Where the door is in them is also in rooms.module.css (--share and --floor). */
  async rooms(browser) {
    const shapes = [
      { shape: "wide", size: [2240, 900], door: 352, foot: 660, middle: 0.7 },
      { shape: "tall", size: [1500, 1310], door: 240, foot: 1080, middle: 0.5 },
    ];
    for (const { shape, size, ...view } of shapes) {
      for (const stop of [0, 1, 2, 3]) {
        const picture = await take(browser, size, drawRoom, { shape, stop, ...view });
        await save(picture, `rooms/stills/${shape}-${stop}.webp`, { quality: 80, smartSubsample: true });
      }
    }
  },

  /** How far it reaches beyond the front book is also in bookshelf.module.css (.picture). */
  async shelf(browser) {
    const picture = await take(browser, [1700, 2700], drawShelf, { x: 850, y: 500, width: 640 });
    const cut = await picture.extract({ left: 354, top: 74, width: 1072, height: 2416 }).png().toBuffer();
    const scaled = (width) => sharp(cut).resize(width, null, { kernel: "cubic" });
    await save(scaled(900), "bookshelf/stills/shelf.webp", { quality: 60, alphaQuality: 100 });
    await save(scaled(560), "bookshelf/stills/shelf-small.webp", { quality: 62, alphaQuality: 100 });
  },

  /** What's outside, a door, and the floor. lift.module.css puts them together. */
  async lift(browser) {
    const [width, height] = [1100, 1028];
    const doorway = { door: height, foot: height, wide: width / height, ceiling: -150 };
    const open = await take(browser, [width, height], drawLift, { ...doorway, open: 1 });
    const shut = await take(browser, [width, height], drawLift, { ...doorway, open: 0, day: 0, passing: 0.18 });
    const floor = await take(browser, [1600, 340], drawLift, {
      door: 594.5,
      foot: 0,
      wide: 1.07,
      ceiling: -739.5,
      sides: [3, 3],
      open: 0,
      day: 0,
    });
    // The doorway gets smaller toward its far side, and what's outside starts there.
    const far = 3.4 / 3.7;
    const eye = 1.05 / 2.05;
    const left = Math.round((width * (1 - far)) / 2);
    const top = Math.round(height * (1 - eye) * (1 - far));
    const bottom = Math.round(height * eye * (1 - far));
    const outside = open.extract({ left, top, width: width - 2 * left, height: height - top - bottom });
    await save(outside.resize(900), "lift/outside.webp", { quality: 66 });
    await save(shut.extract({ left: 0, top: 0, width: width / 2, height }).resize(400), "lift/leaf.webp", {
      quality: 70,
    });
    await save(floor.resize(1200), "lift/floor.webp", { quality: 36 });
  },

  /** How far they reach beyond the card is also in card.module.css (.still). */
  async card(browser) {
    const unit = 300;
    const size = [(2 + 1.8) * unit, (3.5 + 1.8) * unit];
    const sides = { off: { on: false }, on: { on: true }, back: { on: false, turn: Math.PI } };
    for (const [name, side] of Object.entries(sides)) {
      const picture = await take(browser, size, drawCard, { unit, ...side });
      await save(picture, `card/stills/${name}.webp`, { quality: 82, alphaQuality: 90, smartSubsample: true });
    }
    // And the one that comes along with its link.
    const hung = [];
    for (const { x, lean, unit, ...side } of [
      { x: 812, lean: 8, unit: 148, on: false, turn: Math.PI + 0.12 },
      { x: 430, lean: -7, unit: 160, on: true, turn: 0.1 },
    ]) {
      const picture = await take(browser, [3.8 * unit, 5.3 * unit], drawCard, { unit, ...side }, 2);
      const small = `data:image/png;base64,${(await picture.png().toBuffer()).toString("base64")}`;
      hung.push({ src: small, width: 3.8 * unit, x, lean });
    }
    const link = await take(browser, [1200, 630], hangCards, hung);
    await link.jpeg({ quality: 88, mozjpeg: true }).toFile(join(ROOT, "src/app/card/opengraph-image.jpg"));
  },
};

const wanted = process.argv.slice(2);
const unknown = wanted.find((name) => !(name in jobs));
if (unknown)
  throw new Error(`There's no "${unknown}". Pick from ${Object.keys(jobs).join(", ")}, or leave it out for all.`);

const { chromium } = createRequire(import.meta.url)("playwright");
await new Promise((resolve) => server.listen(0, resolve));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
try {
  for (const [name, job] of Object.entries(jobs)) if (!wanted.length || wanted.includes(name)) await job(browser);
} finally {
  await browser.close();
  server.close();
}
