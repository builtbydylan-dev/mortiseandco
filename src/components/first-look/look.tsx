import { Fragment, type CSSProperties } from "react";
import { fit } from "./fit";
import { kinds, type KindId, type Words } from "./kinds";
import styles from "./look.module.css";
import { looks, type LookId } from "./looks";
import { rounds } from "./rounds";
import { Dusk, Valley } from "./scenes";

type Props = {
  name: string;
  kind: KindId;
  look: LookId;
  /** Someone pressed one of the website's stand-in buttons. */
  onPress?: (label: string) => void;
};

/** A website with someone's name on it. */
export function Look({ name, kind, look, onPress }: Props) {
  const words: Words = kinds[kind];
  const Site = sites[look];
  return (
    <div className={`${styles.look} ${styles[look]}`} style={looks[look].colors[kind] as CSSProperties}>
      <Site name={name} kind={kind} words={words} press={(label) => onPress?.(label)} />
    </div>
  );
}

type SiteProps = { name: string; kind: KindId; words: Words; press: (label: string) => void };

function Sunrise({ name, kind, words, press }: SiteProps) {
  return (
    <>
      <section className={styles.top}>
        <Valley kind={kind} className={styles.valley} />
        <Menu words={words} press={press} />
        <div className={styles.lead}>
          <Name name={name} look="sunrise" />
          <p>{words.line}</p>
          <Buttons words={words} press={press} />
        </div>
      </section>
      <Facts words={words} />
      <List words={words} />
      <Close name={name} words={words} press={press} />
    </>
  );
}

function Bright({ name, kind, words, press }: SiteProps) {
  const Round = rounds[kind];
  return (
    <>
      <section className={styles.top}>
        <svg className={styles.round} viewBox="-450 -450 900 900" aria-hidden="true">
          <Round />
        </svg>
        <Menu words={words} press={press} />
        <div className={styles.lead}>
          <Name name={name} look="bright" />
          <p>{words.line}</p>
          <Buttons words={words} press={press} />
        </div>
      </section>
      <Facts words={words} />
      <List words={words} />
      <Close name={name} words={words} press={press} />
    </>
  );
}

function Roadside({ name, kind, words, press }: SiteProps) {
  return (
    <>
      <section className={styles.top}>
        <div className={styles.evening}>
          <Dusk kind={kind} className={styles.dusk} place={styles.place} />
          <Menu words={words} press={press} />
          <div className={styles.sign}>
            <div className={styles.cabinet}>
              <Name name={name} look="roadside" />
            </div>
            <div className={styles.letters}>
              {words.sign.map((line) => (
                <p key={line}>{line}</p>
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
      <List words={words} />
      <Close name={name} words={words} press={press} />
    </>
  );
}

const sites = { sunrise: Sunrise, bright: Bright, roadside: Roadside };

/** The name, as large as its box allows. A wide and a narrow window can break it into different lines. */
function Name({ name, look }: { name: string; look: LookId }) {
  const { room, shape } = looks[look];
  const text = "capitals" in looks[look] ? name.toUpperCase() : name;
  const wide = fit(text, room, shape.wide);
  const narrow = fit(text, room, shape.narrow);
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
    <div className={styles.menu}>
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

function List({ words }: { words: Words }) {
  return (
    <section className={styles.list}>
      <h2>{words.list.title}</h2>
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

function Close({ name, words, press }: { name: string; words: Words; press: SiteProps["press"] }) {
  return (
    <section className={styles.close} data-look-end="">
      <h2 dir="auto">{name}</h2>
      <p>
        Your street, your town
        <br />
        Your phone number
      </p>
      <Buttons words={words} press={press} />
    </section>
  );
}
