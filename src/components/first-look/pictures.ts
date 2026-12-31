import { loadFonts, loadPicture, makeCanvas } from "@/lib/canvas";
import { smaller } from "@/lib/smaller";
import { fit } from "./fit";
import { nameFonts } from "./fonts";
import type { KindId } from "./kinds";
import { looks, sharedLookIds, type SharedLookId } from "./looks";
import boxes from "./name-boxes.json";

/*
 * The looks every kind of place shares, as pictures for the computer on the homepage. scripts/looks.mjs takes
 * them, without a name, and the name is drawn on here, where the page itself would set it.
 */

/** How wide the pictures are, in the pixels that name-boxes.json counts in. */
const WIDTH = 1280;

/** How far each font reaches above and below its baseline, in ems, and how heavy the names are. */
const faces = {
  young: { weight: 400, up: 1.046, down: 0.366 },
  caprasimo: { weight: 400, up: 0.918, down: 0.229 },
  shoulders: { weight: 800, up: 0.984, down: 0.213 },
};

/** Each of them with a name on it (smaller for a phone). Rejects if a picture can't be loaded. */
export async function drawLooks(name: string, kind: KindId, phone: boolean) {
  const pictures = sharedLookIds.map((look) => {
    const src = `/looks/${look}-${kind}.webp`;
    return loadPicture(phone ? smaller(src, 800) : src);
  });
  const fonts = loadFonts(sharedLookIds.map((look) => fontOf(look, 100)));
  const [loaded] = await Promise.all([Promise.all(pictures), fonts]);
  return sharedLookIds.map((look, i) => sign(loaded[i], name, kind, look));
}

function fontOf(look: SharedLookId, size: number) {
  const { face } = looks[look];
  return `${faces[face].weight} ${size}px ${nameFonts[face]}`;
}

/** Sets the name on a look's picture. */
function sign(picture: HTMLImageElement, name: string, kind: KindId, look: SharedLookId) {
  const { room, shape, colors, face } = looks[look];
  const { up, down } = faces[face];
  const [canvas, pen] = makeCanvas(picture.width, picture.height);
  pen.drawImage(picture, 0, 0);

  const [left, top, width, height] = boxes[look][kind].map((n) => (n * picture.width) / WIDTH);
  const { lines, size: share } = fit(look === "roadside" ? name.toUpperCase() : name, room, shape.wide, face);
  const size = share * height;
  const line = room.leading * size;
  const spare = height - lines.length * line;
  // On the roadside sign it's in the middle. In the others it stands at the lower left.
  const middle = look === "roadside";
  pen.font = fontOf(look, size);
  pen.fillStyle = colors[kind]["--name"];
  pen.textAlign = middle ? "center" : "left";
  lines.forEach((text, i) => {
    const y = top + (middle ? spare / 2 : spare) + i * line + line / 2 + ((up - down) / 2) * size;
    pen.fillText(text, middle ? left + width / 2 : left, y);
  });
  return canvas;
}
