import type { CSSProperties } from "react";
import type { KindId } from "./kinds";
import styles from "./round.module.css";
import { sampleKinds } from "./samples";

/** A kind of place's round thing, small, from the picture with all of them (scripts/looks.mjs draws that). */
export const Round = ({ kind }: { kind: KindId }) => (
  <span
    className={styles.round}
    style={{ "--at": sampleKinds.indexOf(kind), "--of": sampleKinds.length } as CSSProperties}
    aria-hidden="true"
  />
);
