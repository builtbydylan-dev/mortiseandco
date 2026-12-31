import Link from "next/link";
import styles from "./starting.module.css";

const lines = ["picking the colors", "setting the type", "hanging the sign"];

/** What's up until the page runs, when somebody opens a link to a first look: the homepage computer, starting up. */
export function Starting() {
  return (
    <div className={styles.screen}>
      <p className={styles.first}>MORTISE &amp; CO.&nbsp; WORKSHOP OS 1.0</p>
      <p>putting up the website</p>
      {lines.map((line) => (
        <p key={line} className={styles.done}>
          {line} <span aria-hidden="true">{".".repeat(22 - line.length)}</span> <b>ok</b>
        </p>
      ))}
      <noscript>
        <p className={styles.note}>
          The rest needs JavaScript, which is off in this browser. <Link href="/contact">Tell us the name</Link> and
          we’ll send you a picture of it instead.
        </p>
      </noscript>
    </div>
  );
}
