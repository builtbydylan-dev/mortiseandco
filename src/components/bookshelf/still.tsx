import small from "./stills/shelf-small.webp";
import large from "./stills/shelf.webp";
import styles from "./bookshelf.module.css";

/**
 * The shelf as a picture, for the moment before the 3D is ready and for browsers without 3D. It lies exactly
 * where the 3D is drawn: see .picture in bookshelf.module.css. If the shelf or the first book changes, take
 * the picture again: node scripts/stills.mjs shelf
 *
 * It's used as it is: Next.js would leave specks along the cut-out edges when it resizes it.
 */
export function ShelfStill() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- see above
    <img
      src={large.src}
      srcSet={`${small.src} ${small.width}w, ${large.src} ${large.width}w`}
      sizes="(min-width: 64rem) 40vw, 75vw"
      width={large.width}
      height={large.height}
      alt=""
      decoding="async"
      fetchPriority="high"
      className={styles.picture}
    />
  );
}
