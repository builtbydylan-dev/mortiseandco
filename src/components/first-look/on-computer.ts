import { breathe, loadFonts } from "@/lib/canvas";
import { SCREEN, type Moving, type Reel } from "../computer/reel";
import { firstLookPath, type FirstLook } from "./address";
import { designs } from "./designs";
import { guessKind } from "./guess";
import { kinds, type KindId } from "./kinds";
import { labelOf, lookIds, type LookId } from "./looks";
import { drawOverlay, overlayFonts } from "./overlay";
import { drawLooks } from "./pictures";
import { samples } from "./samples";
import { cast, createHand, roomFor } from "./scenes/actor";
import { sheet } from "./scenes/kit";
import { asDrawn } from "./tune";

/*
 * A visitor's own website, for the computer on the homepage and for the screen of Dylan's card. Loaded when somebody
 * uses the name box on the homepage, so nobody else there has to wait for it.
 */

/**
 * The website for a name: all of its looks for the computer, and the address of the page with each in full size.
 * Without a clue in the name, it gets the design for `likely`.
 */
export function websiteFor(name: string, likely?: KindId) {
  const guess = guessKind(name);
  return make(name, guess === "other" ? (likely ?? guess) : guess, lookIds);
}

/** One of our made-up places, with only the design drawn for places like that. */
export const sampleFor = (kind: KindId) => make(samples[kind].name, kind, lookIds.slice(0, 1), samples[kind].short);

function make(name: string, kind: KindId, looks: LookId[], sample?: string) {
  const view: FirstLook = { name, kind, picked: false, look: looks[0], ours: !!sample, tune: asDrawn };
  const reel: Reel = {
    brisk: !!sample,
    startup: [
      ["MORTISE & CO.  WORKSHOP OS 1.0"],
      ["whose website is it?"],
      [`> ${name.length > 44 ? `${name.slice(0, 43)}…` : name}`],
      ["picking a design", designs[kind].label.toLowerCase()],
      ["setting the type", "ok"],
      ["hanging the sign", "ok"],
    ],
    sites: looks.map((id, i) => ({
      id,
      number: sample ?? `${i + 1} of ${looks.length}`,
      name: labelOf(id, kind),
      accent: "#e2be74",
      moves: id === "own",
    })),
    pictures: async (phone) => {
      if (sample) return [await bringToLife(name, kind, phone)];
      const [own, shared] = await Promise.all([bringToLife(name, kind, phone), drawLooks(name, kind, phone)]);
      return [own, ...shared];
    },
  };
  return { name, ours: view.ours, reel, path: (index = 0) => firstLookPath({ ...view, look: looks[index] }) };
}

/** The design drawn for just this kind of place, moving, with the page's words over it. */
export async function bringToLife(name: string, kind: KindId, phone: boolean, size = SCREEN) {
  const design = designs[kind];
  const [scene] = await Promise.all([cast(design, name), loadFonts(overlayFonts)]);
  await breathe();

  const { width, height } = size;
  const scale = phone ? 0.625 : 1;
  const over = drawOverlay(design, kinds[kind], design.toy, width, height, scale);
  const room = roomFor(width, height, over.menu, over.box, scale, scale);
  const hand = createHand(room);
  const [picture, pen] = sheet(width, height, scale);
  await breathe();
  scene.fit(room);

  const step = (dt: number) => scene.step(hand.move(dt, room));
  const draw = () => {
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    scene.draw(pen);
    pen.drawImage(over.canvas, 0, 0, width, height);
  };
  return {
    picture,
    beat(dt, at) {
      if (at) hand.follow(at.x, at.y);
      else hand.leave();
      step(dt);
      draw();
    },
    /** Lets it come to rest, for a picture that keeps still (as settle() in perform.ts does in full size). */
    settle() {
      hand.rest(scene.rest?.());
      for (let i = 0, calm = 0; i < 300 || (calm < 90 && i < 1500); i++) {
        step(1 / 60);
        calm = scene.busy?.() ? 0 : calm + 1;
      }
      draw();
    },
  } satisfies Moving & { settle: () => void };
}
