/*
 * Takes the pictures of the first looks that the homepage computer puts a visitor's name on, and notes where the
 * name goes. Take them again after changing how a look is drawn (src/components/first-look):
 *
 *   npm run build && npm start
 *   node scripts/looks.mjs http://localhost:3000
 *
 * It opens the looks in a browser, by way of Playwright, which isn't part of this project. To add it to this
 * computer: npm install --no-save playwright && npx playwright install chromium
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const [address = "http://localhost:3000"] = process.argv.slice(2);

/** The computer's screen, in its own pixels (see screen.ts), and how much of the page it scrolls through. */
const SCREEN = { width: 1280, height: 886 };
const TALLEST = 1900;

const KINDS = ["church", "food", "trades", "beauty", "other"];
const LOOKS = ["sunrise", "bright", "roadside"];

/** Just the website: without our bar, and without a name. */
const STYLE = `
  :has(> [data-look-page]) { --bar: 0px !important }
  [data-look-page] ~ *, nextjs-portal { display: none !important }
  [data-name] { visibility: hidden }`;

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: SCREEN, reducedMotion: "reduce" });

/** Takes one picture. Returns where the name goes in it: left, top, width and height. */
async function take(look, kind) {
  const page = await context.newPage();
  await page.goto(`${address}/first-look?${new URLSearchParams({ name: "x", kind, look })}`);
  await page.waitForSelector("[data-name]");
  await page.addStyleTag({ content: STYLE });
  await page.evaluate(() => document.fonts.ready);
  const box = await page.evaluate(() => {
    const { left, top, width, height } = document.querySelector("[data-name]").getBoundingClientRect();
    return [left, top, width, height].map((n) => Math.round(n * 10) / 10);
  });
  // The page ends with the name once more, so the picture stops before that.
  const end = await page.evaluate(() => document.querySelector("[data-look-end]").getBoundingClientRect().top);
  const clip = { x: 0, y: 0, width: SCREEN.width, height: Math.min(TALLEST, Math.floor(end)) };
  const picture = await page.screenshot({ fullPage: true, clip });
  await page.close();
  const file = `public/looks/${look}-${kind}.webp`;
  const { size } = await sharp(picture).webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(join(ROOT, file));
  console.log(`${file}: ${clip.width} × ${clip.height}, ${Math.round(size / 1024)} KB`);
  return box;
}

await mkdir(join(ROOT, "public/looks"), { recursive: true });
try {
  const boxes = {};
  for (const look of LOOKS) {
    const all = await Promise.all(KINDS.map((kind) => take(look, kind)));
    // The name's place mustn't depend on what kind of place it is.
    if (new Set(all.map(String)).size > 1) throw new Error(`The name moves around in "${look}": ${all.join(" | ")}`);
    boxes[look] = all[0];
  }
  await writeFile(join(ROOT, "src/components/first-look/name-boxes.json"), `${JSON.stringify(boxes, null, 2)}\n`);
  console.log("src/components/first-look/name-boxes.json:", JSON.stringify(boxes));
} finally {
  await browser.close();
}
