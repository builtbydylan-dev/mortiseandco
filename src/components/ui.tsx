import Image from "next/image";
import { Fragment, type ComponentProps, type CSSProperties, type ReactNode, type SVGProps } from "react";
import { Mark, type MarkKind } from "./marks";
import { NavLink } from "./nav-link";

const buttonBase =
  "inline-flex items-center justify-center gap-2.5 rounded-md leading-none font-semibold transition-[color,background-color,border-color,box-shadow,translate] duration-200";

/** Solid buttons sit on a brass edge: they lift a little on hover and press in when clicked. */
const press =
  "shadow-[3px_3px_0_0_var(--color-brass)] hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_0_var(--color-brass)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_0_var(--color-brass)]";

const buttonSizes = {
  md: "px-5 py-3.5 text-[15px]",
  sm: "px-4 py-2.5 text-[14px]",
} as const;

const buttonVariants = {
  /** Walnut, for light backgrounds. */
  primary: `bg-walnut text-cream hover:bg-accent-hover ${press}`,
  /** An outline, for a second choice on light backgrounds. */
  secondary: "border border-fg/25 text-fg hover:border-fg hover:bg-fg hover:text-bg",
  /** Honey, for dark backgrounds. */
  light: `bg-honey text-ink hover:bg-honey-hover ${press}`,
  /** An outline, for a second choice on dark backgrounds. */
  ghost: "border border-cream/35 text-cream hover:border-cream hover:bg-cream hover:text-ink",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

export function buttonClass(variant: ButtonVariant = "primary", extra = "", size: keyof typeof buttonSizes = "md") {
  return `${buttonBase} ${buttonSizes[size]} ${buttonVariants[variant]} ${extra}`;
}

/** Links to pages on this site (paths starting with "/") use client-side navigation. */
function SmartLink({ href = "", ...props }: ComponentProps<"a">) {
  if (href.startsWith("/")) return <NavLink href={href} {...props} />;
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
  light: "text-walnut decoration-walnut/35 hover:decoration-walnut",
  dark: "text-honey decoration-honey/40 hover:decoration-honey",
} as const;

export function textLinkClass(tone: keyof typeof textLinkTones = "light", extra = "") {
  return `inline-flex items-center gap-2 font-semibold underline decoration-1 underline-offset-[6px] transition-[text-decoration-color] ${textLinkTones[tone]} ${extra}`;
}

/** An underlined text link, usually with an arrow: "All services →". */
export function TextLink({
  tone = "light",
  className = "",
  ...props
}: ComponentProps<"a"> & { tone?: keyof typeof textLinkTones }) {
  return <SmartLink className={textLinkClass(tone, className)} {...props} />;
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
      Mortise <span className={`font-normal italic ${tone === "light" ? "brass-text-deep" : "brass-text"}`}>&amp;</span>{" "}
      Co.
    </span>
  );
}

/**
 * A page's main heading. Its words rise into place one after another when the page loads (still, for
 * anyone who prefers less motion). Each word is drawn in a box of its own, so screen readers get the
 * plain sentence as the heading's name instead. Keep the words here only once: search engines read them too.
 * `mark` underlines or circles one word once it has landed; `accent` styles one word differently.
 */
export function PageTitle({
  text,
  mark,
  accent,
  ...heading
}: {
  text: string;
  mark?: { word: string; kind: MarkKind; className?: string };
  accent?: { word: string; className: string };
} & Omit<ComponentProps<"h1">, "children" | "aria-label">) {
  const words = text.split(" ");
  return (
    <h1 {...heading} aria-label={text}>
      <span aria-hidden="true" className="rise-words">
        {words.map((word, i) => {
          const risen = (
            <span className="w">
              <span
                style={{ "--i": i } as CSSProperties}
                className={accent?.word === word ? accent.className : undefined}
              >
                {word}
              </span>
            </span>
          );
          return (
            <Fragment key={i}>
              {mark?.word === word ? (
                <Mark
                  kind={mark.kind}
                  chars={word.length}
                  trigger="load"
                  delay={60 + i * 45 + 750}
                  className={mark.className ?? "text-brass"}
                >
                  {risen}
                </Mark>
              ) : (
                risen
              )}
              {i < words.length - 1 ? " " : null}
            </Fragment>
          );
        })}
      </span>
    </h1>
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

export const ArrowRight = ({ className = "size-4", ...p }: SVGProps<SVGSVGElement>) => (
  <Icon className={`arrow shrink-0 ${className}`} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
export const ArrowUpRight = ({ className = "size-4", ...p }: SVGProps<SVGSVGElement>) => (
  <Icon className={`arrow arrow-out shrink-0 ${className}`} {...p}>
    <path d="M7 17L17 7M8 7h9v9" />
  </Icon>
);
export const Check = (p: SVGProps<SVGSVGElement>) => (
  <Icon className="size-4" strokeWidth={2.2} {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Icon>
);
export const Pencil = (p: SVGProps<SVGSVGElement>) => (
  <Icon {...p}>
    <path d="M4 20l1-4.5L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19 4 20zM14 6.5l3.5 3.5" />
  </Icon>
);
export const Plus = (p: SVGProps<SVGSVGElement>) => (
  <Icon strokeWidth={1.5} {...p}>
    <path d="M12 4v16M4 12h16" />
  </Icon>
);

const socialIcons = {
  Instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="16.9" cy="7.1" r="0.6" fill="currentColor" />
    </>
  ),
  Facebook: (
    <path d="M17 3.2h-2.4a4.1 4.1 0 0 0-4.1 4.1V10H7.6v3.7h2.9v7.1h3.7v-7.1h2.7l.8-3.7h-3.5V7.7c0-.5.4-.9.9-.9H17z" />
  ),
};

export const SocialIcon = ({ name, ...p }: SVGProps<SVGSVGElement> & { name: keyof typeof socialIcons }) => (
  <Icon className="size-[1.15em] shrink-0" {...p}>
    {socialIcons[name]}
  </Icon>
);

/* ---------- showing work ---------- */

/** A website screenshot with a thin edge. The children set its shape (usually an aspect-ratio box). */
export function ScreenFrame({
  children,
  tone = "light",
  className = "",
}: {
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-md border bg-raised ${
        tone === "light" ? "border-fg/12" : "border-cream/15"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/** The status bar icons: signal, wifi and battery. */
function StatusIcons({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 62 13" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="0" y="8" width="3" height="4" rx="0.8" />
      <rect x="4.6" y="6" width="3" height="6" rx="0.8" />
      <rect x="9.2" y="3.6" width="3" height="8.4" rx="0.8" />
      <rect x="13.8" y="1.2" width="3" height="10.8" rx="0.8" />
      <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
        <path d="M21.2 4.9a9 9 0 0 1 12.6 0" />
        <path d="M23.6 7.4a5.6 5.6 0 0 1 7.8 0" />
      </g>
      <circle cx="27.5" cy="10.6" r="1.5" />
      <rect x="39.5" y="1.5" width="19" height="10" rx="2.8" fill="none" stroke="currentColor" strokeOpacity="0.45" />
      <rect x="41.2" y="3.2" width="15.6" height="6.6" rx="1.6" />
      <path d="M60 5v3.2c.7-.2 1.2-.9 1.2-1.6S60.7 5.2 60 5Z" fillOpacity="0.45" />
    </svg>
  );
}

/** The side buttons: the action button and volume on the left, power on the right. */
const sideButtons = [
  "top-[17%] h-[4.5%] -left-[0.75cqw] rounded-l-[0.6cqw]",
  "top-[24.5%] h-[8%] -left-[0.75cqw] rounded-l-[0.6cqw]",
  "top-[34%] h-[8%] -left-[0.75cqw] rounded-l-[0.6cqw]",
  "top-[27%] h-[12%] -right-[0.75cqw] rounded-r-[0.6cqw]",
];

/**
 * A phone with a website on its screen: a thin metal edge, side buttons, the Dynamic Island, a status
 * bar and the home indicator. Screenshots are 1:2 (390×780 at 2x). The status bar is the screenshot's
 * top edge stretched down, so it takes on each site's header color. Everything is sized in cqw (a
 * percentage of the phone's width), so it looks the same at any size.
 */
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
    <div className={`@container ${className}`}>
      <div className="relative">
        {sideButtons.map((place) => (
          <span key={place} aria-hidden="true" className={`absolute w-[1.1cqw] bg-[#3b332c] ${place}`} />
        ))}
        <div className="relative rounded-[15.5cqw] bg-[linear-gradient(150deg,#6a5f55,#2a231d_28%,#3e362f_62%,#1a1410)] p-[1cqw] shadow-[0_24px_48px_-20px_rgb(28_21_16_/_0.55),inset_0_0_0_0.35cqw_rgb(255_255_255_/_0.07)]">
          <div className="rounded-[14.5cqw] bg-black p-[2.6cqw]">
            <div className="relative aspect-[390/844] overflow-hidden rounded-[11.9cqw] bg-black">
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[11.2cqw] overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-[10000%]">
                  <Image src={src} alt="" fill sizes={sizes} className="object-fill" />
                </div>
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 flex h-[11.2cqw] items-center justify-between pt-[1cqw] pr-[6.5cqw] pl-[9.5cqw] text-white mix-blend-difference"
              >
                <span className="text-[4cqw] leading-none font-semibold">9:41</span>
                <StatusIcons className="w-[16cqw]" />
              </div>
              <span
                aria-hidden="true"
                className="absolute top-[2.6cqw] left-1/2 h-[8.6cqw] w-[29cqw] -translate-x-1/2 rounded-full bg-black"
              />
              <div className="absolute inset-x-0 top-[11.2cqw] bottom-0">
                <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
              </div>
              <span
                aria-hidden="true"
                className="absolute bottom-[1.9cqw] left-1/2 h-[1.25cqw] w-[32cqw] -translate-x-1/2 rounded-full bg-white mix-blend-difference"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- layout ---------- */

/**
 * The top of a section: a rule across the page, a small label on the left, then the heading
 * (and an optional intro, plus a link on the right on wide screens).
 */
export function SectionHead({
  id,
  label,
  title,
  intro,
  aside,
  tone = "light",
}: {
  /** The heading's id, for aria-labelledby. */
  id: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <div className={`grid gap-x-8 gap-y-4 border-t pt-5 lg:grid-cols-12 ${dark ? "border-cream/25" : "border-fg/80"}`}>
      <p className={`text-[14px] font-medium lg:col-span-3 lg:pt-2.5 ${dark ? "text-cream-muted" : "text-muted"}`}>
        {label}
      </p>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between lg:col-span-9">
        <div className="max-w-3xl">
          <h2 id={id} className={`heading text-[clamp(2.4rem,5vw,4.25rem)] ${dark ? "text-cream" : ""}`}>
            {title}
          </h2>
          {intro ? (
            <p className={`mt-5 max-w-2xl text-[18px] leading-relaxed ${dark ? "text-cream-muted" : "text-muted"}`}>
              {intro}
            </p>
          ) : null}
        </div>
        {aside ? <div className="shrink-0 md:pb-2">{aside}</div> : null}
      </div>
    </div>
  );
}

/** A page section: a ruled head (label, heading, intro), then the content. */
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
  tone?: "plain" | "cream" | "honey" | "dark" | "walnut";
  /** Optional element shown to the right of the heading on wide screens (a link or button). */
  aside?: ReactNode;
}) {
  const dark = tone === "dark" || tone === "walnut";
  const shell = {
    plain: undefined,
    cream: "bg-raised",
    honey: "bg-honey",
    dark: "bg-ink text-cream",
    walnut: "bg-walnut text-cream",
  }[tone];
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={shell}
      data-tone={tone}
      data-header={dark ? "dark" : undefined}
    >
      <div className="site-wrap py-20 sm:py-24 lg:py-28">
        <SectionHead
          id={`${id}-title`}
          label={label}
          title={title}
          intro={intro}
          aside={aside}
          tone={dark ? "dark" : "light"}
        />
        <div className="mt-12 sm:mt-16">{children}</div>
      </div>
    </section>
  );
}
