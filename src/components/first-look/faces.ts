import localFont from "next/font/local";
import { caprasimo } from "./fonts";

/*
 * The letters the designs are set in. All of them are free to use, under the SIL Open Font License or the Apache
 * License, and a browser only fetches the ones it's showing.
 */

const gloock = localFont({ src: "../../app/fonts/gloock.woff2", variable: "--gloock", weight: "400", preload: false });
const rozha = localFont({ src: "../../app/fonts/rozha-one.woff2", variable: "--rozha", weight: "400", preload: false });
const abril = localFont({
  src: "../../app/fonts/abril-fatface.woff2",
  variable: "--abril",
  weight: "400",
  preload: false,
});
const bowlby = localFont({
  src: "../../app/fonts/bowlby-one.woff2",
  variable: "--bowlby",
  weight: "400",
  preload: false,
});
const shrikhand = localFont({
  src: "../../app/fonts/shrikhand.woff2",
  variable: "--shrikhand",
  weight: "400",
  preload: false,
});
const bagel = localFont({
  src: "../../app/fonts/bagel-fat-one.woff2",
  variable: "--bagel",
  weight: "400",
  preload: false,
});
const lilita = localFont({
  src: "../../app/fonts/lilita-one.woff2",
  variable: "--lilita",
  weight: "400",
  preload: false,
});
const alfa = localFont({
  src: "../../app/fonts/alfa-slab-one.woff2",
  variable: "--alfa",
  weight: "400",
  preload: false,
});
const ultra = localFont({ src: "../../app/fonts/ultra.woff2", variable: "--ultra", weight: "400", preload: false });
const modak = localFont({ src: "../../app/fonts/modak.woff2", variable: "--modak", weight: "400", preload: false });
const racing = localFont({
  src: "../../app/fonts/racing-sans-one.woff2",
  variable: "--racing",
  weight: "400",
  preload: false,
});
const dela = localFont({
  src: "../../app/fonts/dela-gothic-one.woff2",
  variable: "--dela",
  weight: "400",
  preload: false,
});
const staatliches = localFont({
  src: "../../app/fonts/staatliches.woff2",
  variable: "--staatliches",
  weight: "400",
  preload: false,
});
const archivo = localFont({
  src: "../../app/fonts/archivo-black.woff2",
  variable: "--archivo",
  weight: "400",
  preload: false,
});
const paytone = localFont({
  src: "../../app/fonts/paytone-one.woff2",
  variable: "--paytone",
  weight: "400",
  preload: false,
});
const dmSerif = localFont({
  src: "../../app/fonts/dm-serif-display.woff2",
  variable: "--dm-serif",
  weight: "400",
  preload: false,
});
const anton = localFont({ src: "../../app/fonts/anton.woff2", variable: "--anton", weight: "400", preload: false });
const limelight = localFont({
  src: "../../app/fonts/limelight.woff2",
  variable: "--limelight",
  weight: "400",
  preload: false,
});
const grandstander = localFont({
  src: "../../app/fonts/grandstander.woff2",
  variable: "--grandstander",
  weight: "900",
  preload: false,
});
const instrument = localFont({
  src: "../../app/fonts/instrument-serif.woff2",
  variable: "--instrument",
  weight: "400",
  preload: false,
});
const cinzel = localFont({ src: "../../app/fonts/cinzel.woff2", variable: "--cinzel", weight: "800", preload: false });
const bevan = localFont({ src: "../../app/fonts/bevan.woff2", variable: "--bevan", weight: "400", preload: false });
const kalam = localFont({ src: "../../app/fonts/kalam.woff2", variable: "--kalam", weight: "700", preload: false });
const lily = localFont({
  src: "../../app/fonts/lily-script-one.woff2",
  variable: "--lily",
  weight: "400",
  preload: false,
});
const luckiest = localFont({
  src: "../../app/fonts/luckiest-guy.woff2",
  variable: "--luckiest",
  weight: "400",
  preload: false,
});
const caveatBrush = localFont({
  src: "../../app/fonts/caveat-brush.woff2",
  variable: "--caveat-brush",
  weight: "400",
  preload: false,
});
const nunito = localFont({ src: "../../app/fonts/nunito.woff2", variable: "--nunito", weight: "900", preload: false });
const syne = localFont({ src: "../../app/fonts/syne.woff2", variable: "--syne", weight: "800", preload: false });
const bricolage = localFont({
  src: "../../app/fonts/bricolage-grotesque.woff2",
  variable: "--bricolage",
  weight: "800",
  preload: false,
});
const chango = localFont({ src: "../../app/fonts/chango.woff2", variable: "--chango", weight: "400", preload: false });
const bungee = localFont({ src: "../../app/fonts/bungee.woff2", variable: "--bungee", weight: "400", preload: false });

const all = {
  gloock: { font: gloock, weight: 400 },
  rozha: { font: rozha, weight: 400 },
  abril: { font: abril, weight: 400 },
  bowlby: { font: bowlby, weight: 400 },
  shrikhand: { font: shrikhand, weight: 400 },
  bagel: { font: bagel, weight: 400 },
  lilita: { font: lilita, weight: 400 },
  alfa: { font: alfa, weight: 400 },
  ultra: { font: ultra, weight: 400 },
  modak: { font: modak, weight: 400 },
  racing: { font: racing, weight: 400 },
  dela: { font: dela, weight: 400 },
  staatliches: { font: staatliches, weight: 400 },
  archivo: { font: archivo, weight: 400 },
  paytone: { font: paytone, weight: 400 },
  dmSerif: { font: dmSerif, weight: 400 },
  anton: { font: anton, weight: 400 },
  limelight: { font: limelight, weight: 400 },
  grandstander: { font: grandstander, weight: 900 },
  instrument: { font: instrument, weight: 400 },
  cinzel: { font: cinzel, weight: 800 },
  bevan: { font: bevan, weight: 400 },
  kalam: { font: kalam, weight: 700 },
  lily: { font: lily, weight: 400 },
  luckiest: { font: luckiest, weight: 400 },
  caveatBrush: { font: caveatBrush, weight: 400 },
  nunito: { font: nunito, weight: 900 },
  syne: { font: syne, weight: 800 },
  bricolage: { font: bricolage, weight: 800 },
  chango: { font: chango, weight: 400 },
  bungee: { font: bungee, weight: 400 },
  caprasimo: { font: caprasimo, weight: 400 },
};

export type FaceId = keyof typeof all;

/** What `pen.font` should be for one of them. */
export const fontOf = (face: FaceId, size: number) =>
  `${all[face].weight} ${size}px ${all[face].font.style.fontFamily}`;

/** Puts all of their names in reach of the page's styles, as --gloock and so on. */
export const faceVariables = Object.values(all)
  .map(({ font }) => font.variable)
  .join(" ");
