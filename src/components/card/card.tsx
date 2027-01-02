"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { flushSync } from "react-dom";
import { card as words } from "@/content/card";
import { site } from "@/content/site";
import { canDraw } from "@/lib/can-draw";
import { onSoundChange, playSound, setSound, soundIsOn, type Sound } from "../computer/sound";
import { NAME_LIMIT, tidyName } from "../first-look/name";
import { cardPath } from "./address";
import { BADGE, keys, parts, place, SPEAKER, type KeyId } from "./layout";
import type { Stage } from "./stage";
import styles from "./card.module.css";

type Side = "front" | "back";

const fullSize = (name: string) => `/first-look?${new URLSearchParams({ name })}`;

/**
 * Dylan's business card: a pocket-size version of the homepage computer that really works. Everything you can press is
 * a link, a button or a box to type in that lies over the card and moves along with it. The card itself is drawn in 3D
 * (see stage.ts). Until that's ready, and where there's no 3D, still pictures stand in.
 */
export function Card({ stills }: { stills: Record<Side, ReactNode> }) {
  const router = useRouter();
  const roomRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const shareRef = useRef<HTMLButtonElement>(null);

  const [stage, setStage] = useState<Stage>();
  const loading = useRef(false);
  /** The 3D has taken over from the still pictures, or there won't be any. */
  const [live, setLive] = useState(false);
  const [flat, setFlat] = useState(false);
  const [side, setSide] = useState<Side>("front");
  /** What the wall behind it says, in windows that have room for that. */
  const [sign, setSign] = useState(words.wall);
  const [typed, setTyped] = useState("");
  /** The business whose website is on the screen. */
  const [name, setName] = useState("");
  const [said, setSaid] = useState("");
  const mine = tidyName(typed);
  const isOn = !!name && mine === name;

  useEffect(() => {
    if (loading.current) return;
    loading.current = true;
    const load = async () => {
      const asked = tidyName(new URLSearchParams(window.location.search).get("name") ?? "");
      if (asked) {
        setTyped(asked);
        setName(asked);
      }
      if (!canDraw()) return setFlat(true);
      const { createStage } = await import("./stage");
      const made = await createStage({
        room: roomRef.current!,
        card: cardRef.current!,
        words,
        photo: site.photo,
        name: asked,
        onSide: setSide,
        onSign: setSign,
        onLive: setLive,
      });
      setStage(made);
    };
    load().catch((error) => {
      console.error(error);
      setFlat(true);
    });
  }, []);

  useEffect(() => {
    if (!stage) return;
    stage.start();
    return () => stage.stop();
  }, [stage]);

  /** Puts a name on the screen, in the address and on the label. */
  const call = (next: string) => {
    setName(next);
    stage?.call(next);
    window.history.replaceState(null, "", cardPath(next));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!mine) return nameRef.current?.focus();
    playSound("enter");
    if (!stage || !live || isOn) return router.push(fullSize(mine));
    setTyped(mine);
    call(mine);
    nameRef.current?.blur(); // a phone puts its keyboard away
  };

  const turnTo = (next: Side) => {
    // What was pressed is out of reach on the other side, so a keyboard goes on from what's there.
    flushSync(() => setSide(next));
    (next === "back" ? sendRef : shareRef).current?.focus({ preventScroll: true });
    stage?.turnTo(next);
  };

  const send = async () => {
    const url = window.location.origin + cardPath(name);
    const title = name ? `For ${name}, from ${words.name}` : `${words.name}, ${site.name}`;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches)
        return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setSaid("Link copied");
    } catch (error) {
      // Closing the phone's share sheet lands here too, and needs no answer.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setSaid("Copy it above");
    }
  };

  // The key says how that went, for a moment.
  useEffect(() => {
    if (!said) return;
    stage?.say("send", [said.toUpperCase()]);
    const timer = setTimeout(() => setSaid(""), 2400);
    return () => {
      clearTimeout(timer);
      stage?.say("send");
    };
  }, [said, stage]);

  const [instagram, facebook] = site.social;

  return (
    <main
      ref={roomRef}
      id="main"
      className={styles.room}
      data-live={live ? "" : undefined}
      data-flat={flat ? "" : undefined}
      data-side={side}
    >
      <Sign key={sign}>{sign}</Sign>
      <canvas aria-hidden="true" className={styles.canvas} />
      <div ref={cardRef} className={styles.card}>
        <div data-part="body" className={styles.body}>
          <div className={styles.front} inert={side === "back"}>
            {stills.front}
            <h1 className="sr-only">
              {words.name}. {words.role}
            </h1>
            <p className="sr-only">{words.line}.</p>

            {/* Without scripts it goes to the page that shows their website by itself. */}
            <form action="/first-look" onSubmit={submit}>
              <label data-part="glass" htmlFor="card-name" className={styles.glass} style={place(parts.picture)}>
                <span className="sr-only">Type your church or business name to see a website for it</span>
              </label>
              {isOn ? (
                <Link
                  href={fullSize(name)}
                  prefetch={false}
                  draggable={false}
                  className={styles.glass}
                  style={place(parts.picture)}
                >
                  <span className="sr-only">Open the website for {name} in full size</span>
                </Link>
              ) : null}
              <input
                ref={nameRef}
                data-part="name"
                id="card-name"
                name="name"
                type="text"
                required
                autoComplete="organization"
                autoCapitalize="words"
                enterKeyHint="go"
                maxLength={NAME_LIMIT}
                placeholder="your church or business name"
                className={styles.name}
                style={place(parts.name)}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onFocus={(e) => {
                  if (isOn) e.currentTarget.select();
                  router.prefetch("/first-look");
                }}
                onBlur={() => {
                  if (name && !mine) call("");
                }}
              />
              <button data-part="go" type="submit" hidden={!mine} className={styles.go} style={place(parts.go)}>
                {isOn ? "Full size" : "Show me"}
              </button>
            </form>

            <Speaker stage={stage} />
            <Link href="/" draggable={false} className={styles.key} style={place(BADGE)}>
              <span className="sr-only">{site.name} homepage</span>
            </Link>
            <Key id="save" stage={stage} sound="enter" href="/card/dylan-hovanec.vcf">
              Save my contact
            </Key>
            <Key id="talk" stage={stage} sound={494} href="/contact">
              Let’s talk
            </Key>
            <Key id="work" stage={stage} sound={587} href="/work">
              See my work
            </Key>
            <Key id="share" stage={stage} sound={740} onPress={() => turnTo("back")} ref={shareRef}>
              Share card
            </Key>
          </div>

          <div className={styles.back} inert={side === "front"}>
            {stills.back}
            <p className="sr-only">
              {words.scan}: {words.address}
              {name ? `, for ${name}` : ""}
            </p>
            <Key id="send" stage={stage} sound="enter" onPress={send} ref={sendRef}>
              Send the link
            </Key>
            <Key id="instagram" stage={stage} sound={494} href={instagram.href}>
              {site.name} on Instagram
            </Key>
            <Key id="facebook" stage={stage} sound={587} href={facebook.href}>
              {site.name} on Facebook
            </Key>
            <Key id="turn" stage={stage} sound={740} onPress={() => turnTo("front")}>
              Turn over
            </Key>
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {said || (name && `A website for ${name} is on the screen.`)}
      </p>
    </main>
  );
}

/** Something in giant letters that passes by on the wall, over and over. */
function Sign({ children }: { children: string }) {
  // Once has to be enough to fill the window.
  const line = `${children}\u2002`.repeat(Math.ceil(16 / (children.length + 1)));
  return (
    <p aria-hidden="true" className={styles.sign} style={{ animationDuration: `${line.length * 4}s` }}>
      <span>{line}</span>
      <span>{line}</span>
    </p>
  );
}

/** The speaker is the button that turns its sounds on and off. Here's no header to do that in. */
function Speaker({ stage }: { stage?: Stage }) {
  const on = useSyncExternalStore(onSoundChange, soundIsOn, () => true);
  useEffect(() => stage?.sound(on), [stage, on]);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label="Sound"
      title={on ? "Sound is on" : "Sound is off"}
      className={styles.key}
      style={place(SPEAKER)}
      onClick={() => {
        setSound(!on);
        playSound("right"); // only if that turned it on
      }}
    />
  );
}

/** What lies over a key of the card: a link, or a button that does something on the card itself. */
function Key({
  id,
  stage,
  sound,
  href,
  onPress,
  children,
  ref,
}: {
  id: KeyId;
  stage?: Stage;
  sound: Sound | number;
  href?: string;
  onPress?: () => void;
  /** What's printed on it. */
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}) {
  const shared = {
    className: styles.key,
    style: place(keys[id]),
    draggable: false,
    onPointerEnter: (e: PointerEvent) => stage?.near(id, e.pointerType === "mouse"),
    onPointerLeave: () => stage?.near(id, false),
    onPointerDown: () => {
      stage?.press(id, true);
      const over = new AbortController();
      const release = () => {
        stage?.release(id);
        over.abort();
      };
      for (const event of ["pointerup", "pointercancel"]) window.addEventListener(event, release, over);
    },
    onClick: () => {
      playSound(sound);
      stage?.press(id);
      navigator.vibrate?.(8);
      onPress?.();
    },
    children: <span className="sr-only">{children}</span>,
  };
  if (!href) return <button ref={ref} type="button" {...shared} />;
  const ours = href.startsWith("/") && !href.includes(".");
  return ours ? <Link href={href} {...shared} /> : <a href={href} {...shared} />;
}
