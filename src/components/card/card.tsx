"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { outfits, tour, card as words } from "@/content/card";
import { site } from "@/content/site";
import type { KindId } from "../first-look/kinds";
import { NAME_LIMIT, tidyName } from "../first-look/name";
import { Round } from "../first-look/round";
import { sampleKinds, samples } from "../first-look/samples";
import { ArrowRight, LogoMark } from "../ui";
import type { Outfit } from "./address";
import type { Code } from "./code";
import dylan from "./dylan.jpg";
import { icons } from "./icons";
import { settle, spread } from "./spread";
import type { Costume } from "./wardrobe";
import styles from "./card.module.css";

type Wardrobe = typeof import("./wardrobe");

/** What's on its way when it isn't some kind of place: the card as it was, or one for the name they typed. */
const [OURS, NAMED] = ["ours", "named"];

/** Something to press for people who want to talk, under "Save my contact". */
export type Way = { icon: keyof typeof icons; label: string; href: string };

/**
 * Dylan's business card. What somebody came for is a tap away: Dylan's contact, a way to talk, and some work. The
 * sign at the top moves (it's one of the designs in first-look/scenes), and the whole card can dress up as another
 * kind of place, or with a visitor's own name on the sign. Without scripts it's a card with a still picture.
 */
export function Card({
  ways,
  front,
  code,
  children,
  foot,
}: {
  ways: Way[];
  /** The sign as a still picture, until it moves. */
  front: ReactNode;
  /** The card's address, to scan. */
  code: Code;
  children: ReactNode;
  foot: ReactNode;
}) {
  /** On its way from the moment the card opens, so that an early press only has to wait for it. */
  const fetching = useRef<Promise<Wardrobe>>(undefined);
  const sign = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  const [wardrobe, setWardrobe] = useState<Wardrobe>();
  const [worn, setWorn] = useState<Costume>();
  /** The sign is moving. */
  const [live, setLive] = useState(false);
  /** What's being fetched. */
  const [wanted, setWanted] = useState<string>();
  /** Where in the tour they are. */
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState("");
  const [said, setSaid] = useState("");
  /** What the sign does when it's played with. */
  const [toy, setToy] = useState("");
  const performance = useRef<{ play(): void }>(undefined);
  /** What the sign shows, and what ends it. */
  const showing = useRef<{ costume: Costume; off: AbortController }>(undefined);
  /** Goes up with everything they press, so that whatever was still on its way knows it's too late. */
  const turn = useRef(0);
  const takeTurn = () => ++turn.current;

  const outfit = worn?.outfit;
  const path = wardrobe?.cardPath(outfit) ?? "/card";

  /** Puts a sign up in the place of the one that's there. */
  const putUp = async (from: Wardrobe, costume: Costume) => {
    showing.current?.off.abort();
    const off = new AbortController();
    const { signal } = off;
    showing.current = { costume, off };
    setToy(costume.design.toy);
    const up = await from.putUp(canvas.current!, sign.current!, costume, signal, setToy);
    if (!up) return;
    signal.addEventListener("abort", up.stop);
    performance.current = up;
    setLive(true);
  };

  /** Puts on another outfit, or takes it off again. The change spreads from `where` they pressed. */
  const dress = async (find: (from: Wardrobe) => Outfit | undefined, where: Element, wanted: string) => {
    const mine = takeTurn();
    setWanted(wanted);
    const from = await fetching.current!;
    const next = find(from);
    const costume = await from.fetchCostume(next, words.name);
    await settle();
    if (mine !== turn.current) return;
    window.history.replaceState(null, "", from.cardPath(next));
    await spread(async () => {
      flushSync(() => {
        setWanted(undefined);
        setWorn(costume);
        if (next) setStep(tour.indexOf(next.kind) + 1);
      });
      window.scrollTo({ top: 0, behavior: "instant" });
      await putUp(from, costume);
    }, where);
  };

  useEffect(() => {
    const mine = takeTurn();
    void (async () => {
      const from = await (fetching.current = import("./wardrobe"));
      setWardrobe(from);
      if (mine !== turn.current) return;
      // Coming back from another page, it's still wearing what it was.
      const before = showing.current?.costume;
      if (before) return putUp(from, before);
      const ours = await from.fetchCostume(undefined, words.name);
      if (mine !== turn.current) return;
      setWorn(ours);
      await putUp(from, ours);
      const asked = from.readOutfit(new URLSearchParams(window.location.search));
      if (!asked) return;
      // Somebody sent this link. They see whose card it is first, and then it turns into what they were sent.
      await new Promise((resolve) => setTimeout(resolve, 1200));
      if (mine !== turn.current) return;
      if (asked.name) setTyped(asked.name);
      await dress(() => asked, portrait.current!, asked.kind);
    })().catch(console.error); // the still picture stays
    return () => {
      takeTurn();
      setWanted(undefined);
      showing.current?.off.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the card opens, or opens again
  }, []);

  /* The page around the card, which shows when a phone scrolls past its ends, and the browser's own bar. */
  useEffect(() => {
    const colors = worn?.style as Record<string, string> | undefined;
    if (!colors) return;
    const bar = document.querySelector('meta[name="theme-color"]');
    const before = bar?.getAttribute("content");
    document.documentElement.style.background = document.body.style.background = colors["--paper"];
    bar?.setAttribute("content", worn?.design.over ?? colors["--back"]);
    return () => {
      document.documentElement.style.background = document.body.style.background = "";
      if (before) bar?.setAttribute("content", before);
    };
  }, [worn]);

  const name = tidyName(typed);

  /** As another kind of place, with their own name on the sign if they've typed one. Or the way it was. */
  const pick = (kind: KindId | undefined, where: Element) => {
    if (!kind) setTyped("");
    void dress(() => kind && { kind, name: name || undefined }, where, kind ?? OURS).catch(console.error);
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name) return field.current?.focus();
    setTyped(name);
    field.current?.blur(); // a phone puts its keyboard away
    const button = e.currentTarget.querySelector("button")!;
    void dress(({ guessKind }) => ({ kind: guessKind(name), name }), button, NAMED).catch(console.error);
  };

  const share = async () => {
    const url = window.location.origin + path;
    const title = outfit?.name ? `For ${outfit.name}, from ${words.name}` : `${words.name}, ${site.name}`;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches)
        return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setSaid("Link copied");
    } catch (error) {
      // Closing the phone's share sheet lands here too, and needs no answer.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setSaid("Copy it from the top");
    }
  };
  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setSaid(""), 2400);
    return () => clearTimeout(timer);
  }, [said]);

  /** What it could be next. */
  const offers = tour.map((_, i) => tour[(step + i) % tour.length]).filter((kind) => kind !== outfit?.kind);

  return (
    <main
      id="main"
      className={`${styles.card} ${wardrobe?.faceVariables ?? ""}`}
      style={worn?.style}
      data-dressed={outfit ? "" : undefined}
    >
      <div ref={sign} className={styles.sign}>
        <div data-part="menu" className={styles.over} />
        {live ? null : front}
        <canvas ref={canvas} aria-hidden="true" />
        <div data-part="words" className={styles.under} />
        {/* Painted on the front of our own shop, on both sides of the photo */}
        {outfit ? null : (
          <p className={styles.sells}>
            <span>Websites</span> <span>& logos</span>
          </p>
        )}
        {toy ? (
          <button type="button" className={styles.toy} onClick={() => performance.current?.play()}>
            {toy}
          </button>
        ) : null}
      </div>

      <div className={styles.body}>
        <div className={styles.who}>
          <div className={styles.row}>
            <Offer kind={outfit ? undefined : offers[0]} wanted={wanted} onPick={pick} />
            <div ref={portrait} className={styles.slot}>
              <div>
                <Image src={dylan} alt={words.name} sizes="(min-width: 900px) 250px, 158px" priority />
              </div>
            </div>
            <Offer kind={offers[outfit ? 0 : 1]} wanted={wanted} onPick={pick} />
          </div>

          <h1>{words.name}</h1>
          <p className={styles.role}>{words.role}</p>
          <p className={styles.line}>{outfit ? outfits[outfit.kind].line : words.line}</p>

          <div className={styles.ways}>
            <a href="/card/dylan-hovanec.vcf" className={styles.save}>
              {icons.save}
              Save my contact
            </a>
            {ways.map(({ icon, label, href }) => {
              const To = href.startsWith("/") ? Link : "a";
              return (
                <To key={label} href={href} className={styles.way}>
                  {icons[icon]}
                  {label}
                </To>
              );
            })}
          </div>

          {outfit && wardrobe ? (
            <Link href={wardrobe.sitePath(outfit)} prefetch={false} className={styles.whole}>
              See a website for {outfit.name ?? outfits[outfit.kind].as}
              <ArrowRight />
            </Link>
          ) : null}
        </div>

        <div className={styles.more}>
          <section className={styles.maker}>
            <h2>Want your name up there?</h2>
            <p>Type it in and the whole card changes to fit.</p>
            {/* Without scripts it goes to the page that makes their website. */}
            <form action="/first-look" onSubmit={submit}>
              <label htmlFor="card-name" className="sr-only">
                Your business or church name
              </label>
              <span className={styles.guess} data-wanted={wanted === NAMED ? "" : undefined}>
                <Round key={wardrobe?.guessKind(name)} kind={wardrobe?.guessKind(name) ?? "other"} />
              </span>
              <input
                ref={field}
                id="card-name"
                name="name"
                type="text"
                required
                autoComplete="organization"
                autoCapitalize="words"
                enterKeyHint="go"
                maxLength={NAME_LIMIT}
                placeholder="Business or church"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
              />
              <button type="submit">Put it up</button>
            </form>
            <p id="card-kinds" className={styles.scripted}>
              Or pick a kind of place:
            </p>
            <ul aria-labelledby="card-kinds" className={styles.scripted}>
              <li>
                <button
                  type="button"
                  aria-pressed={!outfit}
                  data-wanted={wanted === OURS ? "" : undefined}
                  onClick={(e) => pick(undefined, e.currentTarget.firstElementChild!)}
                >
                  <Token />
                  Mine
                </button>
              </li>
              {sampleKinds
                .filter((kind) => kind !== "other")
                .map((kind) => (
                  <li key={kind}>
                    <button
                      type="button"
                      aria-pressed={outfit?.kind === kind}
                      data-wanted={wanted === kind ? "" : undefined}
                      onClick={(e) => pick(kind, e.currentTarget.firstElementChild!)}
                    >
                      <Round kind={kind} />
                      {samples[kind].short}
                    </button>
                  </li>
                ))}
            </ul>
          </section>

          {children}

          <section className={styles.share}>
            <div>
              <h2>Pass it on</h2>
              <p>Know someone who could use a website? Send them this card, the way it looks now.</p>
              <button type="button" className={styles.scripted} onClick={share}>
                {icons.share}
                {said || "Share this card"}
              </button>
            </div>
            <Scan code={wardrobe ? wardrobe.codeFor(site.url + path) : code} />
          </section>

          {foot}
        </div>
      </div>

      <p role="status" className="sr-only">
        {said || (outfit ? `This card is ${outfits[outfit.kind].as} now.` : "")}
      </p>
    </main>
  );
}

/** Something else that the card could be, or itself again: the round thing that goes with it, and a note. */
function Offer({
  kind,
  wanted,
  onPick,
}: {
  kind?: KindId;
  wanted?: string;
  onPick: (kind: KindId | undefined, where: Element) => void;
}) {
  const as = kind ? outfits[kind].as : "myself";
  return (
    <button
      type="button"
      className={styles.offer}
      data-wanted={wanted === (kind ?? OURS) ? "" : undefined}
      aria-label={`This card, as ${as}?`}
      onClick={(e) => onPick(kind, e.currentTarget.firstElementChild!)}
    >
      {kind ? <Round key={kind} kind={kind} /> : <Token />}
      <span>As {as}?</span>
    </button>
  );
}

/** Our mark on a round piece of walnut, among the round things that every kind of place has. */
const Token = () => (
  <span className={styles.token}>
    <LogoMark tone="dark" className="" />
  </span>
);

const Scan = ({ code: { shape, of } }: { code: Code }) => (
  <svg
    role="img"
    aria-label="A code to scan that opens this card"
    viewBox={`-3 -3 ${of + 6} ${of + 6}`}
    className={styles.scan}
  >
    <path d={shape} />
  </svg>
);
