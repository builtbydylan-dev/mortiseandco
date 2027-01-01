"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { usd } from "@/lib/money";
import type { Rates } from "@/lib/rates";
import { NavLink } from "../nav-link";
import { ArrowRight, buttonClass, LogoMark } from "../ui";
import { firstLookPath, firstLookTitle, readFirstLook, type FirstLook } from "./address";
import { Desk } from "./desk";
import { faceVariables } from "./faces";
import { lookFonts } from "./fonts";
import { Keep } from "./keep";
import { guessKind } from "./guess";
import { kinds, type KindId } from "./kinds";
import { Look } from "./look";
import { labelOf, lookIds, type LookId } from "./looks";
import { NAME_LIMIT, tidyName } from "./name";
import { Round } from "./round";
import { sampleKinds, samples } from "./samples";
import styles from "./viewer.module.css";

const NOBODY = "Your name here";

let been = false;
/** Whether the visit started right here. The homepage's computer has already shown what its visitors come here for. */
const startsHere = () =>
  typeof window === "undefined" ||
  (!been && !!performance.getEntriesByType("navigation")[0]?.name.includes("/first-look"));

/** Someone's name on a whole website, filling the window, with our bar under it. */
export function Viewer({ rates }: { rates: Rates }) {
  const params = useSearchParams();
  // A new visit starts fresh. Going back to one brings it back as it was.
  const { bfcacheId } = useRouter();
  return <Preview key={bfcacheId} start={readFirstLook(params)} wanted={params.has("keep")} rates={rates} />;
}

function Preview({
  start,
  wanted,
  rates,
}: {
  start: FirstLook;
  /** They said they'd like to keep it before they got here. */
  wanted: boolean;
  rates: Rates;
}) {
  const [view, setView] = useState(start);
  /** While one look makes way for another: which one, how far down it was, and whether that was with → (1) or ← (-1). */
  const [turn, setTurn] = useState<{ from: LookId; top: number; step: 1 | -1 }>();
  /** The looks that are new to them, and make an entrance. */
  const [fresh, setFresh] = useState(() => (startsHere() ? [start.look] : []));
  /** What's in the name box, before it's tidied up. */
  const [typed, setTyped] = useState(start.name);
  const [said, setSaid] = useState("");
  /** On a phone, what this is comes up above the bar for a moment, and then makes room. */
  const [telling, setTelling] = useState(false);
  const [keeping, setKeeping] = useState(wanted);
  /** The desk is up, where they make it their own. */
  const [tuning, setTuning] = useState(false);
  const site = useRef<HTMLDivElement>(null);
  const tuneKey = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const nameWindow = useRef<HTMLDialogElement>(null);
  const nameBox = useRef<HTMLInputElement>(null);
  const kindList = useRef<HTMLDivElement>(null);

  const name = view.name || NOBODY;
  const at = lookIds.indexOf(view.look);
  const path = firstLookPath(view);

  // The address keeps up, so a reload or a shared link shows the same thing. Typing settles first.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (path !== window.location.pathname + window.location.search) window.history.replaceState(null, "", path);
    }, 400);
    return () => clearTimeout(timer);
  }, [path]);

  useEffect(() => {
    document.title = firstLookTitle(view.name);
  }, [view.name]);

  useEffect(() => {
    been = true;
  }, []);

  useEffect(() => {
    const timers = [setTimeout(() => setTelling(true), 1600), setTimeout(() => setTelling(false), 7000)];
    return () => timers.forEach(clearTimeout);
  }, []);

  // Without a name, that comes first.
  useEffect(() => {
    const dialog = nameWindow.current;
    if (!wanted && !nameBox.current?.value) dialog?.showModal();
    return () => dialog?.close();
  }, [wanted]);

  /** On a phone the kinds of place don't all fit in, so the list scrolls to the chosen one. */
  const showKind = () => {
    const list = kindList.current;
    const chosen = list?.querySelector<HTMLElement>("label:has(:checked)");
    if (!list || !chosen || view.kind === "other") return;
    const above = chosen.offsetTop - list.scrollTop;
    if (above < 0 || above + chosen.offsetHeight > list.clientHeight) {
      list.scrollTop = chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2;
    }
  };
  useEffect(showKind, [view.kind]); // it may follow the name

  // What the bar said goes away after a while.
  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(""), 4200);
    return () => clearTimeout(timer);
  }, [said]);

  const flip = (step: 1 | -1) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTurn(still ? undefined : { from: view.look, top: window.scrollY, step });
    const look = lookIds[(at + step + lookIds.length) % lookIds.length];
    setFresh((looks) => [...new Set([...looks, look])]);
    setView((v) => ({ ...v, look }));
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const turnUp = (up: boolean) => {
    // The top of the website gets shorter to make room for the desk. Whoever is further down shouldn't notice.
    const end = () => site.current!.getBoundingClientRect().bottom;
    const was = end();
    flushSync(() => setTuning(up));
    if (window.scrollY > window.innerHeight / 2) window.scrollBy({ top: end() - was, behavior: "instant" });
  };

  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape" && tuning && !(e.target instanceof Element && e.target.closest("dialog"))) {
      turnUp(false);
      tuneKey.current?.focus();
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    if (e.target instanceof Element && e.target.closest("input, textarea, select, dialog")) return;
    e.preventDefault();
    flip(e.key === "ArrowRight" ? 1 : -1);
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKeyDown(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  /** A finger drawn across the page flips it, too. */
  const onPointerUp = (e: PointerEvent) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from || e.pointerType === "mouse") return;
    // A picture that moves has its own use for a finger.
    if (e.target instanceof Element && e.target.closest("[data-hands]")) return;
    const [x, y] = [e.clientX - from.x, e.clientY - from.y];
    if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 2) flip(x < 0 ? 1 : -1);
  };

  const share = async () => {
    nameWindow.current?.close();
    const url = window.location.origin + path;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: `A first look at a website for ${name}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setSaid("Link copied. Whoever you send it to sees just this.");
      }
    } catch (err) {
      // Closing the phone's share sheet lands here too, and needs no answer.
      if (!(err instanceof DOMException && err.name === "AbortError"))
        setSaid("Copy the address at the top to share it.");
    }
  };

  /** Another kind of place means another picture. */
  const renew = () => setFresh((looks) => [...new Set([...looks, view.look])]);

  const pick = (kind: KindId) => {
    renew();
    setView((v) => ({ ...v, kind, picked: true }));
  };

  const rename = (text: string) => {
    setTyped(text);
    const tidied = tidyName(text);
    const guess = guessKind(tidied);
    const kind = view.picked || guess === "other" ? view.kind : guess;
    if (kind !== view.kind) renew();
    setView((v) => ({ ...v, name: tidied, kind, ours: false }));
  };

  const change = () => {
    nameWindow.current?.showModal();
    nameBox.current?.select();
    showKind();
  };

  return (
    <div className={`${lookFonts} ${faceVariables} ${styles.page}`} data-tuning={tuning ? "" : undefined}>
      <div
        ref={site}
        className={styles.site}
        data-look-page="" // for scripts/looks.mjs
        onPointerDown={(e) => (swipe.current = e.isPrimary ? { x: e.clientX, y: e.clientY } : null)}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
      >
        {(turn ? [turn.from, view.look] : [view.look]).map((look) => {
          const leaving = look !== view.look;
          return (
            <div
              key={look}
              className={turn && (leaving ? styles.leaving : styles.arriving)}
              style={turn && ({ "--step": turn.step } as CSSProperties)}
              inert={leaving}
              onAnimationEnd={(e) => e.target === e.currentTarget && !leaving && setTurn(undefined)}
            >
              <div style={{ translate: leaving ? `0 ${-turn!.top}px` : undefined }}>
                <Look
                  name={name}
                  kind={view.kind}
                  look={look}
                  tune={view.tune}
                  entering={fresh.includes(look)}
                  onPress={(label) => setSaid(`On your real site, “${label}” will work.`)}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* For whoever was sent the link, and wonders who's behind it. */}
      <aside aria-label="Mortise & Co." className={styles.ours}>
        <p>
          <strong>Mortise &amp; Co. made this first look.</strong> We’re a small web studio in Northeast Ohio, building
          websites for small businesses, churches and startups.
        </p>
        <p>
          <NavLink href="/work">See our work</NavLink>
          <NavLink href="/services">What it costs</NavLink>
        </p>
      </aside>

      <div className={styles.bar} role="region" aria-label="About this first look">
        <NavLink href="/" className={styles.home} aria-label="Mortise & Co. homepage">
          <LogoMark tone="dark" className="size-8" />
        </NavLink>
        <p role="status" className={styles.note} data-quiet={said || (telling && !tuning) ? undefined : ""}>
          {said || "A first look by Mortise & Co., with stand-in words and pictures."}
        </p>
        <div className={styles.flip}>
          <button type="button" className={styles.key} onClick={() => flip(-1)} aria-label="Previous look">
            <ArrowRight className="size-5 rotate-180" />
          </button>
          <p aria-live="polite">
            <span className="sr-only">{labelOf(view.look, view.kind)}, </span>
            {at + 1} of {lookIds.length}
          </p>
          <button type="button" className={styles.key} onClick={() => flip(1)} aria-label="Next look">
            <ArrowRight className="size-5" />
          </button>
        </div>
        <button
          ref={tuneKey}
          type="button"
          className={styles.yours}
          aria-expanded={tuning}
          aria-controls="desk"
          onClick={() => turnUp(!tuning)}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 2v16M10 2v16M16 2v16" />
            <path d="M1.5 0h5M7.5 0h5M13.5 0h5" />
          </svg>
          Make it yours
        </button>
        <Desk
          open={tuning}
          name={name}
          kind={view.kind}
          look={view.look}
          tune={view.tune}
          onTune={(tune) => setView((v) => ({ ...v, tune }))}
          onName={change}
        />
        <div className={styles.more}>
          <button type="button" className={styles.small} onClick={change}>
            Change the name or design
          </button>
          <button type="button" onClick={share} className={styles.small}>
            Send it to someone
          </button>
        </div>
        {view.ours ? (
          <button type="button" className={buttonClass("light", styles.keep)} onClick={change}>
            <span>
              Put your name <span className={styles.from}>on it</span>
            </span>
          </button>
        ) : (
          <button type="button" className={buttonClass("light", styles.keep)} onClick={() => setKeeping(true)}>
            <span>
              Keep it, <span className={styles.from}>from {usd(rates.onePage)}</span>
            </span>
          </button>
        )}
      </div>

      <dialog
        ref={nameWindow}
        aria-label="Change the name or design"
        className={styles.change}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <form method="dialog" className={styles.choices}>
          <div className={styles.name}>
            <label htmlFor="first-look-name-box">Name on the website</label>
            <input
              ref={nameBox}
              id="first-look-name-box"
              type="text"
              autoComplete="organization"
              enterKeyHint="done"
              maxLength={NAME_LIMIT}
              value={typed}
              onChange={(e) => rename(e.target.value)}
            />
            <p>We go by the name to pick the design. Choose another if it’s off, or just try a few.</p>
          </div>
          <fieldset className={styles.kinds}>
            <legend>
              What kind of place is it? <span>{kinds[view.kind].label}</span>
            </legend>
            <div ref={kindList}>
              {sampleKinds.map((kind) => (
                <label key={kind}>
                  <input
                    type="radio"
                    name="first-look-kind"
                    value={kind}
                    checked={kind === view.kind}
                    onChange={() => pick(kind)}
                  />
                  <Round kind={kind} />
                  {samples[kind].short}
                </label>
              ))}
            </div>
          </fieldset>
          <div className={styles.done}>
            <button type="submit" className={buttonClass("primary", "cursor-pointer")}>
              Done
            </button>
            <button type="button" onClick={share} className={buttonClass("secondary", styles.send)}>
              Send it to someone
            </button>
          </div>
        </form>
      </dialog>

      <Keep open={keeping} onClose={() => setKeeping(false)} view={view} path={path} rates={rates} />
    </div>
  );
}
