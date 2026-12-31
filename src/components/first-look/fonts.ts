import localFont from "next/font/local";

/** The first looks' own letters, so they don't look like Mortise & Co.'s site. Fetched when one is on screen. */
const youngSerif = localFont({ src: "../../app/fonts/young-serif.woff2", variable: "--young", preload: false });
export const caprasimo = localFont({ src: "../../app/fonts/caprasimo.woff2", variable: "--caprasimo", preload: false });
const bigShoulders = localFont({
  src: "../../app/fonts/big-shoulders.woff2",
  variable: "--shoulders",
  weight: "100 900",
  preload: false,
});
const figtree = localFont({
  src: "../../app/fonts/figtree.woff2",
  variable: "--figtree",
  weight: "300 900",
  preload: false,
});

export const lookFonts = [youngSerif, caprasimo, bigShoulders, figtree].map((font) => font.variable).join(" ");

/** What a website's own menu, sentences and buttons are set in. */
export const bodyFont = figtree.style.fontFamily;

/** The fonts names are set in, for drawing them on the homepage computer. */
export const nameFonts = {
  young: youngSerif.style.fontFamily,
  caprasimo: caprasimo.style.fontFamily,
  shoulders: bigShoulders.style.fontFamily,
};
