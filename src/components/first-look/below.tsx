import type { ReactNode } from "react";
import styles from "./below.module.css";
import { buildings } from "./buildings";
import { designs } from "./designs";
import { longest, type FaceId } from "./faces";
import type { KindId, Words } from "./kinds";
import { rounds } from "./rounds";

/*
 * What's under the first screen of a design of its own: a banner that runs along, the facts, a list, and the place
 * itself at the end of its street. The round thing and the building are the ones from the shared looks, in this
 * design's colors.
 */

export function Banner({ kind, words }: { kind: KindId; words: Words }) {
  const Round = rounds[kind];
  const run = (copy: number) => (
    <div key={copy}>
      {[...words.sign, ...words.sign].map((line, i) => (
        <span key={i}>
          {say(line)}
          <Thing kind={kind} />
        </span>
      ))}
    </div>
  );
  return (
    <div className={styles.banner} aria-hidden="true">
      <svg className={styles.store}>
        <symbol id={`round-${kind}`} viewBox="-450 -450 900 900">
          <Round />
        </symbol>
      </svg>
      <div className={styles.track}>
        {run(1)}
        {run(2)}
      </div>
    </div>
  );
}

/** The round thing, once more. */
const Thing = ({ kind, className }: { kind: KindId; className?: string }) => (
  <svg className={className} viewBox="0 0 900 900" aria-hidden="true">
    <use href={`#round-${kind}`} />
  </svg>
);

/** The lines are from the roadside sign, which only has capitals. */
const say = (line: string) =>
  line
    .toLowerCase()
    .replace(/^[a-z]|\? [a-z]/g, (start) => start.toUpperCase())
    .replace(/(sun|mon|tues|wednes|thurs|fri|satur)day/g, (day) => day[0].toUpperCase() + day.slice(1));

export function Facts({ words }: { words: Words }) {
  return (
    <dl className={styles.facts}>
      {words.facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** One list, put up in one of four ways. */
export function Board({ kind, words, face }: { kind: KindId; words: Words; face: FaceId }) {
  const { board } = designs[kind];
  return (
    <section className={`${styles.board} ${styles[board]}`}>
      <Thing kind={kind} className={styles.thing} />
      <div className={styles.sheet}>
        <h2 style={longest(words.list.title, face)}>{words.list.title}</h2>
        <ul>
          {words.list.rows.map(([title, detail]) => (
            <li key={title}>
              <strong style={longest(title, face)}>{title}</strong>
              <span data-price={/\$|^Free$/.test(detail) || undefined}>{detail}</span>
              {board === "tiles" && <Thing kind={kind} />}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type StreetProps = { name: string; kind: KindId; face: FaceId; children: ReactNode };

export function Street({ name, kind, face, children }: StreetProps) {
  const Building = buildings[kind];
  return (
    <section className={styles.street}>
      <div>
        <h2 dir="auto" style={longest(name, face)}>
          {name}
        </h2>
        <p>
          Your street, your town
          <br />
          Your phone number
        </p>
        {children}
      </div>
      <svg viewBox="-66 0 726 460" aria-hidden="true">
        <circle className={styles.sun} cx="372" cy="246" r="236" />
        <path d="M-4000 420h9000v900h-9000z" fill="var(--ground)" />
        <g transform="translate(118 100) scale(1.455)">
          <Building />
        </g>
        <g fill="var(--ink)">
          <path d="M34 150h11v274H34z" />
          <path d="M-44 168h146l18 22-18 22H-44zM122 224H-22l-18 22 18 22h144z" />
          <circle cx="39.500" cy="146" r="10" />
        </g>
        <g className={styles.plates} fill="var(--street)" textAnchor="middle">
          <text x="32" y="199">
            Your street
          </text>
          <text x="46" y="255">
            Your town
          </text>
        </g>
      </svg>
    </section>
  );
}
