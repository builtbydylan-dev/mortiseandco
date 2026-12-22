"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { estimate } from "@/content/estimate";
import { bookingLink } from "@/lib/booking-link";
import { contactLink } from "@/lib/contact-link";
import { usd } from "@/lib/money";
import type { Rates } from "@/lib/rates";
import { Note } from "../marks";
import { ArrowRight, LogoMark, TextLink } from "../ui";
import styles from "./adding-machine.module.css";
import {
  afterOf,
  canHave,
  fromAddress,
  inWords,
  linesFor,
  MAX_PAGES,
  pagesOf,
  priceOf,
  START,
  toAddress,
  totalsInWords,
  totalsOf,
  withPages,
  type After,
  type Choice,
  type Line,
  type Site,
} from "./estimate";

/** What to pick on the contact form for each kind of site. */
const needs: Record<Site, string> = { "one-page": "one-page-site", full: "new-site", existing: "existing-site" };

const short = (text: string) => text.replace(" a month", "/mo");

/**
 * The adding machine at the top of the Services page. Its keys are what we make: press them, and it
 * prints a list and adds up where the project starts. The list goes along to the booking page or the
 * contact form, and stays in the page's address (/services?pages=7&extras=branding).
 */
export function AddingMachine({ rates }: { rates: Rates }) {
  const [choice, setChoice] = useState(START);
  /** The lines in the order they were printed. */
  const [printed, setPrinted] = useState(["site"]);
  /** Counts key presses, to pull the handle. */
  const [pulls, setPulls] = useState(0);
  const [copied, setCopied] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);

  const lines = linesFor(choice, rates);
  const totals = totalsOf(lines);
  const after = afterOf(choice);
  const pages = pagesOf(choice);
  const words = inWords(lines);
  const message = { href: contactLink(words, needs[choice.site]), label: "Send us this list" };
  const booking = { href: bookingLink(words), label: "Take this list to a free intro call" };
  // A site we haven't seen yet starts with a message, because we need its address first.
  const [first, second] = !booking.href
    ? [message]
    : choice.site === "existing"
      ? [message, booking]
      : [booking, message];

  const press = (next: Choice) => {
    const on = linesFor(next, rates).flatMap((line) => (line.on ? line.id : []));
    setPrinted((before) => [...before.filter((id) => on.includes(id)), ...on.filter((id) => !before.includes(id))]);
    setChoice(next);
    setPulls((n) => n + 1);
    setCopied(false);
  };

  // A list that came with the link.
  useEffect(() => {
    const given = fromAddress(window.location.search);
    if (!given) return;
    /* eslint-disable react-hooks/set-state-in-effect -- the page is the same for everyone until it's opened */
    setChoice(given);
    setPrinted(linesFor(given, rates).flatMap((line) => (line.on ? line.id : [])));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [rates]);

  useEffect(() => {
    if (!pulls) return;
    const timer = setTimeout(
      () => window.history.replaceState(null, "", window.location.pathname + toAddress(choice)),
      400,
    );
    return () => clearTimeout(timer);
  }, [choice, pulls]);

  const clear = () => {
    tearOff(sheet.current);
    press(START);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        window.location.origin + window.location.pathname + toAddress(choice) + "#estimate",
      );
      setCopied(true);
    } catch {
      // Not allowed to copy: the same link is in the address bar.
    }
  };

  const from = (amount: number) => `from ${usd(amount)}`;
  return (
    <div className={styles.set}>
      <div id="estimate" role="group" aria-label="Work out your price" className={styles.machine}>
        <Note delay={900} className={styles.note}>
          Go on, press a few keys
        </Note>

        <span aria-hidden="true" data-turned={pulls % 2 ? "" : undefined} className={styles.roller} />
        <div className={styles.feed}>
          <div ref={sheet} className={styles.sheet}>
            <div className={styles.paper}>
              <p className={styles.head}>
                <LogoMark className="size-5" /> Your list
              </p>
              <ul>
                {lines.map((line) => (
                  <PrintedLine key={line.id} line={line} order={printed.indexOf(line.id)} />
                ))}
              </ul>
            </div>
          </div>
        </div>

        <span key={pulls} aria-hidden="true" data-pulled={pulls ? "" : undefined} className={styles.handle}>
          <i />
        </span>

        <div className={styles.body}>
          <span aria-hidden="true" className={styles.bar} />

          <div aria-hidden="true" className={styles.display}>
            <div className={styles.window}>
              <span className={styles.engraved}>To start</span>
              <Drums value={totals.start} digits={4} from={totals.from} />
              <em data-off={!totals.quotes ? "" : undefined}>
                {!totals.start ? "We’ll quote it" : totals.quotes > 1 ? `+ ${totals.quotes} quotes` : "+ a quote"}
              </em>
            </div>
            <div className={styles.window}>
              <span className={styles.engraved}>Each month</span>
              <Drums value={totals.month} digits={2} />
            </div>
          </div>
          <p role="status" className="sr-only">
            {totalsInWords(totals)}
          </p>

          <Row label="Website" role="radiogroup">
            {(Object.keys(estimate.sites) as Site[]).map((site) => (
              <Key
                key={site}
                type="radio"
                name="site"
                checked={choice.site === site}
                onChange={() => press({ ...choice, site })}
                price={{ "one-page": usd(rates.onePage), full: from(rates.full), existing: "quoted" }[site]}
              >
                {estimate.sites[site].key}
              </Key>
            ))}
          </Row>

          <Row label="Pages" role="group" columns="stepper">
            <button
              type="button"
              aria-label="One page less"
              disabled={choice.site === "existing" || pages < 2}
              className={styles.cap}
              onClick={() => press(withPages(choice, pages - 1))}
            >
              <span aria-hidden="true">−</span>
            </button>
            <output aria-label="Pages" className={styles.count}>
              {choice.site === "existing" ? "–" : pages}
            </output>
            <button
              type="button"
              aria-label="One page more"
              disabled={choice.site === "existing" || pages >= MAX_PAGES}
              className={styles.cap}
              onClick={() => press(withPages(choice, pages + 1))}
            >
              <span aria-hidden="true">+</span>
            </button>
            <p className={styles.engraved}>
              <span>Pages. </span>
              {rates.pagesIncluded} included, then {usd(rates.extraPage)} each
            </p>
          </Row>

          <Row label="Extras" role="group">
            {estimate.extras.map(({ id, key }) => (
              <Key
                key={id}
                type="checkbox"
                checked={choice.extras.includes(id)}
                onChange={(on) =>
                  press({ ...choice, extras: on ? [...choice.extras, id] : choice.extras.filter((e) => e !== id) })
                }
                price={id === "branding" ? from(rates.logo) : "quoted"}
              >
                {key}
              </Key>
            ))}
          </Row>

          <Row label="After launch" role="radiogroup">
            {(Object.keys(estimate.after) as After[]).map((plan) => (
              <Key
                key={plan}
                type="radio"
                name="after"
                checked={after === plan}
                disabled={!canHave(choice.site, plan)}
                onChange={() => press({ ...choice, after: plan })}
                price={
                  { none: "no plan", hosting: `${usd(rates.onePageCare)}/mo`, care: `${usd(rates.care)}/mo` }[plan]
                }
              >
                {estimate.after[plan].key}
              </Key>
            ))}
          </Row>

          <div className={styles.total}>
            <button type="button" className={styles.cap} data-color="rose" onClick={clear}>
              Clear
            </button>
            <TextLink href={first.href} className={`${styles.cap} ${styles.go}`}>
              {first.label} <ArrowRight />
            </TextLink>
          </div>
        </div>
      </div>

      <p className={styles.under}>
        Starting prices, not a bill. You’ll get a written quote after the call.
        <span>
          {second ? (
            <TextLink href={second.href}>
              {second === message ? "Send it as a message" : "Book a free intro call"}
            </TextLink>
          ) : null}
          <button type="button" onClick={copy}>
            {copied ? "Link copied" : "Copy a link to it"}
          </button>
        </span>
      </p>
    </div>
  );
}

function PrintedLine({ line, order }: { line: Line; order: number }) {
  return (
    <li data-on={line.on ? "" : undefined} style={{ order: line.on ? order : undefined }} className={styles.line}>
      <div>
        <p key={line.text}>
          <span>{line.text}</span>
          <b>{short(priceOf(line))}</b>
        </p>
        {line.detail ? <small key={line.detail}>{line.detail}</small> : null}
      </div>
    </li>
  );
}

/** A row of keys in their bed, with its name engraved beside it. */
function Row({
  label,
  role,
  columns,
  children,
}: {
  label: string;
  role: "group" | "radiogroup";
  columns?: "stepper";
  children: ReactNode;
}) {
  return (
    <div role={role} aria-label={label} className={styles.row}>
      <span aria-hidden="true" className={styles.engraved}>
        {label}
      </span>
      <div className={styles.keys} data-columns={columns}>
        {children}
      </div>
    </div>
  );
}

function Key({
  type,
  name,
  checked,
  disabled,
  onChange,
  price,
  children,
}: {
  type: "radio" | "checkbox";
  name?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (on: boolean) => void;
  price: string;
  children: ReactNode;
}) {
  return (
    <label className={styles.key}>
      <input
        type={type}
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      <span className={styles.cap}>
        <b>{children}</b> <small>{short(price)}</small>
      </span>
    </label>
  );
}

/** Clear tears the list off: a copy of the paper comes away, and the machine starts a fresh one behind it. */
function tearOff(sheet: HTMLElement | null) {
  if (!sheet || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const copy = sheet.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.ariaHidden = "true";
  copy.dataset.torn = "";
  sheet.after(copy);
  copy.animate(
    [
      { transform: "none", easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" },
      { transform: "translateY(-105%) rotate(-5deg)", opacity: 1, offset: 0.7, easing: "ease-out" },
      { transform: "translateY(-140%) rotate(-9deg)", opacity: 0 },
    ],
    { duration: 600 },
  ).onfinish = () => copy.remove();
}

/** Number wheels, like an old counter: each one rolls to its digit. They're blank where there's no number. */
function Drums({ value, digits, from }: { value: number; digits: number; from?: boolean }) {
  const shown = value ? String(value).padStart(digits) : " ".repeat(digits);
  return (
    <span className={styles.wheels}>
      <small data-off={!value || !from ? "" : undefined}>from</small>
      <span className={styles.sign}>$</span>
      {[...shown].map((digit, i) => (
        <span key={i} className={styles.wheel}>
          <span style={{ "--n": digit === " " ? 0 : Number(digit) + 1, "--i": digits - i } as CSSProperties}>
            {[" ", ..."0123456789"].map((d) => (
              <i key={d}>{d}</i>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
