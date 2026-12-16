"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { site } from "@/content/site";
import { BrowserFrame, PhoneFrame, Seal } from "./ui";

/** One layer of the collage. With a mouse, layers drift with the pointer; deeper layers move more. */
function Layer({ depth, className, children }: { depth: number; className: string; children: ReactNode }) {
  const style = {
    translate: `calc(var(--px, 0) * ${depth * 12}px) calc(var(--py, 0) * ${depth * 9}px)`,
  } as CSSProperties;
  return (
    <div className={`absolute transition-[translate] duration-700 ease-out ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Real client sites, layered: three in browser windows, one on a phone, plus who you'll work with. */
export function HeroCollage() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      x = (e.clientX / window.innerWidth) * 2 - 1;
      y = (e.clientY / window.innerHeight) * 2 - 1;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        el.style.setProperty("--px", x.toFixed(3));
        el.style.setProperty("--py", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="relative mx-auto aspect-[6/5] w-full max-w-[600px] motion-safe:animate-rise motion-safe:[animation-delay:150ms]"
    >
      <Layer depth={0.4} className="top-0 left-0 w-[62%] -rotate-3">
        <BrowserFrame url="thewellproductions.com">
          <div className="relative aspect-[16/10]">
            <Image
              src="/work/the-well-productions.jpg"
              alt="The Well Productions website"
              fill
              sizes="(min-width: 1024px) 380px, 62vw"
              className="object-cover object-top"
            />
          </div>
        </BrowserFrame>
      </Layer>

      <Layer depth={0.6} className="top-[7%] right-0 w-[56%] rotate-3">
        <BrowserFrame url="ministryroots.com">
          <div className="relative aspect-[16/10]">
            <Image
              src="/work/ministry-roots.jpg"
              alt="Ministry Roots website"
              fill
              sizes="(min-width: 1024px) 340px, 56vw"
              className="object-cover object-top"
            />
          </div>
        </BrowserFrame>
      </Layer>

      <Layer depth={1} className="bottom-[9%] left-[6%] z-10 w-[71%]">
        <BrowserFrame url="mavonbeauty.com">
          <div className="relative aspect-[16/10]">
            <Image
              src="/work/mavon-beauty.jpg"
              alt="MAVON Beauty website"
              fill
              preload
              sizes="(min-width: 1024px) 430px, 71vw"
              className="object-cover object-top"
            />
          </div>
        </BrowserFrame>
      </Layer>

      <Layer depth={1.6} className="right-[1%] bottom-0 z-20 w-[23%] rotate-[5deg]">
        <PhoneFrame
          src="/work/samudio-auto-mobile.jpg"
          alt="Samudio Auto website on a phone"
          sizes="(min-width: 1024px) 140px, 23vw"
          className="bob-late"
        />
      </Layer>

      <Layer depth={0.8} className="-top-[6%] right-[9%] z-30 w-[16%] max-w-24 min-w-14">
        <Seal id="hero-seal" className="relative aspect-square w-full drop-shadow-[0_12px_20px_rgb(28_21_16_/_0.35)]" />
      </Layer>

      <Layer depth={1.3} className="-bottom-[4%] -left-[1%] z-30 sm:-left-[4%]">
        <div className="bob flex items-center gap-3 rounded-2xl border border-line bg-surface/95 py-2.5 pr-4 pl-2.5 shadow-[0_18px_40px_-18px_rgb(28_21_16_/_0.5)] backdrop-blur">
          <Image
            src={site.avatar}
            alt=""
            width={48}
            height={48}
            className="size-10 rounded-full object-cover sm:size-11"
          />
          <div>
            <p className="text-[14px] leading-tight font-semibold">{site.owner}</p>
            <p className="mt-0.5 text-[12px] leading-tight text-muted">Founder · your main contact</p>
          </div>
        </div>
      </Layer>
    </div>
  );
}
