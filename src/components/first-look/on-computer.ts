import type { Reel } from "../computer/reel";
import { firstLookPath, type FirstLook } from "./address";
import { guessKind } from "./kinds";
import { lookIds, looks } from "./looks";
import { drawLooks } from "./pictures";

/*
 * A visitor's own website, for the computer on the homepage. Loaded when somebody uses the name box there, so
 * nobody else has to wait for it.
 */

/** The website for a name: its three looks for the computer, and the address of the page with each in full size. */
export function websiteFor(name: string) {
  const view: FirstLook = { name, kind: guessKind(name), picked: false, look: lookIds[0] };
  const reel: Reel = {
    startup: [
      ["MORTISE & CO.  WORKSHOP OS 1.0"],
      ["whose website is it?"],
      [`> ${name.length > 44 ? `${name.slice(0, 43)}…` : name}`],
      ["picking the colors", "ok"],
      ["setting the type", "ok"],
      ["hanging the sign", "ok"],
    ],
    sites: lookIds.map((id, i) => ({
      id,
      number: `${i + 1} of ${lookIds.length}`,
      name: looks[id].label,
      accent: "#e2be74",
    })),
    pictures: (phone) => drawLooks(name, view.kind, phone),
  };
  return { reel, path: (index = 0) => firstLookPath({ ...view, look: lookIds[index] }) };
}
