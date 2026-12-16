"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { buttonClass, LogoMark, Wordmark } from "./ui";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"top" | "dark" | "light">("top");

  // Clear at the very top of the page. Once scrolled: dark glass over dark sections
  // (anything marked data-header="dark"), light glass over everything else.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (window.scrollY < 8) return setMode("top");
      const mid = 36;
      const overDark = Array.from(document.querySelectorAll("[data-header='dark']")).some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= mid && r.bottom >= mid;
      });
      setMode(overDark ? "dark" : "light");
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
  const shell =
    open || mode === "light"
      ? "border-line/80 bg-bg/90 backdrop-blur-xl backdrop-saturate-150"
      : mode === "dark"
        ? "border-cream/10 bg-ink/80 backdrop-blur-xl"
        : "border-transparent bg-transparent";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-300 ${shell}`}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <a href="#top" className="joint-hover flex items-center gap-2.5 whitespace-nowrap" aria-label={`${site.name}, back to top`}>
          <LogoMark id="hdr" tone={onDark ? "dark" : "light"} animate className="size-9" />
          <Wordmark tone={onDark ? "dark" : "light"} className="text-[22px]" />
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className={`flex items-center gap-8 text-[15px] font-medium ${onDark ? "text-cream/75" : "text-muted"}`}>
            {site.nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={`transition-colors ${onDark ? "hover:text-cream" : "hover:text-walnut"}`}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <a href="#contact" className={buttonClass(onDark ? "light" : "primary", "!px-5 !py-2.5 text-sm")}>
              Let&apos;s talk
            </a>
          </div>
          <button
            type="button"
            className={`inline-flex size-10 items-center justify-center rounded-full border md:hidden ${
              onDark ? "border-cream/30 text-cream" : "border-line-strong bg-surface text-fg"
            }`}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 20 20" className="size-5" fill="none" aria-hidden="true">
              {open ? (
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              ) : (
                <path d="M3.5 7h13M3.5 13h13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav id="mobile-nav" aria-label="Mobile" hidden={!open} className="border-t border-line bg-bg md:hidden">
        <ul className="mx-auto max-w-6xl px-4 py-4">
          {site.nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-3 text-2xl font-semibold tracking-[-0.03em] text-fg transition-colors hover:bg-raised"
              >
                {item.label}
              </a>
            </li>
          ))}
          <li className="pt-3 pb-1">
            <a href="#contact" onClick={() => setOpen(false)} className={buttonClass("primary", "w-full")}>
              Let&apos;s talk
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
