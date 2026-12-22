"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Note } from "../marks";
import { flatten, SettleHeight } from "../settle-height";
import { ArrowRight, ArrowUpRight, buttonClass, TextLink } from "../ui";
import type { Book } from "./books";
import styles from "./bookshelf.module.css";
import { createStage, type Reading, type Stage } from "./stage";

/** Where a key press already means something else. */
const typing = "input, textarea, select, dialog, [contenteditable]";

/**
 * The top of the Work page: our projects as books in a turning shelf. Scrolling turns it, and the book at the
 * front can be taken out and read (see stage.ts). Everything in the books is on the page as well, in the
 * cards under the shelf. Without 3D, only the title and a picture of the shelf stay.
 */
export function Bookshelf({
  books,
  still,
  children,
}: {
  books: Book[];
  /** The picture of the shelf, for until the 3D is ready. */
  still: ReactNode;
  /** The page's title and introduction. */
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Stage>(undefined);
  const openRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [front, setFront] = useState(0);
  const [reading, setReading] = useState<Reading>();
  const [away, setAway] = useState(false);
  const [live, setLive] = useState(false);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    stageRef.current ??= createStage({
      root,
      books,
      onLive: setLive,
      onFront: setFront,
      onReading: setReading,
      onAway: setAway,
    });
    const stage = stageRef.current;
    stage.start();
    void stage.load().then((loaded) => {
      if (!loaded) flatten(root, () => setFlat(true));
    });
    return () => stage.stop();
  }, [books]);

  const isOpen = !!reading;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const stage = stageRef.current;
      if (!stage || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest(typing)) return;
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (isOpen && e.key === "Escape") stage.putBack();
      else if (by && isOpen) stage.leaf(by);
      else if (by && stage.inReach) stage.go(stage.shown + by);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  // The keyboard's place goes along with the book: to the page buttons, and back to where it was opened.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (isOpen === wasOpen.current) return;
    wasOpen.current = isOpen;
    (isOpen ? nextRef : openRef).current?.focus({ preventScroll: true });
  }, [isOpen]);

  const book = books[front];
  const view = reading?.views[reading.view];
  const spread = view && books[reading.book].spreads[view.spread];
  const atEnd = !!reading && reading.view === reading.views.length - 1;

  return (
    <section
      aria-labelledby="page-title"
      className={styles.shelf}
      data-header="clear"
      data-flat={flat ? "" : undefined}
      suppressHydrationWarning // SettleHeight may have set data-flat already
      style={{ "--cloth": book.look.cloth, "--books": books.length } as CSSProperties}
    >
      <SettleHeight />
      <div
        ref={rootRef}
        className={styles.stage}
        data-live={live ? "" : undefined}
        data-reading={isOpen ? "" : undefined}
        data-away={away ? "" : undefined}
      >
        <div data-place="front" className={styles.front}>
          {still}
        </div>
        <div data-place="spread" className={styles.spread} />
        <canvas
          aria-hidden="true"
          onMouseDown={(e) => e.preventDefault()} // the keyboard's place stays where it is
          className={styles.canvas}
        />

        <div className={`site-wrap ${styles.layout}`} inert={isOpen}>
          <div className={styles.intro}>{children}</div>

          <ol aria-label="Books on the shelf" className={styles.list}>
            {books.map(({ slug, name, look }, i) => (
              <li key={slug}>
                <button
                  type="button"
                  aria-current={i === front ? "true" : undefined}
                  onClick={() => stageRef.current?.go(i)}
                  style={{ "--book-cloth": look.cloth } as CSSProperties}
                >
                  <span aria-hidden="true" className={styles.swatch} />
                  <span className={styles.name}>{name}</span>
                </button>
              </li>
            ))}
          </ol>

          <Note arrow="up-right" delay={1600} className={styles.note}>
            Go on, take one out
          </Note>

          <div className={styles.details}>
            <div key={book.slug} className={styles.about}>
              <h2 className="heading">{book.name}</h2>
              <p className={styles.kind}>{[book.kind, book.year].filter(Boolean).join(" · ")}</p>
              <p className={styles.goal}>{book.about}</p>
            </div>
            <div className={styles.actions}>
              <button
                ref={openRef}
                type="button"
                onClick={() => stageRef.current?.take()}
                className={buttonClass("primary")}
              >
                Open the book
              </button>
              {book.url ? (
                <TextLink href={book.url} target="_blank" rel="noreferrer">
                  Visit the site <ArrowUpRight />
                </TextLink>
              ) : (
                <TextLink href="/contact">
                  Start a project <ArrowRight />
                </TextLink>
              )}
              <TextLink href={book.page ?? "/services#estimate"} className={styles.more}>
                {book.page ? "See the project" : "Price it yourself"} <ArrowRight />
              </TextLink>
            </div>
          </div>
        </div>

        <div role="group" aria-label={`${book.name}, open`} inert={!isOpen} className={styles.reader}>
          <button type="button" onClick={() => stageRef.current?.putBack()} className={styles.close}>
            Close
          </button>
          <button
            type="button"
            aria-label="Previous page"
            disabled={!reading?.view}
            onClick={() => stageRef.current?.leaf(-1)}
            className={`${styles.turn} ${styles.back}`}
          >
            <ArrowRight className="size-5 rotate-180" />
          </button>
          <p className={styles.where}>
            {reading ? `${reading.view + 1} of ${reading.views.length}` : null}
            <span>{spread?.label}</span>
          </p>
          <button
            ref={nextRef}
            type="button"
            aria-label={atEnd ? "Close the book" : "Next page"}
            onClick={() => stageRef.current?.leaf(1)}
            className={`${styles.turn} ${styles.next}`}
          >
            <ArrowRight className="size-5" />
          </button>
          {book.url ? (
            <TextLink href={book.url} target="_blank" rel="noreferrer" className={styles.visit}>
              Visit the site <ArrowUpRight />
            </TextLink>
          ) : (
            <TextLink href="/contact" className={styles.visit}>
              Start a project <ArrowRight />
            </TextLink>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {spread?.text}
        </p>
      </div>
    </section>
  );
}
