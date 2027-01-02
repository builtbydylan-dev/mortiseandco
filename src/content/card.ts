import { site } from "./site";

/** Dylan's own business card, at mortiseandco.com/card. */
export const card = {
  name: site.owner,
  role: `Founder, ${site.name}`,
  line: "Websites for small businesses, churches & startups",

  /** On the back: next to the code and under it, and what this thing is, as on any machine. */
  scan: "Scan for this card",
  address: "mortiseandco.com/card",
  /** `name` is the business on the screen, if somebody typed one. */
  specs: (name: string) =>
    [
      ["Model", `${site.owner}, one of one`],
      ["Input", name || "Your business name"],
      ["Output", "A website"],
      ["Made in", site.location],
    ] as const,

  /** What's on the screen when it comes on: a few lines of up to 27 letters, and then this next to your photo. */
  startup: [["MORTISE & CO.  CARD 1.0"], ["paper", "not needed"], ["handshake", "firm"]] as [string, string?][],
  hello: ["Hi,", "I’m", "Dylan."],
  /** And what the wall behind it says by then, in windows that have room for that. */
  wall: "Hello",

  /** What goes into somebody's contacts along with the name. */
  note: "Builds websites for small businesses, churches and startups in Northeast Ohio and beyond. Type a name on the card to see a website for it.",
};
