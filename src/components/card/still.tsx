import Image from "next/image";
import back from "./stills/back.webp";
import off from "./stills/off.webp";
import on from "./stills/on.webp";
import styles from "./card.module.css";

/**
 * The card as pictures, for the moment before the 3D is ready (with its screen off) and for browsers without 3D (with
 * Dylan on it). They sit exactly where the 3D is drawn. `node scripts/stills.mjs card` takes them again.
 *
 * They are used as they are: Next.js would leave specks along the cut-out edges when it resizes them.
 */
export const stills = {
  front: (
    <>
      <Image src={off} alt="" unoptimized preload className={`${styles.still} ${styles.first}`} />
      <Image src={on} alt="" unoptimized className={`${styles.still} ${styles.plain}`} />
    </>
  ),
  back: <Image src={back} alt="" unoptimized className={`${styles.still} ${styles.plain}`} />,
};
