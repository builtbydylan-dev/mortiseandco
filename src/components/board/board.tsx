"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { process, type BoardCard } from "@/content/process";
import { bookingHref } from "@/content/site";
import { ArrowRight, ButtonLink, SectionHead, TextLink } from "../ui";
import styles from "./board.module.css";
import { createBoard, spots } from "./play";
import { linesOf, tell } from "./story";

/**
 * A whole project on one board. On wide screens the board stays put while the page scrolls through it: the
 * camera goes from card to card, tasks get checked off, and a brass piece slides along the line into the
 * next card, which can then start. On phones the cards are simply in the page and do the same as they pass.
 * With reduced motion, or without JavaScript, it is a plain list of cards.
 */
export function Board({ cards }: { cards: BoardCard[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const playRef = useRef<ReturnType<typeof createBoard>>(undefined);
  /** Only your own tasks stand out. */
  const [mine, setMine] = useState(false);
  /** The step the camera is at. 0 is the whole board. */
  const [step, setStep] = useState(0);
  const lines = useMemo(() => linesOf(cards), [cards]);
  const screens = useMemo(() => tell(cards).length, [cards]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    playRef.current ??= createBoard({ root, cards, onStep: setStep });
    const play = playRef.current;
    play.start();
    return () => play.stop();
  }, [cards]);

  return (
    <section
      ref={rootRef}
      id="board"
      aria-labelledby="board-title"
      className={styles.board}
      style={{ "--screens": screens.toFixed(2) } as CSSProperties}
      data-mine={mine ? "" : undefined}
    >
      <div className={styles.stage}>
        <div className={`site-wrap ${styles.head}`} data-part="head">
          <SectionHead
            id="board-title"
            label="Start to finish"
            title="Your project, on one board"
            intro="Every card says who does what. When its last task is done, the next one can start."
          />
        </div>

        <div className={styles.bar} data-part="bar">
          <nav aria-label="Steps on the board" className={styles.rail} data-part="rail">
            <span aria-hidden="true" className={styles.railLine}>
              <span className={styles.railInk} data-part="rail-ink" />
            </span>
            {process.map((s, i) => (
              <button
                key={s.title}
                type="button"
                data-part="stop"
                aria-current={step === i + 1 ? "step" : undefined}
                className={styles.stop}
                onClick={() => playRef.current?.visit(cards.findIndex((c) => c.step === i + 1))}
              >
                {s.title}
              </button>
            ))}
          </nav>
          <button type="button" aria-pressed={mine} className={styles.mine} onClick={() => setMine(!mine)}>
            <svg viewBox="0 0 20 20" aria-hidden="true" className={styles.box}>
              <rect x="1.2" y="1.2" width="17.6" height="17.6" rx="4.2" />
              <path d="M4.6 10.6 C 6.2 12, 7.4 13.6, 8.6 15.4 C 11 9.6, 14.6 4.4, 20.6 -0.6" pathLength={1} />
            </svg>
            Show my part
          </button>
        </div>

        <div className={styles.view}>
          <div className={styles.world} data-part="world">
            {process.map((s, i) => (
              <span
                key={s.title}
                aria-hidden="true"
                className={styles.numeral}
                style={{ "--x": numerals[i][0], "--y": numerals[i][1] } as CSSProperties}
              >
                {i + 1}
              </span>
            ))}

            <svg aria-hidden="true" className={styles.lines}>
              {lines.map((line) => (
                <g key={`${line.from}-${line.to}`} data-part="line" className={line.optional ? styles.optionalLine : undefined}>
                  <path className={styles.track} />
                  <path className={styles.ink} />
                  <rect className={styles.tenon} />
                </g>
              ))}
            </svg>

            <ol className={styles.cards}>
              {cards.map((card, i) => (
                <li
                  key={card.id}
                  data-part="card"
                  data-card={card.id}
                  data-state={i === 0 ? "ready" : "waiting"}
                  className={`${styles.card} ${card.optional ? styles.optional : ""}`}
                  style={{ "--x": spots[card.id][0], "--y": spots[card.id][1] } as CSSProperties}
                  onClick={(e) => {
                    if (!(e.target as Element).closest("a")) playRef.current?.visit(i);
                  }}
                  onFocusCapture={(e) => {
                    if ((e.target as Element).matches(":focus-visible")) playRef.current?.visit(i);
                  }}
                >
                  <span aria-hidden="true" className={styles.flood} />
                  {i > 0 ? <span aria-hidden="true" className={styles.slot} /> : null}
                  {notes[card.id] ? (
                    <span aria-hidden="true" className={`${styles.note} ${styles[`note-${card.id}`]}`}>
                      {notes[card.id]}
                    </span>
                  ) : null}

                  <div className={styles.near}>
                    <p className={styles.top}>
                      Step {card.step}
                      <span className="sr-only">, {card.waits.toLowerCase()}</span>
                      <span aria-hidden="true" className={styles.status}>
                        <span>{card.waits}</span>
                        <span>{card.optional ? card.waits : "Ready"}</span>
                        <span>Done</span>
                      </span>
                    </p>
                    <h3 className={styles.title}>{card.title}</h3>
                    <ul className={styles.tasks}>
                      {card.tasks.map((task) => {
                        const who = task.startsWith("You ") ? "You" : "We";
                        return (
                          <li key={task} data-part="task" data-who={who} className={styles.task}>
                            <svg viewBox="0 0 20 20" aria-hidden="true" className={styles.box}>
                              <rect x="1.2" y="1.2" width="17.6" height="17.6" rx="4.2" />
                              <path d="M4.6 10.6 C 6.2 12, 7.4 13.6, 8.6 15.4 C 11 9.6, 14.6 4.4, 20.6 -0.6" pathLength={1} />
                            </svg>
                            <span>
                              <b>{who}</b>
                              {task.slice(who.length)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    {card.link ? (
                      <p className={styles.link}>
                        <TextLink href={card.link.href} className={styles.linkText}>
                          {card.link.label} <ArrowRight />
                        </TextLink>
                      </p>
                    ) : null}
                  </div>

                  <span aria-hidden="true" className={styles.far}>
                    {card.title}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className={`site-wrap ${styles.end}`} data-part="end">
          <div className="grid gap-x-8 gap-y-6 border-t border-fg/80 pt-5 lg:grid-cols-12">
            <p className="text-[14px] font-medium text-muted lg:col-span-3 lg:pt-2.5">That’s all of it</p>
            <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between lg:col-span-9">
              <p className="heading max-w-2xl text-[clamp(2.1rem,3.9vw,3.4rem)]">It all starts with one call, and the call is free.</p>
              <ButtonLink href={bookingHref || "/contact"} className="shrink-0">
                Book a free intro call <ArrowRight />
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Where the big step numbers are on the wide board, in ems. */
const numerals = [
  [3, 0.5],
  [42, 8.5],
  [66.5, -1.5],
  [159, -7.5],
];

/** Scribbled beside a card. They repeat what the cards say, so screen readers skip them. */
const notes: Record<string, string> = {
  call: "it’s free",
  build: "both at the same time",
  launch: "it’s live!",
};
