"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { site } from "@/content/site";
import type { Key } from "./computer/model";
import { useComputer } from "./computer/provider";
import { playSound } from "./computer/sound";
import { createStage } from "./computer/stage";
import { Belt } from "./first-look/belt";
import type { KindId } from "./first-look/kinds";
import { NAME_LIMIT, tidyName } from "./first-look/name";
import { sampleKinds, samples } from "./first-look/samples";
import { flatten, SettleHeight } from "./settle-height";
import { buttonClass, PageTitle } from "./ui";

/** What puts a visitor's own website on the computer. Only loaded when somebody wants to see theirs. */
const websites = () => import("./first-look/on-computer");
type Website = ReturnType<Awaited<ReturnType<typeof websites>>["websiteFor"]>;

/** Keys on a real keyboard, and the ones on the computer that they press. */
const keyboard: Record<string, Key | undefined> = { ArrowLeft: "left", ArrowRight: "right", Enter: "enter" };

/** Where a key press already means something else. */
const typing = "input, textarea, select, dialog, [contenteditable]";
const clickable = `a, button, summary, ${typing}`;

/**
 * The top of the homepage: a computer that flips through our work, until you type a name. Then it shows you a
 * website with that name on it, and the page moves in on it to show it in full size (see first-look).
 *
 * As you scroll, the computer turns to the front and the page moves in through its screen (see
 * computer/stage.ts). It starts as a still picture, and stays one where there's no 3D.
 */
export function Hero({
  price,
  children,
}: {
  /** The lowest price, for the sticker and the ticker, e.g. "$200". */
  price: string;
  /** The still picture of the computer. */
  children: ReactNode;
}) {
  const { sites, stageRef, openLibrary, flat, setFlat } = useComputer();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  /** The 3D is up, and has taken over from the still picture. */
  const [live, setLive] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [typed, setTyped] = useState("");
  /** The visitor's own website, once they've asked for it, or one that we made up. */
  const [website, setWebsite] = useState<Website>();
  /** The last kind of place that they tried one for, and whether that's what's on now. */
  const [tried, setTried] = useState<KindId>();
  const trying = !!tried && !!website?.ours;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (!stageRef.current) {
      const ticker = [site.name, site.tagline.replace(/\.$/, ""), site.serviceArea, `one-page sites for ${price}`];
      stageRef.current = createStage({
        root,
        sites,
        price,
        ticker: ticker.map((text) => `${text.toLowerCase()}  ·  `).join(""),
        onLive: setLive,
      });
    }
    const stage = stageRef.current;
    stage.start();
    void stage.load().then((loaded) => {
      if (!loaded) flatten(root, () => setFlat(true));
    });
    return () => stage.stop();
  }, [sites, price, stageRef, setFlat]);

  /** Opens the visitor's own website in full size, in one of its looks. It takes over from the computer's screen, if
      the page has moved in on that (see "surface" in globals.css). */
  const open = (it: Website, look?: number) => {
    const inside = rootRef.current?.hasAttribute("data-opening");
    router.push(it.path(look), { transitionTypes: inside ? ["dive"] : [] });
  };

  /** ← and → flip through what the computer is showing, and Enter opens it. */
  const press = (key: Key) => {
    playSound(key);
    stageRef.current?.press(key, (shown) => (website ? open(website, shown) : openLibrary()));
  };

  /** Puts one of the samples on the computer, or opens it in full size if there isn't one. */
  const tryOut = async (kind: KindId, key: Key = "enter") => {
    if (trying && kind === tried && key === "enter") return press("enter");
    playSound(key);
    let next: Website;
    try {
      next = (await websites()).sampleFor(kind);
    } catch {
      return router.push(`/first-look?${new URLSearchParams({ name: samples[kind].name, kind, sample: "1" })}`);
    }
    setTried(kind);
    setWebsite(next);
    if (!(await stageRef.current?.showWebsite(next.reel, undefined, key))) open(next);
  };

  /** Somebody typed a name: their website goes on the computer, or right to full size if there isn't one. */
  const show = async (e: FormEvent) => {
    e.preventDefault();
    const name = tidyName(typed);
    if (!name) return nameRef.current?.focus();
    nameRef.current?.blur(); // the arrow keys are the computer's from here, and a phone puts its keyboard away
    if (name === website?.name && !trying) return press("enter");
    playSound("enter");
    let next: Website;
    try {
      next = (await websites()).websiteFor(name, tried);
    } catch {
      return router.push(`/first-look?${new URLSearchParams({ name })}`);
    }
    setWebsite(next);
    router.prefetch(next.path());
    if (!(await stageRef.current?.showWebsite(next.reel, (look) => open(next, look)))) open(next);
  };

  /** One of the computer's own keys. Among the samples, ← and → go on to the ones next to it on the shelf. */
  const onKey = (key: Key) => {
    if (!trying || key === "enter") return press(key);
    const next = sampleKinds.indexOf(tried) + (key === "left" ? -1 : 1) + sampleKinds.length;
    void tryOut(sampleKinds[next % sampleKinds.length], key);
  };

  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    const key = keyboard[e.key];
    if (!key || e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target instanceof Element && e.target.closest(key === "enter" ? clickable : typing)) return;
    if (!stageRef.current?.inReach) return;
    e.preventDefault();
    onKey(key);
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKeyDown(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  /** A first nudge into the computer. Where the page doesn't move through it, this is a plain link. */
  const explore = (e: MouseEvent) => {
    const root = rootRef.current;
    if (!root?.parentElement || root.parentElement.offsetHeight <= root.offsetHeight) return;
    e.preventDefault();
    window.scrollBy({ top: window.innerHeight * 1.1, behavior: "smooth" });
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="hero"
      data-flat={flat ? "" : undefined}
      suppressHydrationWarning // SettleHeight may have set data-flat already
    >
      <SettleHeight />
      <div ref={rootRef} className="hero-stage" data-live={live ? "" : undefined}>
        <div data-part="picture" className="hero-picture">
          {children}
        </div>
        <canvas
          data-part="computer"
          aria-hidden="true"
          className="hero-canvas"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            e.currentTarget.style.cursor = stageRef.current?.keyAt(e.clientX, e.clientY) ? "pointer" : "";
          }}
          onClick={(e) => {
            const key = stageRef.current?.keyAt(e.clientX, e.clientY);
            if (key) onKey(key);
          }}
        />
        <canvas data-part="squares" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

        <div className="site-wrap pointer-events-none absolute inset-0">
          <div className="relative h-full">
            <p data-part="label" className="hero-side left-0">
              Small businesses, churches &amp; startups
            </p>
            <p data-part="label" className="hero-side right-0 text-right">
              Northeast&nbsp;Ohio &amp;&nbsp;remote
            </p>
            <div className="hero-foot">
              <PageTitle
                id="hero-title"
                data-part="label"
                className="hero-title display"
                text={"See your website before\u00a0you\u00a0pay."}
                accent={{ word: "before\u00a0you\u00a0pay.", className: "italic" }}
              />
              <div className="hero-ask">
                {/* Without scripts it goes to the same page by itself. */}
                <form data-part="label" action="/first-look" onSubmit={show} className="pointer-events-auto">
                  <label htmlFor="hero-name">
                    {trying ? "Now put your church or business name on it" : "Type your church or business name"}
                  </label>
                  <div className="hero-name">
                    <input
                      ref={nameRef}
                      id="hero-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="organization"
                      enterKeyHint="go"
                      maxLength={NAME_LIMIT}
                      placeholder="e.g. Nora’s Bakery"
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      onFocus={() => {
                        stageRef.current?.type(true);
                        router.prefetch("/first-look");
                        websites().catch(() => {}); // it's tried again when it's needed
                      }}
                      onBlur={() => stageRef.current?.type(false)}
                    />
                    <button type="submit" className={buttonClass("primary", "shrink-0 cursor-pointer")}>
                      {website && !trying && tidyName(typed) === website.name ? "Full size" : "Show me"}
                    </button>
                  </div>
                </form>
                <div data-part="label" className="hero-belt pointer-events-auto">
                  <Belt ready={live || flat} playing={playing} picked={trying ? tried : undefined} onPick={tryOut} />
                </div>
                <div className="hero-more">
                  <p data-part="label" className="pointer-events-auto">
                    {website ? (
                      <span key={website.path()} data-like="" className="block">
                        {trying ? (
                          <Link href={website.path()} prefetch={false}>
                            Open it in full size
                          </Link>
                        ) : (
                          <>
                            Like it?{" "}
                            <Link href={`${website.path()}&keep`} prefetch={false}>
                              Keep it, from {price}
                            </Link>
                          </>
                        )}
                      </span>
                    ) : (
                      <a href="#what-we-do" onClick={explore}>
                        Scroll to explore
                        <svg viewBox="0 0 12 12" aria-hidden="true">
                          <path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      </a>
                    )}
                  </p>
                  <button
                    data-part="play"
                    type="button"
                    className="hero-play pointer-events-auto"
                    aria-label={playing ? "Pause the computer" : "Play the computer"}
                    title={playing ? "Pause the computer" : "Play the computer"}
                    onClick={() => {
                      setPlaying(!playing);
                      stageRef.current?.setPlaying(!playing);
                    }}
                  >
                    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-4">
                      <path d={playing ? "M4 3h3v10H4zM9 3h3v10H9z" : "M5 2.8v10.4L13.2 8z"} />
                    </svg>
                  </button>
                </div>
                <p role="status" className="sr-only">
                  {website && live
                    ? `${website.name} is going up on the computer${trying ? "" : ", and opens in a moment"}.`
                    : ""}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
