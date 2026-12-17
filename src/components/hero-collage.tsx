"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Sticker } from "./marks";
import { PhoneFrame, ScreenFrame } from "./ui";

/**
 * One layer of the collage. It settles in on load, then (with a mouse) drifts with the pointer;
 * deeper layers move more.
 */
function Layer({
  depth,
  delay,
  className,
  children,
}: {
  depth: number;
  delay: number;
  className: string;
  children: ReactNode;
}) {
  const style = {
    translate: `calc(var(--px, 0) * ${depth * 12}px) calc(var(--py, 0) * ${depth * 9}px)`,
  } as CSSProperties;
  return (
    <div className={`absolute transition-[translate] duration-700 ease-out ${className}`} style={style}>
      <div className="settle" style={{ "--delay": `${delay}ms` } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}

function Shot({ src, alt, sizes, preload = false }: { src: string; alt: string; sizes: string; preload?: boolean }) {
  return (
    <ScreenFrame className="shadow-[0_28px_50px_-30px_rgb(28_21_16_/_0.55)]">
      <div className="relative aspect-[16/10]">
        <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-cover object-top" />
      </div>
    </ScreenFrame>
  );
}

/** Real client sites, layered: three on a computer screen, one on a phone. */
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
    <figure>
      <div ref={ref} className="relative aspect-[16/11] w-full">
        {/* A block of honey behind the screenshots, running off the right edge of the page. */}
        <div
          aria-hidden="true"
          className="settle absolute top-[8%] -right-[100vw] -bottom-[7%] left-[6%] rounded-l-[1.75rem] bg-honey"
          style={{ "--delay": "300ms" } as CSSProperties}
        />

        <Layer depth={0.4} delay={450} className="top-0 left-0 w-[56%]">
          <Shot
            src="/work/the-well-productions.jpg"
            alt="The Well Productions website"
            sizes="(min-width: 1024px) 440px, 56vw"
          />
        </Layer>

        <Layer depth={0.6} delay={550} className="top-[9%] right-0 w-[50%]">
          <Shot src="/work/ministry-roots.jpg" alt="Ministry Roots website" sizes="(min-width: 1024px) 390px, 50vw" />
        </Layer>

        <Layer depth={1} delay={650} className="bottom-[3%] left-[12%] z-10 w-[64%]">
          <Shot
            src="/work/mavon-beauty.jpg"
            alt="MAVON Beauty website"
            sizes="(min-width: 1024px) 500px, 64vw"
            preload
          />
        </Layer>

        <Layer depth={1.5} delay={800} className="right-[4%] bottom-0 z-20 w-[19%]">
          <PhoneFrame
            src="/work/samudio-auto-mobile.jpg"
            alt="Samudio Auto website on a phone"
            sizes="(min-width: 1024px) 150px, 19vw"
          />
        </Layer>

        <div
          className="absolute -top-[7%] -left-[2%] z-30 text-[clamp(11px,1.15vw,16px)] transition-[translate] duration-700 ease-out sm:-left-[5%]"
          style={{ translate: "calc(var(--px, 0) * 22px) calc(var(--py, 0) * 16px)" }}
        >
          <Sticker top="websites from" value="$200" style={{ "--delay": "1350ms" } as CSSProperties} />
        </div>
      </div>
      <figcaption className="mt-14 text-[13px] leading-snug text-muted lg:text-right">
        Recent sites for MAVON Beauty, The Well Productions, Ministry Roots and Samudio Auto.
      </figcaption>
    </figure>
  );
}
