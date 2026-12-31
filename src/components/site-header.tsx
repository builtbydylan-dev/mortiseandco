"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { onSoundChange, setSound, soundIsOn } from "./computer/sound";
import { NavLink } from "./nav-link";
import { buttonClass, LogoMark, Wordmark } from "./ui";

/** The site header, with the current page marked in the menu. */
export function SiteHeader() {
  return <HeaderShell pathname={usePathname()} />;
}

/**
 * The header itself. `pathname` is null while the current address isn't known yet
 * (the Suspense fallback in the layout), in which case no menu item is marked.
 */
export function HeaderShell({ pathname }: { pathname: string | null }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"top" | "dark" | "light">("top");
  // Close the mobile menu after moving to another page.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }
  const isCurrent = (href: string) => !!pathname && (pathname === href || pathname.startsWith(`${href}/`));

  // Clear at the very top of the page, and while a section marked data-header="clear" stays put behind it.
  // Otherwise: ink over dark sections (data-header="dark"), the page color over everything else.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      /** Whether a section marked like this covers the page from one height to another. */
      const covers = (mark: string, from: number, to: number) =>
        Array.from(document.querySelectorAll(`[data-header='${mark}']`)).some((el) => {
          const { top, bottom } = el.getBoundingClientRect();
          return top <= from && bottom >= to;
        });
      if (window.scrollY < 8 || covers("clear", 0, window.innerHeight)) setMode("top");
      else setMode(covers("dark", 34, 34) ? "dark" : "light");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  useEffect(() => {
    const { style } = document.documentElement;
    let landed = 0;
    const onPopState = (e: PopStateEvent) => {
      if (!e.state) {
        // A plain link to a section of this page. The router has to know about it, or coming Back to it
        // later from another page would leave that other page on screen.
        window.history.replaceState(null, "", window.location.href);
        return;
      }
      // Back and Forward land where you were, instead of scrolling all the way there. The smooth scrolling
      // in globals.css is for links within a page.
      style.scrollBehavior = "auto";
      clearTimeout(landed);
      landed = window.setTimeout(() => style.removeProperty("scroll-behavior"), 800);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const onDark = mode === "dark" && !open;
  // A hair short of solid: Chrome doesn't draw what a solid bar covers, and gets the edge wrong over the 3D.
  const shell = open
    ? "border-line bg-bg"
    : { light: "border-line bg-bg/[0.996]", dark: "border-cream/10 bg-ink/[0.996]", top: "border-transparent" }[mode];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-300 ${shell}`}
    >
      <div className="site-wrap flex h-[68px] items-center justify-between gap-3 sm:gap-6">
        <NavLink href="/" className="joint-hover flex items-center gap-2.5 whitespace-nowrap" aria-label={`${site.name} home`}>
          <LogoMark id="hdr" tone={onDark ? "dark" : "light"} animate className="size-9 max-[359px]:size-8" />
          <Wordmark tone={onDark ? "dark" : "light"} className="text-[22px] max-[359px]:text-[19px]" />
        </NavLink>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-5 text-[15px] font-medium lg:gap-7">
            {site.nav.map((item) => {
              const current = isCurrent(item.href);
              return (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={`decoration-1 underline-offset-[7px] transition-colors hover:underline ${
                      current ? "underline" : ""
                    } ${
                      onDark
                        ? `hover:text-cream ${current ? "text-cream" : "text-cream/75"}`
                        : `hover:text-fg ${current ? "text-fg" : "text-fg/70"}`
                    }`}
                  >
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {pathname === "/" ? <SoundButton onDark={onDark} /> : null}
          <div className="hidden sm:block">
            <NavLink href="/contact" className={buttonClass(onDark ? "light" : "primary", "whitespace-nowrap", "sm")}>
              Let’s talk
            </NavLink>
          </div>
          <button
            type="button"
            className={`inline-flex h-10 items-center gap-2 rounded-md border px-3 text-[14px] font-semibold md:hidden ${
              onDark ? "border-cream/30 text-cream" : "border-fg/20 text-fg"
            }`}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
            <svg viewBox="0 0 20 20" className="size-4 max-[359px]:hidden" fill="none" aria-hidden="true">
              {open ? (
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              ) : (
                <path d="M3 7h14M3 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav id="mobile-nav" aria-label="Mobile" hidden={!open} className="border-t border-line bg-bg md:hidden">
        <ul className="site-wrap pt-2 pb-6">
          {site.nav.map((item) => {
            const current = isCurrent(item.href);
            return (
              <li key={item.href} className="border-b border-line">
                <NavLink
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`block py-4 font-serif text-[1.9rem] leading-none tracking-[-0.02em] ${
                    current ? "text-walnut italic" : "text-fg"
                  }`}
                >
                  {item.label}
                </NavLink>
              </li>
            );
          })}
          <li className="pt-6">
            <NavLink href="/contact" onClick={() => setOpen(false)} className={buttonClass("primary", "w-full")}>
              Let’s talk
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}

/** Turns the homepage computer's sounds on and off. */
function SoundButton({ onDark }: { onDark: boolean }) {
  const on = useSyncExternalStore(onSoundChange, soundIsOn, () => true);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label="Sound"
      title={on ? "Sound is on" : "Sound is off"}
      onClick={() => setSound(!on)}
      className={`grid size-10 place-items-center rounded-md border ${
        onDark ? "border-cream/30 text-cream hover:border-cream" : "border-fg/20 text-fg hover:border-fg"
      }`}
    >
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true" className="size-4">
        <path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor" stroke="none" />
        <path d={on ? "M11 5.5c1 1.4 1 3.6 0 5M13 3.5c2 2.5 2 6.5 0 9" : "M11.4 6.2l3.4 3.6M14.8 6.2l-3.4 3.6"} />
      </svg>
    </button>
  );
}
