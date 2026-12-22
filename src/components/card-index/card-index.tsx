"use client";

import Image from "next/image";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { bookingHref, site } from "@/content/site";
import { contactLink } from "@/lib/contact-link";
import { fullSite, usd } from "@/lib/money";
import type { Rates } from "@/lib/rates";
import { ArrowRight, ArrowUpRight, TextLink } from "../ui";
import styles from "./card-index.module.css";
import type { CardLine, IndexCard } from "./cards";
import { kinds, type Kind } from "./kinds";
import { createSearch, pagesAskedFor, type Found } from "./search";
import { shuffle, type Places } from "./shuffle";

/** How many cards show at once: the one in front and the ones peeking out behind it. */
const SHOWN = 7;

/** Asked for show, one at a time. The page opens with the first one, answer and all. */
const examples = [
  "how much for 7 pages?",
  "how long until it’s live?",
  "do you build sites for churches?",
  "can you fix my old site?",
  "will people find me on Google?",
  "sermon videos",
  "who owns the website?",
];

/** Where the cards glide to their new places. Elsewhere they are just there, so nothing changes by itself. */
const wide = "(width >= 1024px) and (prefers-reduced-motion: no-preference)";

/**
 * The FAQ page's search: a stack of index cards with everything the site can answer. The card that fits
 * best comes to the front while you type, with your words lit up, and the next best peek out behind it.
 * It opens with an example, and on wide screens it types one more by itself to show how it works. Without
 * JavaScript only the title is shown, above the plain list of questions further down the page.
 */
export function CardIndex({
  cards,
  rates,
  children,
}: {
  cards: IndexCard[];
  rates: Rates;
  /** The breadcrumbs and the page title. */
  children: ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const deckRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [example, setExample] = useState<{ n: number; letters: number } | undefined>({
    n: 0,
    letters: examples[0].length,
  });
  const [chosen, setChosen] = useState<Kind | "all">("all");
  /** How many cards have been flipped to the back, for the search it was counted in. */
  const [flipped, setFlipped] = useState({ search: "", count: 0 });

  const asked = query || (example ? examples[example.n].slice(0, example.letters) : "");
  const find = useMemo(() => createSearch(cards), [cards]);
  const found = useMemo(() => find(asked), [find, asked]);

  const pages = pagesAskedFor(asked);
  const matches = pages ? [pagesCard(pages, rates), ...found.cards] : found.cards;
  const count = (kind: Kind) => matches.filter((c) => c.kind === kind).length;
  const kind = chosen !== "all" && count(chosen) ? chosen : "all";
  const shown = matches.length ? matches.filter((c) => kind === "all" || c.kind === kind) : [blankCard(asked)];

  // The cards that are made for a question stay around after it, so that they can be put away like the others.
  const made = shown.find((c) => !cards.includes(c));
  const [spares, setSpares] = useState(made ? [made] : []);
  if (made && spares.find((c) => c.id === made.id)?.title !== made.title)
    setSpares(
      spares.some((c) => c.id === made.id) ? spares.map((c) => (c.id === made.id ? made : c)) : [...spares, made],
    );

  const search = `${kind} ${asked}`;
  const turned = flipped.search === search ? flipped.count : 0;
  const front = shown[((turned % shown.length) + shown.length) % shown.length];
  const flip = (by: number) => setFlipped({ search, count: turned + by });
  /** The cards that are on show. 0 is the front. */
  const places: Places = new Map();
  shown.forEach((card, i) => {
    const place = (((i - turned) % shown.length) + shown.length) % shown.length;
    if (place < SHOWN) places.set(card.id, place);
  });
  const lastPlaces = useRef(places);
  useLayoutEffect(() => {
    if (deckRef.current && window.matchMedia(wide).matches) shuffle(deckRef.current, lastPlaces.current, places);
    lastPlaces.current = places;
  });

  // A search that came with the link: /faq?q=domain
  useEffect(() => {
    const given = new URLSearchParams(window.location.search).get("q");
    if (!given) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the page is the same for everyone until it's opened
    setQuery(given.slice(0, 80));
    setExample(undefined);
  }, []);

  // One more example types itself, soon after the mouse first moves. Not if they're already busy with the cards.
  const busy = useRef(false);
  useEffect(() => {
    if (busy.current || window.location.search || !window.matchMedia(wide).matches) return;
    let timer = 0;
    const greet = () => {
      timer = window.setTimeout(() => {
        if (busy.current || deckRef.current?.matches(":hover")) return;
        busy.current = true;
        setExample({ n: 1, letters: 0 });
      }, 900);
    };
    window.addEventListener("pointermove", greet, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointermove", greet);
      window.clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    if (!example || example.letters >= examples[example.n].length) return;
    const timer = setTimeout(() => setExample({ ...example, letters: example.letters + 1 }), 55);
    return () => clearTimeout(timer);
  }, [example]);

  // Once they stop typing: read out the answer, and keep the search in the address so it can be shared.
  const [said, setSaid] = useState("");
  const answer = query || turned ? `Card ${shown.indexOf(front) + 1} of ${shown.length}. ${front.title}` : "";
  useEffect(() => {
    const timer = setTimeout(() => {
      setSaid(answer);
      const search = query.trim() && `?q=${encodeURIComponent(query.trim())}`;
      if (window.location.search !== search) window.history.replaceState(null, "", search || window.location.pathname);
    }, 600);
    return () => clearTimeout(timer);
  }, [query, answer]);

  // "/" goes to the search from anywhere on the page.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (
        e.key !== "/" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        (e.target as Element).closest("input, textarea, select")
      )
        return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    flip(e.key === "ArrowDown" ? 1 : -1);
  };

  const tryExample = () => {
    const n = example ? (example.n + 1) % examples.length : 0;
    setQuery("");
    setExample({ n, letters: window.matchMedia(wide).matches ? 1 : examples[n].length });
  };

  const all = [...cards, ...spares.map((c) => (c.id === made?.id ? made : c))];
  return (
    <section
      aria-labelledby="page-title"
      className={styles.index}
      onPointerDown={() => (busy.current = true)}
      onFocus={() => (busy.current = true)}
    >
      <div className={styles.ask}>
        {children}

        <form
          ref={formRef}
          role="search"
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            inputRef.current?.blur(); // puts a phone's keyboard away
            deckRef.current?.scrollIntoView({ block: "nearest" });
          }}
        >
          <label htmlFor="ask" className="sr-only">
            Search our answers
          </label>
          <div className={styles.field} data-asked={asked ? "" : undefined}>
            <input
              ref={inputRef}
              id="ask"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={80}
              value={query}
              placeholder={example ? examples[example.n].slice(0, example.letters) : "Ask, or type a word"}
              className={styles.input}
              onChange={(e) => {
                setExample(undefined);
                setQuery(e.target.value);
              }}
              onFocus={() => {
                setExample(undefined);
                // Makes room for the answer above a phone's keyboard.
                if (window.innerWidth < 700) formRef.current?.scrollIntoView();
              }}
              onKeyDown={onKeyDown}
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear the search"
                className={styles.clear}
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                </svg>
              </button>
            ) : null}
            <button type="submit" aria-label="Search" className={styles.go}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5L21 21" />
              </svg>
            </button>
          </div>
        </form>

        <p className={styles.hint}>
          Ask it your own way.{" "}
          <button type="button" onClick={tryExample}>
            Show me {example ? "another" : "an"} example
          </button>
        </p>

        <div role="group" aria-label="Kind of card" className={styles.kinds}>
          {[{ id: "all" as const, label: "Everything" }, ...kinds].map(({ id, label }) => {
            const n = id === "all" ? matches.length : count(id);
            return (
              <button key={id} type="button" aria-pressed={kind === id} disabled={!n} onClick={() => setChosen(id)}>
                {label} <span>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.stand}>
        <div className={styles.pile}>
          {/* The rest of the index, standing in the shade behind the cards that match. */}
          <div aria-hidden="true" className={styles.rest}>
            {Array.from({ length: SHOWN - 1 }, (_, i) => (
              <i key={i} style={{ "--p": i + 1 } as CSSProperties} />
            ))}
          </div>
          <ul ref={deckRef} aria-label="Answers" className={styles.deck}>
            {all.map((card) => {
              const place = places.get(card.id) ?? -1;
              return (
                <CardView
                  key={card.id}
                  card={card}
                  place={place}
                  lit={asked ? found.lit : undefined}
                  onPull={() => flip(place)}
                />
              );
            })}
          </ul>
        </div>
        <div className={styles.flip}>
          <p>
            Card {shown.indexOf(front) + 1} of {shown.length}
          </p>
          <button type="button" aria-label="Previous card" disabled={shown.length < 2} onClick={() => flip(-1)}>
            <ArrowRight className="size-5 rotate-180" />
          </button>
          <button type="button" aria-label="Next card" disabled={shown.length < 2} onClick={() => flip(1)}>
            <ArrowRight className="size-5" />
          </button>
        </div>
        <p role="status" className="sr-only">
          {said}
        </p>
      </div>
    </section>
  );
}

function CardView({
  card,
  place,
  lit,
  onPull,
}: {
  card: IndexCard;
  place: number;
  lit?: Found["lit"];
  /** Brings it to the front. */
  onPull: () => void;
}) {
  const front = place === 0;
  return (
    <li
      className={styles.card}
      data-card={card.id}
      data-place={front ? "front" : place > 0 ? "behind" : "away"}
      data-blank={card.id === "blank" ? "" : undefined}
      style={{ "--p": Math.max(place, 0) } as CSSProperties}
    >
      <div className={styles.tab}>
        <span>{card.tab}</span>
      </div>
      <h2 className={styles.title}>
        <Lit text={card.title} lit={lit} />
      </h2>
      <div className={styles.body} inert={!front}>
        {card.price ? <Price text={card.price} /> : null}
        {card.image && place >= 0 ? (
          <div className={styles.image} data-shape={card.image.shape}>
            <Image
              src={card.image.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 260px, 90vw"
              className="object-cover object-top"
            />
          </div>
        ) : null}
        {card.text ? (
          <p>
            <Lit text={card.text} lit={lit} />
          </p>
        ) : null}
        {card.lines ? (
          <ul>
            {card.lines.map((line) => (
              <Line key={line.text} line={line} lit={lit} />
            ))}
          </ul>
        ) : null}
        {card.links ? (
          <p className={styles.links}>
            {card.links.map(({ label, href }) =>
              href.startsWith("http") ? (
                <TextLink key={href} href={href} target="_blank" rel="noopener">
                  {label} <ArrowUpRight />
                </TextLink>
              ) : (
                <TextLink key={href} href={href}>
                  {label} <ArrowRight />
                </TextLink>
              ),
            )}
          </p>
        ) : null}
      </div>
      {place > 0 ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Bring “${card.title}” to the front`}
          className={styles.pull}
          onClick={onPull}
        />
      ) : null}
    </li>
  );
}

function Line({ line, lit }: { line: CardLine; lit?: Found["lit"] }) {
  return (
    <li>
      <span>
        {line.strong ? (
          <b className={line.strong === "You" ? styles.you : undefined}>
            <Lit text={line.strong} lit={lit} />{" "}
          </b>
        ) : null}
        <Lit text={line.text} lit={lit} />
      </span>
      {line.note ? (
        <span className={styles.note}>
          <Lit text={line.note} lit={lit} />
        </span>
      ) : null}
    </li>
  );
}

/** "from $500", "$75/mo" or "custom quote", set large. */
function Price({ text }: { text: string }) {
  const [, from, amount, unit] = /^(from )?(\$[\d,]+)?(.*)$/.exec(text) ?? [];
  if (!amount) return <p className={styles.price}>Custom quote</p>;
  return (
    <p className={styles.price}>
      {from ? <small>from</small> : null} {amount}{" "}
      {unit ? <small>{unit === "/mo" ? "a month" : unit.trim()}</small> : null}
    </p>
  );
}

/** Text with the words that were searched for lit up, as far as they've been typed. */
function Lit({ text, lit }: { text: string; lit?: Found["lit"] }) {
  if (!lit) return text;
  return text.split(/([\p{L}\p{N}]+)/u).map((part, i) => {
    const letters = i % 2 ? lit(part) : 0;
    if (!letters) return part;
    return (
      <span key={i}>
        <mark>{part.slice(0, letters)}</mark>
        {part.slice(letters)}
      </span>
    );
  });
}

/** Worked out on the spot: what a site with this many pages starts at. */
function pagesCard(pages: number, rates: Rates): IndexCard {
  const more = pages - rates.pagesIncluded;
  const links = [
    { label: "Work out your price", href: `/services?pages=${pages}#estimate` },
    { label: "Book a free intro call", href: bookingHref || "/contact" },
  ];
  if (pages === 1)
    return {
      id: "pages",
      kind: "prices",
      tab: "Worked out for you",
      title: "A one-page website",
      price: usd(rates.onePage),
      text: `Plus ${usd(rates.onePageCare)} a month for hosting and small updates, like new hours or prices.`,
      links,
    };
  return {
    id: "pages",
    kind: "prices",
    tab: "Worked out for you",
    title: `A website with ${pages} pages`,
    price: `from ${usd(fullSite(rates, pages))}`,
    text:
      more > 0
        ? `Full websites start at ${usd(rates.full)} with ${rates.pagesIncluded} pages. ${
            more === 1
              ? `One more page is ${usd(rates.extraPage)}.`
              : `The other ${more} are ${usd(rates.extraPage)} each.`
          }`
        : `Full websites start at ${usd(rates.full)} for up to ${rates.pagesIncluded} pages, so there’s room for ${
            more ? "a few more" : "all of them"
          }.`,
    links,
  };
}

/** For a question we don't have an answer to yet. */
function blankCard(question: string): IndexCard {
  return {
    id: "blank",
    kind: "questions",
    tab: "A new one",
    title: question,
    text: `We don’t have a card for that yet. Send us your question and we’ll answer it ${site.replyTime}.`,
    links: [{ label: "Send this question", href: contactLink(question) }],
  };
}
