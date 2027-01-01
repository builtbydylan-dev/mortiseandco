"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { playSound } from "../computer/sound";
import { SoundButton } from "../computer/sound-button";
import { designs } from "./designs";
import styles from "./desk.module.css";
import { capOf } from "./dressed";
import { inFace } from "./faces";
import type { KindId } from "./kinds";
import type { LookId } from "./looks";
import { paintIds, paints, type Cap } from "./paint";
import { asDrawn, colorOf, describe, energies, letters, lettersIds, lettersOf, surprise } from "./tune";
import type { Energy, Tune } from "./tune";

/** A phone has room for one of these at a time. */
const groups = { energy: "Energy", color: "Color", letters: "Letters" };
type Group = keyof typeof groups;

/** From low to high, like the keys of a piano without the wrong ones. */
const NOTES = [294, 330, 392, 440, 494, 587, 659, 740];

type Props = {
  open: boolean;
  name: string;
  kind: KindId;
  look: LookId;
  tune: Tune;
  onTune: (tune: Tune) => void;
  /** They'd like to change the name. */
  onName: () => void;
};

/**
 * Where somebody makes a website their own: how much goes on in it, its color, its letters and the lights. Everything
 * on it works right away, on the website above it.
 */
export function Desk({ open, name, kind, look, tune, onTune, onName }: Props) {
  const [group, setGroup] = useState<Group>("energy");
  /** It stays away until somebody wants it, because its keys need seven more fonts. */
  const [wanted, setWanted] = useState(open);
  if (open && !wanted) setWanted(true);

  return (
    <div
      id="desk"
      role="group"
      aria-label="Make it yours"
      className={styles.drawer}
      data-open={open ? "" : undefined}
      inert={!open}
    >
      {wanted && (
        <div className={styles.desk} data-group={group}>
          <div className={styles.tabs}>
            <button type="button" onClick={onName}>
              Name
            </button>
            {(Object.keys(groups) as Group[]).map((id) => (
              <button key={id} type="button" aria-pressed={id === group} onClick={() => setGroup(id)}>
                {groups[id]}
              </button>
            ))}
          </div>
          <EnergyFader tune={tune} onTune={onTune} />
          <Colors kind={kind} look={look} tune={tune} onTune={onTune} />
          <Letters name={name} kind={kind} look={look} tune={tune} onTune={onTune} />
          <Lights tune={tune} onTune={onTune} />
          <Everything tune={tune} onTune={onTune} />
        </div>
      )}
    </div>
  );
}

type PartProps = Pick<Props, "tune" | "onTune">;

/** From calm to wild, with a little screen that shows how it feels. */
function EnergyFader({ tune, onTune }: PartProps) {
  const word = energies[tune.energy];
  const slide = (energy: Energy) => {
    playSound(NOTES[energy + 1]);
    onTune({ ...tune, energy });
  };
  return (
    <div className={styles.energy}>
      <label htmlFor="desk-energy" className={styles.title}>
        {groups.energy}
      </label>
      <p className={styles.screen} data-energy={tune.energy} aria-hidden="true">
        <svg>
          <path d={`M0 0${"q10 -26 20 0t20 0".repeat(20)}`} />
          <path d={`M0 0${"l6 -15l9 31l7 -25l11 21l7 -12".repeat(20)}`} />
        </svg>
        <span>{word}</span>
      </p>
      <div className={styles.fader}>
        <input
          id="desk-energy"
          type="range"
          min={0}
          max={4}
          value={tune.energy}
          aria-valuetext={word}
          onChange={(e) => slide(Number(e.target.value) as Energy)}
        />
        <p aria-hidden="true">
          <span>Calm</span>
          <span>Wild</span>
        </p>
      </div>
    </div>
  );
}

function Colors({ kind, look, tune, onTune }: PartProps & Pick<Props, "kind" | "look">) {
  const own = tune.paint?.startsWith("#") ? tune.paint : undefined;
  /** The last one they mixed. It stays on its key while they try others. */
  const [mixed, setMixed] = useState(own);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** A color picker sends dozens of colors on the way to the right one. */
  const mix = (hex: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setMixed(hex as Tune["paint"]);
      onTune({ ...tune, paint: hex as Tune["paint"] });
    }, 90);
  };
  const paint = (id: Tune["paint"], note: number) => {
    playSound(NOTES[note]);
    onTune({ ...tune, paint: id });
  };
  const face = ([main, accent]: Cap) => ({ "--main": main, "--accent": accent }) as CSSProperties;
  return (
    <fieldset className={styles.color}>
      <legend className={styles.title}>
        {groups.color} <span>{colorOf(tune) ?? "As drawn"}</span>
      </legend>
      <div className={styles.keys}>
        <Key name="desk-color" label="As drawn" on={!tune.paint} onPick={() => paint(undefined, 0)}>
          <span className={styles.paint} style={face(capOf(kind, look))} />
        </Key>
        {paintIds.map((id, i) => (
          <Key
            key={id}
            name="desk-color"
            label={paints[id].label}
            on={tune.paint === id}
            onPick={() => paint(id, i + 1)}
          >
            <span className={styles.paint} style={face(paints[id].cap)} />
          </Key>
        ))}
        <label className={styles.key} data-on={own ? "" : undefined} title="Your own color">
          <input
            type="color"
            aria-label="Your own color"
            defaultValue={mixed ?? "#2f6fe0"}
            onClick={() => mixed && paint(mixed, 7)}
            onChange={(e) => mix(e.target.value)}
          />
          <span className={styles.fan} style={mixed && { background: mixed }} />
        </label>
      </div>
    </fieldset>
  );
}

/** Every key has the first letter of their own name on it. */
function Letters({ name, kind, look, tune, onTune }: PartProps & Pick<Props, "name" | "kind" | "look">) {
  const initial = name.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() ?? "A";
  const drawn = look === "own" ? designs[kind].face : undefined;
  const pick = (id: Tune["letters"], note: number) => {
    playSound(NOTES[note]);
    onTune({ ...tune, letters: id });
  };
  return (
    <fieldset className={styles.letters}>
      <legend className={styles.title}>
        {groups.letters} <span>{tune.letters ? letters[tune.letters].label : "As drawn"}</span>
      </legend>
      <div className={styles.keys}>
        <Key name="desk-letters" label="As drawn" on={!tune.letters} onPick={() => pick(undefined, 0)}>
          <span className={styles.letter} style={drawn ? inFace(drawn) : shared[look as keyof typeof shared]}>
            {initial}
          </span>
        </Key>
        {lettersIds.map((id, i) => (
          <Key
            key={id}
            name="desk-letters"
            label={letters[id].label}
            on={tune.letters === id}
            onPick={() => pick(id, i + 1)}
          >
            <span className={styles.letter} style={inFace(lettersOf({ energy: 2, letters: id }, drawn)!)}>
              {initial}
            </span>
          </Key>
        ))}
      </div>
    </fieldset>
  );
}
/** What the shared looks are set in. */
const shared = {
  sunrise: { "--face": "var(--young)" },
  bright: { "--face": "var(--caprasimo)" },
  roadside: { "--face": "var(--shoulders)" },
} as Record<Exclude<LookId, "own">, CSSProperties>;

type KeyProps = { name: string; label: string; on: boolean; onPick: () => void; children: ReactNode };

/** One of a row of keys. Like on an old radio, the one that's in stays in until another goes in. */
function Key({ name, label, on, onPick, children }: KeyProps) {
  return (
    <label className={styles.key} data-on={on ? "" : undefined} title={label}>
      <input type="radio" name={name} aria-label={label} checked={on} onChange={onPick} />
      {children}
    </label>
  );
}

function Lights({ tune, onTune }: PartProps) {
  const flip = () => {
    playSound(tune.dark ? NOTES[6] : NOTES[1]);
    onTune({ ...tune, dark: tune.dark ? undefined : true });
  };
  return (
    <div className={styles.lights}>
      <p id="desk-lights" className={styles.title}>
        Lights <span aria-hidden="true">{tune.dark ? "Off" : "On"}</span>
      </p>
      <button type="button" role="switch" aria-checked={!tune.dark} aria-labelledby="desk-lights" onClick={flip}>
        <i />
      </button>
    </div>
  );
}

/** All of it at once. */
function Everything({ tune, onTune }: PartProps) {
  const [said, setSaid] = useState("");
  const set = (next: Tune) => {
    playSound("enter");
    onTune(next);
    setSaid(describe(next) || "As drawn");
  };
  return (
    <div className={styles.everything}>
      <button type="button" className={styles.surprise} onClick={() => set(surprise(tune))}>
        Surprise me
      </button>
      <div>
        <button type="button" className={styles.again} disabled={!describe(tune)} onClick={() => set(asDrawn)}>
          Start over
        </button>
        <SoundButton className={styles.sound} />
      </div>
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
  );
}
