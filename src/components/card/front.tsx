import type { StaticImageData } from "next/image";
import openTall from "./signs/open-tall.webp";
import openWide from "./signs/open-wide.webp";
import shutTall from "./signs/shut-tall.webp";
import shutWide from "./signs/shut-wide.webp";

/**
 * The sign as a picture, for the moment before it moves: our shop is still closed then. Without scripts there's
 * nobody to open it, so there it's open already. `node scripts/looks.mjs` takes these pictures.
 */
export const Front = () => (
  <>
    <Sign tall={shutTall} wide={shutWide} />
    <noscript>
      <Sign tall={openTall} wide={openWide} />
    </noscript>
  </>
);

const Sign = ({ tall, wide }: { tall: StaticImageData; wide: StaticImageData }) => (
  <picture>
    <source media="(min-width: 600px)" srcSet={wide.src} />
    <img src={tall.src} alt="" fetchPriority="high" decoding="async" />
  </picture>
);
