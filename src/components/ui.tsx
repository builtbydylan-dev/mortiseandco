import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, ReactNode, SVGProps } from "react";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition-[background-color,border-color,box-shadow,color,transform] duration-200 active:translate-y-px";

const buttonVariants = {
  /** Walnut, for the light page. */
  primary:
    "bg-accent px-6 py-3 text-accent-ink shadow-[inset_0_1px_0_rgb(255_255_255_/_0.14),0_10px_24px_-12px_rgb(58_37_24_/_0.75)] hover:bg-accent-hover",
  secondary: "border border-fg/15 bg-surface/70 px-6 py-3 text-fg hover:border-fg/35 hover:bg-surface",
  /** Honey, for dark sections. */
  light: "bg-honey px-6 py-3 text-ink shadow-[inset_0_1px_0_rgb(255_255_255_/_0.5)] hover:bg-honey-hover",
  ghost: "border border-cream/30 px-6 py-3 text-cream hover:border-cream/70 hover:bg-cream/5",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

export function buttonClass(variant: ButtonVariant = "primary", extra = "") {
  return `${buttonBase} ${buttonVariants[variant]} ${extra}`;
}

/** Links to pages on this site (paths starting with "/") use client-side navigation. */
function SmartLink({ href = "", ...props }: ComponentProps<"a">) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  return <a href={href} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"a"> & { variant?: ButtonVariant }) {
  return <SmartLink className={buttonClass(variant, className)} {...props} />;
}

const textLinkTones = {
  light: "text-walnut decoration-brass/50 hover:decoration-brass",
  dark: "text-honey decoration-honey/40 hover:decoration-honey",
} as const;

/** An underlined text link with an arrow, e.g. "All services →". */
export function TextLink({
  tone = "light",
  className = "",
  ...props
}: ComponentProps<"a"> & { tone?: keyof typeof textLinkTones }) {
  return (
    <SmartLink
      className={`inline-flex items-center gap-2 font-semibold underline underline-offset-[6px] transition-colors ${textLinkTones[tone]} ${className}`}
      {...props}
    />
  );
}

/* ---------- brand ---------- */

const POST = "M10 10H34V24H26V40H34V54H10Z";
const TENON = "M40 18H58V46H40V38H29V26H40Z";

/**
 * The Mortise & Co. mark: a post with a slot, and a brass piece that fits into it.
 * With an `id` it is drawn with soft gradients (`id` keeps them unique on the page);
 * without one it is flat, for small sizes. `tone="dark"` is for dark backgrounds.
 * `animate` slides the brass piece home on load.
 */
export function LogoMark({
  id,
  tone = "light",
  animate = false,
  className = "size-9",
}: {
  id?: string;
  tone?: "light" | "dark";
  animate?: boolean;
  className?: string;
}) {
  if (!id) {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <path d={POST} fill={tone === "light" ? "#5b3a26" : "#f5efe4"} />
        <path d={TENON} fill={tone === "light" ? "#b0843a" : "#e2be74"} />
      </svg>
    );
  }

  const post = tone === "light" ? ["#8a5a3a", "#5b3a26", "#3f2819"] : ["#fbf6ec", "#efe4d0", "#d6c4a6"];
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`${animate ? "joint-animate" : ""} ${className}`}
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id={`${id}-post`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={post[0]} />
          <stop offset="0.55" stopColor={post[1]} />
          <stop offset="1" stopColor={post[2]} />
        </linearGradient>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#f0d28e" />
          <stop offset="0.45" stopColor="#c99a4a" />
          <stop offset="1" stopColor="#8a6528" />
        </linearGradient>
      </defs>
      <path d={POST} fill={`url(#${id}-post)`} />
      <path className="joint-tenon" d={TENON} fill={`url(#${id}-brass)`} />
      <path className="joint-tenon" d="M40 18H58V19.5H40Z" fill="#ffffff" fillOpacity="0.35" />
    </svg>
  );
}

/** "Mortise & Co." set in Fraunces with a brass italic ampersand. */
export function Wordmark({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <span
      className={`font-serif font-medium tracking-[-0.015em] ${tone === "light" ? "text-walnut" : "text-cream"} ${className}`}
    >
      Mortise{" "}
      <span className={`font-normal italic ${tone === "light" ? "brass-text-deep" : "brass-text"}`}>&amp;</span> Co.
    </span>
  );
}

/**
 * A round badge: the mark in the middle, the name running around the edge (slowly turning).
 * `className` must position it (relative or absolute), since the mark is centered inside.
 */
export function Seal({ id, className = "relative size-32" }: { id: string; className?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <svg viewBox="0 0 120 120" className="seal-spin absolute inset-0 size-full">
        <defs>
          <path id={`${id}-ring`} d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0" />
        </defs>
        <circle cx="60" cy="60" r="59" fill="#1c1510" />
        <circle cx="60" cy="60" r="55.5" fill="none" stroke="#b0843a" strokeOpacity="0.6" strokeWidth="0.75" />
        <circle cx="60" cy="60" r="33" fill="none" stroke="#b0843a" strokeOpacity="0.35" strokeWidth="0.75" />
        <text className="font-sans" fill="#f5efe4" fontSize="9.5" fontWeight="600">
          <textPath href={`#${id}-ring`} textLength="281" lengthAdjust="spacing">
            MORTISE &amp; CO. · WEBSITES BUILT RIGHT ·{" "}
          </textPath>
        </text>
      </svg>
      <LogoMark
        id={`${id}-mark`}
        tone="dark"
        className="absolute top-1/2 left-1/2 size-[36%] -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}

/** A word or two picked out in a honey box. Inside a section heading it sweeps in on scroll. */
export function Mark({ children }: { children: ReactNode }) {
  return <span className="mark">{children}</span>;
}

/** The small label above each section heading, led by the mark. */
export function SectionLabel({
  label,
  tone = "light",
  as: Tag = "p",
  id,
}: {
  label: string;
  tone?: "light" | "dark";
  as?: "p" | "h2";
  id?: string;
}) {
  return (
    <Tag
      id={id}
      className={`flex items-center gap-2.5 text-[13px] font-semibold tracking-[0.16em] uppercase ${
        tone === "light" ? "text-brass-deep" : "text-brass-light"
      }`}
    >
      <LogoMark tone={tone} className="size-4 shrink-0" />
      {label}
    </Tag>
  );
}

/* ---------- icons (24px stroke icons) ---------- */

function Icon({ children, className = "size-5", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

export const ArrowRight = (p: SVGProps<SVGSVGElement>) => (
  <Icon className="size-4" {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
export const ArrowUpRight = (p: SVGProps<SVGSVGElement>) => (
  <Icon className="size-4" {...p}>
    <path d="M7 17L17 7M8 7h9v9" />
  </Icon>
);
export const Check = (p: SVGProps<SVGSVGElement>) => (
  <Icon className="size-4" strokeWidth={2.4} {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Icon>
);
export const Cross = (p: SVGProps<SVGSVGElement>) => (
  <Icon className="size-4" strokeWidth={2.2} {...p}>
    <path d="M7 7l10 10M17 7L7 17" />
  </Icon>
);
export const Plus = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
export const Browser = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <path d="M3 9h18M7 6.5h.01M10 6.5h.01" />
  </Icon>
);
export const Shield = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
    <path d="M9 12l2 2 4-4" />
  </Icon>
);
export const CardIcon = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <circle cx="8.5" cy="11" r="2" />
    <path d="M6 15.5c.6-1.2 1.5-1.8 2.5-1.8s1.9.6 2.5 1.8M14 10h4M14 13.5h3" />
  </Icon>
);
export const Palette = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M12 3a9 9 0 100 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 005-5C21 6.6 17 3 12 3z" />
    <circle cx="7.5" cy="11" r="1" fill="currentColor" />
    <circle cx="10" cy="7" r="1" fill="currentColor" />
    <circle cx="15" cy="7" r="1" fill="currentColor" />
  </Icon>
);
export const Mail = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M4 7l8 6 8-6" />
  </Icon>
);
export const Bolt = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z" />
  </Icon>
);
export const Chat = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M20 15a2 2 0 01-2 2H8l-4 4V6a2 2 0 012-2h12a2 2 0 012 2v9z" />
  </Icon>
);
export const Key = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <circle cx="8" cy="15" r="4" />
    <path d="M10.8 12.2L20 3M16 7l3 3M14 9l2 2" />
  </Icon>
);
export const Handshake = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
    <path d="M16 11.5l1.5 1.5 3-3" />
  </Icon>
);
export const Instagram = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="3.8" />
    <path d="M17 7h.01" />
  </Icon>
);

/* ---------- frames for showing work ---------- */

/** A light browser window around a website screenshot. */
export function BrowserFrame({
  url,
  children,
  className = "",
}: {
  url?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-line bg-surface shadow-[0_30px_60px_-28px_rgb(28_21_16_/_0.5),0_2px_6px_rgb(28_21_16_/_0.06)] ${className}`}
    >
      <div className="flex items-center gap-2 border-b border-line bg-raised/70 px-3 py-2">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full bg-line-strong" />
          <span className="size-2 rounded-full bg-line-strong" />
          <span className="size-2 rounded-full bg-line-strong" />
        </div>
        {url ? (
          <p className="mx-auto truncate rounded-md bg-surface px-3 py-0.5 text-[10px] text-faint sm:text-[11px]">{url}</p>
        ) : null}
        <span className="w-7" aria-hidden="true" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

/** A phone with a website on its screen. Screenshots are 1:2 (390×780 at 2x). */
export function PhoneFrame({
  src,
  alt = "",
  sizes,
  className = "",
}: {
  src: string;
  alt?: string;
  sizes: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[17%/8.5%] bg-ink p-[3.6%] shadow-[0_30px_60px_-22px_rgb(0_0_0_/_0.6),0_0_0_1px_rgb(255_255_255_/_0.14),inset_0_0_0_1px_rgb(255_255_255_/_0.1)] ${className}`}
    >
      <div className="relative aspect-[1/2] overflow-hidden rounded-[13%/6.5%] bg-raised">
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
        <span aria-hidden="true" className="absolute top-[2.2%] left-1/2 h-[3.4%] w-[30%] -translate-x-1/2 rounded-full bg-ink" />
      </div>
    </div>
  );
}

/* ---------- layout ---------- */

/** A page section: label, heading (with an optional highlight), intro, then content. */
export function Section({
  id,
  label,
  title,
  intro,
  children,
  tone = "plain",
  aside,
}: {
  id: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  tone?: "plain" | "cream" | "dark";
  /** Optional element shown to the right of the heading on wide screens (a link or button). */
  aside?: ReactNode;
}) {
  const dark = tone === "dark";
  const shell = dark ? "dark-section" : tone === "cream" ? "bg-raised" : undefined;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={shell} data-header={dark ? "dark" : undefined}>
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28 lg:py-32">
        <div className="reveal flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel label={label} tone={dark ? "dark" : "light"} />
            <h2
              id={`${id}-title`}
              className={`mark-scope mt-5 max-w-3xl text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance ${
                dark ? "text-cream" : ""
              }`}
            >
              {title}
            </h2>
            {intro ? (
              <p className={`mt-5 max-w-2xl text-lg leading-relaxed ${dark ? "text-cream-muted" : "text-muted"}`}>{intro}</p>
            ) : null}
          </div>
          {aside ? <div className="shrink-0">{aside}</div> : null}
        </div>
        <div className="reveal mt-12 sm:mt-16">{children}</div>
      </div>
    </section>
  );
}
