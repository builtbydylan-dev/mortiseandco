import type { ReactNode } from "react";
import styles from "./rooms.module.css";
import { RoomStill } from "./still";

/** One stop on the walk: a wall, and the words written on it. */
export function Room({
  stop,
  id,
  titleId,
  children,
}: {
  /** 0 is outside, then the rooms. */
  stop: number;
  id: string;
  /** The id of its heading. */
  titleId: string;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={titleId} data-stop={stop} id={id} className={styles.room}>
      <RoomStill stop={stop} />
      {children}
    </div>
  );
}
