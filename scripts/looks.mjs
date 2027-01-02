/*
 * Takes the pictures of the first looks that the homepage computer puts a visitor's name on, and notes where the
 * name goes. Also puts the round things people pick a kind of place by (rounds.tsx) in one picture, side by side, and
 * takes the pictures of Dylan's card: its sign before that moves, and what comes along with its link. Take them again
 * after changing how any of it is drawn (src/components/first-look, src/components/card):
 *
 *   npm run build && npm start
 *   node scripts/looks.mjs http://localhost:3000
 *   node scripts/looks.mjs http://localhost:3000 bakery bar      (only these kinds of place, and the round things)
 *   node scripts/looks.mjs http://localhost:3000 rounds          (only the round things)
 *   node scripts/looks.mjs http://localhost:3000 card            (only the card)
 *
 * It opens the looks in a browser, by way of Playwright, which isn't part of this project. To add it to this
 * computer: npm install --no-save playwright && npx playwright install chromium
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const BOXES = join(ROOT, "src/components/first-look/name-boxes.json");
const [address = "http://localhost:3000", ...only] = process.argv.slice(2);

/** The computer's screen, in its own pixels (see screen.ts), and how much of the page it scrolls through. */
const SCREEN = { width: 1280, height: 886 };
const TALLEST = 1900;

/** The width and height of a round thing's picture. */
const ROUND = 128;

/** Every look but "own", which the computer draws live. */
const LOOKS = ["sunrise", "bright", "roadside"];

/** How many pages are open at once. */
const HANDS = 4;

/** Just the website: without our bar, and without a name. */
const STYLE = `
  :has(> [data-look-page]) { --bar: 0px !important }
  [data-look-page] ~ *, nextjs-portal { display: none !important }
  [data-name] { visibility: hidden }`;

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: SCREEN, reducedMotion: "reduce" });

const pageOf = (look, kind) => `${address}/first-look?${new URLSearchParams({ name: "x", kind, look })}`;

/** Every kind of place, from the list people choose theirs from. */
async function readKinds() {
  const page = await context.newPage();
  await page.goto(pageOf("bright", "other"));
  const kinds = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[name="first-look-kind"]'), (choice) => choice.value),
  );
  await page.close();
  return kinds;
}

/** Takes one picture. Returns where the name goes in it: left, top, width and height. */
async function take(page, look, kind) {
  await page.goto(pageOf(look, kind));
  await page.waitForSelector("[data-name]");
  await page.addStyleTag({ content: STYLE });
  await page.evaluate(() => document.fonts.ready);
  const { box, end } = await page.evaluate(() => {
    const { left, top, width, height } = document.querySelector("[data-name]").getBoundingClientRect();
    return {
      box: [left, top, width, height].map((n) => Math.round(n * 10) / 10),
      // The page ends with the name once more, so the picture stops before that.
      end: document.querySelector("[data-look-end]").getBoundingClientRect().top,
    };
  });
  const clip = { x: 0, y: 0, width: SCREEN.width, height: Math.min(TALLEST, Math.floor(end)) };
  const picture = await page.screenshot({ fullPage: true, clip });
  const file = `public/looks/${look}-${kind}.webp`;
  const { size } = await sharp(picture).webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(join(ROOT, file));
  console.log(`${file}: ${clip.width} × ${clip.height}, ${Math.round(size / 1024)} KB`);
  return box;
}

/**
 * Takes a round thing off its page, and leaves everything around it out. It's pictured on black and on white:
 * where those two differ, you can see through it. (Some have holes, painted in the page's color.)
 */
async function lift(page, kind) {
  await page.goto(pageOf("own", kind));
  await page.waitForSelector("canvas[data-up]"); // from here on, the page stays as it is
  await page.evaluate(
    ([kind, size]) => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.innerHTML = `<use href="#round-${kind}" width="${size}" height="${size}" />`;
      svg.setAttribute("style", `position: fixed; z-index: 9999; inset: 0 auto auto 0; background: var(--back)`);
      svg.setAttribute("width", size);
      svg.setAttribute("height", size);
      document.querySelector("[data-look-page]").parentElement.append(svg);
    },
    [kind, ROUND],
  );
  await page.evaluate(() => document.fonts.ready);
  const on = async (color) => {
    await page.addStyleTag({ content: `:root, :root * { --back: ${color} !important }` });
    const picture = await page.screenshot({ clip: { x: 0, y: 0, width: ROUND, height: ROUND } });
    return sharp(picture).removeAlpha().raw().toBuffer();
  };
  const black = await on("#000");
  const white = await on("#fff");
  const pixels = Buffer.alloc(ROUND * ROUND * 4);
  for (let i = 0; i < ROUND * ROUND; i++) {
    const [b, w] = [black, white].map((it) => it.subarray(i * 3, i * 3 + 3));
    const solid = 1 - (w[0] - b[0] + (w[1] - b[1]) + (w[2] - b[2])) / 765;
    for (let c = 0; c < 3; c++) pixels[i * 4 + c] = solid > 0.004 ? Math.min(255, b[c] / solid) : 0;
    pixels[i * 4 + 3] = Math.round(255 * Math.max(0, solid));
  }
  return pixels;
}

/** All of the round things in one picture. */
async function lineUp(kinds) {
  const queue = kinds.map((kind, i) => ({ kind, left: i * ROUND, top: 0 }));
  const parts = [];
  await Promise.all(
    Array.from({ length: HANDS }, async () => {
      const page = await context.newPage();
      for (let job = queue.shift(); job; job = queue.shift()) {
        const raw = { width: ROUND, height: ROUND, channels: 4 };
        parts.push({ input: await lift(page, job.kind), raw, left: job.left, top: job.top });
      }
      await page.close();
    }),
  );
  const file = "public/looks/rounds.webp";
  const size = { width: kinds.length * ROUND, height: ROUND };
  const { size: bytes } = await sharp({ create: { ...size, channels: 4, background: "#0000" } })
    .composite(parts)
    .webp({ quality: 65, alphaQuality: 70, effort: 6, smartSubsample: true })
    .toFile(join(ROOT, file));
  console.log(`${file}: ${size.width} × ${size.height}, ${Math.round(bytes / 1024)} KB`);
}

/* ---------- the card ---------- */

/** The sign on a phone and in a wide window. The card shows the part of it that fits (front.tsx). */
const SIGNS = {
  tall: { viewport: { width: 390, height: 675 }, deviceScaleFactor: 2 },
  wide: { viewport: { width: 1600, height: 950 } },
};

/** What comes along with the card's link: the sign, the photo in it, and the name next to that. */
const LINK = `
  main { --deep: 112px !important; --photo: 316px !important; --gap: 12px !important }
  main > :first-child { height: 386px !important }
  main > :first-child > p { padding-left: 426px !important; font-size: 46px !important }
  main > :first-child > button, main section, main nav, main footer, main h1 ~ div { display: none !important }
  main h1 { position: absolute; left: 376px; top: 150px; height: auto !important; margin: 0 !important; font-size: 112px !important }
  main h1 + p { position: absolute; left: 382px; top: 270px; white-space: nowrap; font-size: 40px }
  main h1 + p + p { display: none }`;

async function openCard(options, script) {
  const page = await browser.newPage(options);
  if (script) await page.addInitScript(script);
  await page.goto(`${address}/card`);
  await page.waitForSelector("main > :first-child:not(:has(picture))"); // the sign moves, or it's the whole picture
  await page.addStyleTag({ content: "nextjs-portal { display: none }" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function takeCard() {
  const folder = "src/components/card/signs";
  await mkdir(join(ROOT, folder), { recursive: true });
  for (const [size, options] of Object.entries(SIGNS)) {
    const signs = {
      // The way it starts. Time stands still without these.
      shut: await openCard(options, () => void (window.requestAnimationFrame = () => 0)),
      open: await openCard({ ...options, reducedMotion: "reduce" }),
    };
    for (const [name, page] of Object.entries(signs)) {
      const data = await page.evaluate(() => document.querySelector("main canvas").toDataURL());
      await page.close();
      const file = `${folder}/${name}-${size}.webp`;
      const {
        width,
        height,
        size: bytes,
      } = await sharp(Buffer.from(data.split(",")[1], "base64"))
        .webp({ quality: 72, effort: 6, smartSubsample: true })
        .toFile(join(ROOT, file));
      console.log(`${file}: ${width} × ${height}, ${Math.round(bytes / 1024)} KB`);
    }
  }
  const page = await openCard({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.addStyleTag({ content: LINK });
  await page.waitForTimeout(1000); // the sign has another size now
  const file = "src/app/card/opengraph-image.jpg";
  const { size } = await sharp(await page.screenshot())
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(join(ROOT, file));
  console.log(`${file}: ${Math.round(size / 1024)} KB`);
  await page.close();
}

/* ---------- and now all of them ---------- */

async function takeLooks() {
  await mkdir(join(ROOT, "public/looks"), { recursive: true });
  const all = await readKinds();
  const kinds = only.length ? all.filter((kind) => only.includes(kind)) : all;
  const queue = LOOKS.flatMap((look) => kinds.map((kind) => ({ look, kind })));
  const taken = JSON.parse(await readFile(BOXES, "utf8"));
  await Promise.all(
    Array.from({ length: HANDS }, async () => {
      const page = await context.newPage();
      for (let job = queue.shift(); job; job = queue.shift()) {
        (taken[job.look] ??= {})[job.kind] = await take(page, job.look, job.kind);
      }
    }),
  );
  const looks = LOOKS.map((look) => {
    const rows = all.map(
      (kind) => `    ${JSON.stringify(kind)}: ${JSON.stringify(taken[look][kind]).replaceAll(",", ", ")}`,
    );
    return `  ${JSON.stringify(look)}: {\n${rows.join(",\n")}\n  }`;
  });
  await writeFile(BOXES, `{\n${looks.join(",\n")}\n}\n`);
  await lineUp(all);
}

try {
  if (!only.length || only.includes("card")) await takeCard();
  if (only.join() !== "card") await takeLooks();
} finally {
  await browser.close();
}
