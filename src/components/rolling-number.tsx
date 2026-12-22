"use client";

import { useEffect, useRef } from "react";

/** A number on a colored chip that rolls, like an old counter, the first time it scrolls into view. */
export function RollingNumber({ children, className = "" }: { children: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const inView = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        inView.disconnect();
        let left = 14;
        timer = setInterval(() => {
          left--;
          el.textContent = left ? children.replace(/\d/g, () => String(Math.floor(Math.random() * 10))) : children;
          if (!left) clearInterval(timer);
        }, 45);
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    inView.observe(el);
    return () => {
      inView.disconnect();
      clearInterval(timer);
      el.textContent = children;
    };
  }, [children]);

  return (
    <span
      ref={ref}
      className={`inline-block rounded-[0.14em] px-[0.2em] pt-[0.04em] pb-[0.08em] leading-none text-ink tabular-nums italic ${className}`}
    >
      {children}
    </span>
  );
}
