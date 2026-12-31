/*
 * Takes the pictures of the first looks that the homepage computer puts a visitor's name on, and notes where the
 * name goes. Take them again after changing how a look is drawn (src/components/first-look):
 *
 *   npm run build && npm start
 *   node scripts/looks.mjs http://localhost:3000
 *   node scripts/looks.mjs http://localhost:3000 bakery bar      (only these kinds of place)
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
    Array.from(document.querySelectorAll("#first-look-kind option"), (option) => option.value),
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

await mkdir(join(ROOT, "public/looks"), { recursive: true });
try {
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
} finally {
  await browser.close();
}
