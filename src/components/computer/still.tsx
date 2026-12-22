import type { ComponentProps } from "react";
import type { StaticImageData } from "next/image";
import offSmall from "./stills/off-small.webp";
import offTall from "./stills/off-tall.webp";
import off from "./stills/off.webp";
import onTall from "./stills/on-tall.webp";
import on from "./stills/on.webp";

const sizes = (...files: StaticImageData[]) => files.map((file) => `${file.src} ${file.width}w`).join(", ");

/**
 * The computer as a picture, for the moment before the 3D is ready (with its screen off) and for
 * browsers without 3D (with a site on it). It sits exactly where the 3D is drawn: see .hero-still in
 * globals.css. If the computer's looks change, these pictures need to be made again.
 *
 * They are used as they are: Next.js would leave specks along the cut-out edges when it resizes them.
 */
export function ComputerStill() {
  return (
    <>
      <Still wide={[off, offSmall]} tall={offTall} className="hero-still-off" fetchPriority="high" />
      <Still wide={[on]} tall={onTall} className="hero-still-on" loading="lazy" />
    </>
  );
}

/** One picture, in two versions: for wide windows (in one or more sizes) and for tall ones. */
function Still({
  wide,
  tall,
  className,
  ...img
}: { wide: StaticImageData[]; tall: StaticImageData } & ComponentProps<"img">) {
  return (
    <picture className={`hero-still ${className}`}>
      <source media="(max-aspect-ratio: 839/1000)" srcSet={tall.src} />
      <img src={wide[0].src} srcSet={sizes(...wide)} sizes="75vh" alt="" decoding="async" {...img} />
    </picture>
  );
}
