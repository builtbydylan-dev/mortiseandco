import type { CSSProperties, ReactNode } from "react";

/*
 * Hand-drawn marks: a marker underline or a loose circle around a word, a handwritten note with
 * an arrow, and a round price sticker. Each mark draws itself in, either when the page loads
 * (`trigger="load"`, for page titles) or the first time it scrolls into view (`trigger="view"`,
 * see RevealObserver). With reduced motion, or without JavaScript, they are simply there.
 */

export type MarkKind = "underline" | "circle";
type Trigger = "load" | "view";

const n = (v: number) => v.toFixed(1);

/** A smooth curve through the points (Catmull-Rom, written as cubic Béziers). */
function curve(points: [number, number][]) {
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const [p1, p2] = [points[i], points[i + 1]];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d;
}

/**
 * One loose loop around a word, drawn the way a pen would: it starts at the upper left, goes all
 * the way round, and runs on past where it started. It is squarer than an ellipse (a superellipse),
 * so it clears the corners of a long word without reaching far into the words beside it.
 * The box is `width` × 100.
 */
function loop(width: number) {
  const [cx, cy, rx, ry] = [width / 2, 50, width / 2 - 4, 45];
  const bend = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72;
  const points: [number, number][] = [];
  const steps = 18;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const angle = ((200 + t * 392) * Math.PI) / 180; // a little more than one full turn
    const grow = 0.95 + t * 0.08; // ends a touch wider than it starts, so the ends don't meet
    points.push([cx + bend(Math.cos(angle)) * rx * grow, cy + bend(Math.sin(angle)) * ry * grow + t * 2]);
  }
  return curve(points);
}

/** A quick marker underline: one stroke across, then back a little lower. Box 200 × 24. */
const UNDERLINE = "M4 13 C 46 8, 120 5, 196 8 C 150 11, 96 14, 34 19";

/**
 * Draws a mark over its children. `chars` (the length of the text, worked out from string
 * children) keeps a circle's line the same weight on short and long words.
 */
export function Mark({
  kind,
  children,
  chars,
  trigger = "view",
  delay,
  className = "",
}: {
  kind: MarkKind;
  children: ReactNode;
  chars?: number;
  trigger?: Trigger;
  /** Milliseconds to wait before drawing. */
  delay?: number;
  /** The stroke color, e.g. "text-brass". */
  className?: string;
}) {
  const length = chars ?? (typeof children === "string" ? children.length : 6);
  // The circle's box is the word plus some room on every side; words average about half an em per letter.
  const width = kind === "circle" ? Math.round(((0.5 * length + 0.56) / 1.28) * 100) : 200;
  const style = delay !== undefined ? ({ "--mark-delay": `${delay}ms` } as CSSProperties) : undefined;
  return (
    <span
      className={`mark-host ${kind === "circle" ? "mark-host-circle" : ""}`}
      data-reveal={trigger === "view" ? "" : undefined}
    >
      {children}
      <svg
        aria-hidden="true"
        viewBox={kind === "circle" ? `0 0 ${width} 100` : "0 0 200 24"}
        preserveAspectRatio="none"
        className={`mark mark-${kind} mark-${trigger} ${className}`}
        style={style}
      >
        <path d={kind === "circle" ? loop(width) : UNDERLINE} pathLength={1} />
      </svg>
    </span>
  );
}

/** Hand-drawn arrows, box 90 × 60: a curve from the top left down to the bottom right, or a swoop to the right. */
const arrows = {
  curve: ["M5 6 C 30 2, 62 14, 78 48", "M64 41 C 69 45, 74 49, 79 52 C 80 46, 82 40, 85 35"],
  swoop: ["M4 28 C 22 44, 54 44, 84 24", "M71 22.5 Q 78 23, 84.5 24 Q 81 29, 79 35"],
};

function Arrow({ shape, className = "" }: { shape: keyof typeof arrows; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 90 60" className={`mark note-arrow ${className}`}>
      <path d={arrows[shape][0]} pathLength={1} />
      <path d={arrows[shape][1]} pathLength={1} />
    </svg>
  );
}

/**
 * A handwritten note with an arrow, like something scribbled in the margin. Notes repeat what the
 * page already says, so screen readers skip them.
 */
export function Note({
  children,
  trigger = "view",
  delay,
  arrow = "down-right",
  className = "",
}: {
  children: ReactNode;
  trigger?: Trigger;
  delay?: number;
  /** Which way the arrow points. */
  arrow?: "down-right" | "down-left" | "up-right" | "up-left" | "right";
  className?: string;
}) {
  const style = delay !== undefined ? ({ "--mark-delay": `${delay}ms` } as CSSProperties) : undefined;
  return (
    <span
      aria-hidden="true"
      className={`note note-${trigger} note-${arrow} ${className}`}
      data-reveal={trigger === "view" ? "" : undefined}
      style={style}
    >
      <span className="note-text">{children}</span>
      <Arrow shape={arrow === "right" ? "swoop" : "curve"} className={`mark-${trigger}`} />
    </span>
  );
}

/** A round sticker: "websites from $200". The same fact is in the text nearby, so it is hidden from screen readers. */
export function Sticker({
  top,
  value,
  className = "",
  style,
}: {
  top: string;
  value: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span aria-hidden="true" className={`sticker ${className}`} style={style}>
      <span className="font-hand text-[1.25em] leading-none">{top}</span>
      <span className="font-serif text-[2.35em] leading-[0.95] tracking-[-0.03em] text-honey">{value}</span>
    </span>
  );
}
