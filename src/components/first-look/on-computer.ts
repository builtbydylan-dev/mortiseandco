import { breathe, loadFonts } from "@/lib/canvas";
import { SCREEN, type Moving, type Reel } from "../computer/reel";
import { firstLookPath, type FirstLook } from "./address";
import { designs } from "./designs";
import { guessKind } from "./guess";
import { kinds, type KindId } from "./kinds";
import { labelOf, lookIds } from "./looks";
import { drawOverlay, overlayFonts } from "./overlay";
import { drawLooks } from "./pictures";
import { cast, createHand, roomFor } from "./scenes/actor";
import { sheet } from "./scenes/kit";

/*
 * A visitor's own website, for the computer on the homepage. Loaded when somebody uses the name box there, so
 * nobody else has to wait for it.
 */

/** The website for a name: all of its looks for the computer, and the address of the page with each in full size. */
export function websiteFor(name: string) {
  const kind = guessKind(name);
  const view: FirstLook = { name, kind, picked: false, look: lookIds[0] };
  const reel: Reel = {
    startup: [
      ["MORTISE & CO.  WORKSHOP OS 1.0"],
      ["whose website is it?"],
      [`> ${name.length > 44 ? `${name.slice(0, 43)}…` : name}`],
      ["picking a design", designs[kind].label.toLowerCase()],
      ["setting the type", "ok"],
      ["hanging the sign", "ok"],
    ],
    sites: lookIds.map((id, i) => ({
      id,
      number: `${i + 1} of ${lookIds.length}`,
      name: labelOf(id, kind),
      accent: "#e2be74",
      moves: id === "own",
    })),
    pictures: async (phone) => {
      const [own, shared] = await Promise.all([bringToLife(name, kind, phone), drawLooks(name, kind, phone)]);
      return [own, ...shared];
    },
  };
  return { reel, path: (index = 0) => firstLookPath({ ...view, look: lookIds[index] }) };
}

/** The design drawn for just this kind of place, moving, with the page's words over it. */
async function bringToLife(name: string, kind: KindId, phone: boolean): Promise<Moving> {
  const design = designs[kind];
  const [scene] = await Promise.all([cast(design, name), loadFonts(overlayFonts)]);
  await breathe();

  const { width, height } = SCREEN;
  const scale = phone ? 0.625 : 1;
  const over = drawOverlay(design, kinds[kind], design.toy, width, height, scale);
  const room = roomFor(width, height, over.menu, over.box, scale, scale);
  const hand = createHand(room);
  const [picture, pen] = sheet(width, height, scale);
  await breathe();
  scene.fit(room);

  return {
    picture,
    beat(dt, at) {
      if (at) hand.follow(at.x, at.y);
      else hand.leave();
      scene.step(hand.move(dt, room));
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      scene.draw(pen);
      pen.drawImage(over.canvas, 0, 0, width, height);
    },
  };
}
