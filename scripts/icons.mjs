/*
 * Draws the site's icon in the formats that can't use src/app/icon.svg. Google shows an icon beside a site's name in
 * its results, but not an SVG one, and phones want a square picture for the home screen. Run it after changing the SVG:
 *
 *   node scripts/icons.mjs
 *
 *   src/app/favicon.ico              16, 32, 48 and 96 pixels
 *   src/app/icon1.png                192 pixels
 *   src/app/apple-icon.png           180 pixels, without round corners (phones cut their own)
 *   public/mortise-and-co-logo.png   512 pixels, the logo in the homepage's structured data
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FAVICON_SIZES = [16, 32, 48, 96];

const rounded = await readFile(join(ROOT, "src/app/icon.svg"), "utf8");
const square = rounded.replace(/(<rect width="64" height="64") rx="\d+"/, "$1");
if (square === rounded) throw new Error("icon.svg no longer starts with a 64×64 rounded square: update this script");

/** The SVG at `size` pixels, drawn four times larger and scaled down for smooth edges. */
const draw = (svg, size) =>
  sharp(Buffer.from(svg), { density: (72 * size * 4) / 64 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

/** An .ico file: a short table of contents, then one PNG for each size. */
function ico(sizes, pngs) {
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2); // it's an icon
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((size, i) => {
    const entry = 6 + 16 * i;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4); // color planes
    head.writeUInt16LE(32, entry + 6); // bits per pixel
    head.writeUInt32LE(pngs[i].length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += pngs[i].length;
  });
  return Buffer.concat([head, ...pngs]);
}

const save = async (path, data) => {
  await writeFile(join(ROOT, path), data);
  console.log(`${path}  ${(data.length / 1024).toFixed(1)} KB`);
};

await save(
  "src/app/favicon.ico",
  ico(FAVICON_SIZES, await Promise.all(FAVICON_SIZES.map((size) => draw(rounded, size)))),
);
await save("src/app/icon1.png", await draw(rounded, 192));
await save(
  "src/app/apple-icon.png",
  await sharp(await draw(square, 180))
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer(),
);
await save("public/mortise-and-co-logo.png", await draw(rounded, 512));
