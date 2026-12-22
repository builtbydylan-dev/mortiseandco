import tall0 from "./stills/tall-0.webp";
import tall1 from "./stills/tall-1.webp";
import tall2 from "./stills/tall-2.webp";
import tall3 from "./stills/tall-3.webp";
import wide0 from "./stills/wide-0.webp";
import wide1 from "./stills/wide-1.webp";
import wide2 from "./stills/wide-2.webp";
import wide3 from "./stills/wide-3.webp";
import styles from "./rooms.module.css";

const wide = [wide0, wide1, wide2, wide3];
const tall = [tall0, tall1, tall2, tall3];

/**
 * A room as a picture: what's behind the words until the 3D is ready, and where there is no 3D. The door in it
 * lies exactly where the 3D will draw it (see .still in rooms.module.css). If the rooms change, take the
 * pictures again: node scripts/stills.mjs rooms
 */
export function RoomStill({ stop }: { stop: number }) {
  return (
    <picture className={styles.still}>
      <source media="(width >= 56rem) and (min-aspect-ratio: 1/1)" srcSet={wide[stop].src} />
      <img
        src={tall[stop].src}
        width={tall[stop].width}
        height={tall[stop].height}
        alt=""
        decoding="async"
        loading={stop ? "lazy" : "eager"}
        fetchPriority={stop ? "auto" : "high"}
      />
    </picture>
  );
}
