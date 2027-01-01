import { Fragment, useEffect, useMemo, useState, type CSSProperties } from "react";
import { loadFonts } from "@/lib/canvas";
import * as below from "./below";
import { fit } from "./fit";
import { kinds, type KindId, type Words } from "./kinds";
import styles from "./look.module.css";
import { designs } from "./designs";
import { colorsFor } from "./dressed";
import { fontOf, inFace, longest, widthIn, type FaceId } from "./faces";
import { looks, type LookId, type SharedLookId } from "./looks";
import { rounds, turning } from "./rounds";
import { Dusk, Valley } from "./scenes";
import { useScene } from "./signature";
import { lettersOf, type Tune } from "./tune";

type Props = {
  name: string;
  kind: KindId;
  look: LookId;
  tune: Tune;
  /** Nobody has seen it yet, so it makes an entrance. */
  entering?: boolean;
  /** Someone pressed one of the website's stand-in buttons. */
  onPress?: (label: string) => void;
};

/** A website with someone's name on it. */
export function Look({ name, kind, look, tune, entering, onPress }: Props) {
  const words: Words = kinds[kind];
  const Site = sites[look];
  const colors = useMemo(() => colorsFor(kind, look, tune), [kind, look, tune]);
  return (
    <div
      className={`${styles.look} ${styles[look]}`}
      style={colors as CSSProperties}
      data-entering={entering ? "" : undefined}
      data-energy={tune.energy}
      data-dark={tune.dark ? "" : undefined}
    >
      <Site
        key={look === "own" ? look : kind} // each picture makes its own entrance
        name={name}
        kind={kind}
        words={words}
        tune={tune}
        press={(label) => onPress?.(label)}
      />
    </div>
  );
}

type SiteProps = { name: string; kind: KindId; words: Words; tune: Tune; press: (label: string) => void };

/** The design drawn for just this kind of place. The name is in the picture. */
function Own({ name, kind, words, tune, press }: SiteProps) {
  const { top, picture, toy, play } = useScene(kind, name, tune);
  const { face: drawn, words: place } = designs[kind];
  const face = lettersOf(tune, drawn) ?? drawn;
  return (
    <div style={inFace(face)}>
      <section ref={top} className={styles.top} data-place={place} data-hands="">
        {picture}
        <Menu words={words} press={press} />
        <h1 className="sr-only">{name}</h1>
        <div className={styles.lead} data-part="words">
          <p>
            <span>{words.line}</span>
          </p>
          <div className={styles.does}>
            <Buttons words={words} press={press} />
            <button type="button" className={styles.toy} onClick={play}>
              {toy}
            </button>
          </div>
        </div>
      </section>
      <below.Banner kind={kind} words={words} />
      <below.Facts words={words} />
      <below.Board kind={kind} words={words} face={face} />
      <below.Street name={name} kind={kind} face={face}>
        <Buttons words={words} press={press} />
      </below.Street>
    </div>
  );
}

/** The face somebody picked for one of the shared looks, once it's here. */
function useLetters(tune: Tune) {
  const wanted = lettersOf(tune);
  const [here, setHere] = useState<FaceId>();
  useEffect(() => {
    if (!wanted) return;
    let over = false;
    void loadFonts([fontOf(wanted, 100)]).then(() => !over && setHere(wanted));
    return () => void (over = true);
  }, [wanted]);
  return wanted && here;
}

function Sunrise({ name, kind, words, tune, press }: SiteProps) {
  const face = useLetters(tune);
  return (
    <div style={face && inFace(face)}>
      <section className={styles.top}>
        <Valley kind={kind} className={styles.valley} />
        <Menu words={words} press={press} />
        <div className={styles.lead}>
          <Name name={name} look="sunrise" face={face} />
          <p>{words.line}</p>
          <Buttons words={words} press={press} />
        </div>
      </section>
      <Facts words={words} />
      <List words={words} face={face} />
      <Close name={name} words={words} face={face} press={press} />
    </div>
  );
}

function Bright({ name, kind, words, tune, press }: SiteProps) {
  const Round = rounds[kind];
  const face = useLetters(tune);
  return (
    <div style={face && inFace(face)}>
      <section className={styles.top}>
        <svg
          className={`${styles.round} ${turning.includes(kind) ? styles.turning : ""}`}
          viewBox="-450 -450 900 900"
          aria-hidden="true"
        >
          <g className={styles.rock}>
            <Round />
          </g>
        </svg>
        <Menu words={words} press={press} />
        <div className={styles.lead}>
          <Name name={name} look="bright" face={face} />
          <p>{words.line}</p>
          <Buttons words={words} press={press} />
        </div>
      </section>
      <Facts words={words} />
      <List words={words} face={face} />
      <Close name={name} words={words} face={face} press={press} />
    </div>
  );
}

function Roadside({ name, kind, words, tune, press }: SiteProps) {
  const face = useLetters(tune);
  return (
    <div style={face && inFace(face)}>
      <section className={styles.top}>
        <div className={styles.evening}>
          <Dusk kind={kind} className={styles.dusk} place={styles.place} />
          <Menu words={words} press={press} />
          <div className={styles.sign}>
            <div className={styles.cabinet}>
              <Name name={name} look="roadside" face={face} />
            </div>
            <div className={styles.letters}>
              {words.sign.map((line) => (
                <p key={line}>
                  <span>{line}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.lead}>
          <p>{words.line}</p>
          <Buttons words={words} press={press} />
        </div>
      </section>
      <Facts words={words} />
      <List words={words} face={face} capitals />
      <Close name={name} words={words} face={face} capitals press={press} />
    </div>
  );
}

const sites = { own: Own, sunrise: Sunrise, bright: Bright, roadside: Roadside };

/** The name, as large as its box allows. A wide and a narrow window can break it into different lines. */
function Name({ name, look, face }: { name: string; look: SharedLookId; face?: FaceId }) {
  const { face: own, room, shape } = looks[look];
  const text = "capitals" in looks[look] ? name.toUpperCase() : name;
  const widths = face ? widthIn(face) : own;
  const wide = fit(text, room, shape.wide, widths);
  const narrow = fit(text, room, shape.narrow, widths);
  const [wideEnds, narrowEnds] = [wide, narrow].map(({ lines }) => {
    let words = 0;
    return lines.map((line) => (words += line.split(" ").length));
  });
  const words = text.split(" ");
  return (
    <h1 className={styles.name} data-name="">
      <span dir="auto" style={{ "--wide": wide.size, "--narrow": narrow.size } as CSSProperties}>
        {words.map((word, i) => (
          <Fragment key={i}>
            {word}
            {i < words.length - 1 && " "}
            {i < words.length - 1 && wideEnds.includes(i + 1) && <br className={styles.wide} />}
            {i < words.length - 1 && narrowEnds.includes(i + 1) && <br className={styles.narrow} />}
          </Fragment>
        ))}
      </span>
    </h1>
  );
}

function Menu({ words, press }: { words: Words; press: SiteProps["press"] }) {
  return (
    <div className={styles.menu} data-part="menu">
      <button type="button" className={styles.burger} onClick={() => press("Menu")}>
        <svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true">
          <path d="M1 2h22M1 8h22M1 14h14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        Menu
      </button>
      <ul>
        {words.nav.map((label) => (
          <li key={label}>
            <button type="button" onClick={() => press(label)}>
              {label}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.first} onClick={() => press(words.buttons[0])}>
        {words.buttons[0]}
      </button>
    </div>
  );
}

function Buttons({ words, press }: { words: Words; press: SiteProps["press"] }) {
  return (
    <div className={styles.buttons}>
      {words.buttons.map((label) => (
        <button key={label} type="button" onClick={() => press(label)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function Facts({ words }: { words: Words }) {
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

/** `capitals` is for a look that has its headings in capitals. Those take more room. */
function List({ words, face, capitals }: { words: Words; face?: FaceId; capitals?: boolean }) {
  return (
    <section className={styles.list}>
      <h2 style={face && longest(words.list.title, face, capitals)}>{words.list.title}</h2>
      <ul>
        {words.list.rows.map(([title, detail]) => (
          <li key={title}>
            <strong>{title}</strong>
            <span>{detail}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

type CloseProps = { name: string; words: Words; face?: FaceId; capitals?: boolean; press: SiteProps["press"] };

function Close({ name, words, face, capitals, press }: CloseProps) {
  return (
    <section className={styles.close} data-look-end="">
      <h2 dir="auto" style={face && longest(name, face, capitals)}>
        {name}
      </h2>
      <p>
        Your street, your town
        <br />
        Your phone number
      </p>
      <Buttons words={words} press={press} />
    </section>
  );
}
