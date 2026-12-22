"use client";

import { useEffect, useRef } from "react";
import { pageFonts } from "./computer/draw";

const letters = "<>/{};:.,";
const colors = ["#5b3a26", "#b0843a", "#c9a46a", "#8a6a4a"];

type Bit = { letter: string; color: string; x: number; y: number; dx: number; dy: number; life: number };

const any = <T,>(list: ArrayLike<T>) => list[Math.floor(Math.random() * list.length)];

/** Homepage: little bits of code that fall away from the mouse. Only when motion is welcome. */
export function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext("2d");
    const query = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!canvas || !pen || !query.matches) return;

    const font = `600 13px ${pageFonts().mono}`;
    const bits: Bit[] = [];
    let lastMove = 0;
    let lastFrame = 0;
    let request = 0;

    const fit = () => {
      const sharpness = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * sharpness;
      canvas.height = window.innerHeight * sharpness;
      pen.scale(sharpness, sharpness);
      pen.font = font;
      pen.textAlign = "center";
    };

    const draw = (now: number) => {
      const t = Math.min(3, (now - lastFrame) / 16.7); // 1 on a 60 Hz display
      lastFrame = now;
      pen.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = bits.length - 1; i >= 0; i--) {
        const bit = bits[i];
        bit.life -= 0.022 * t;
        if (bit.life <= 0) {
          bits.splice(i, 1);
          continue;
        }
        bit.dx *= 0.98 ** t;
        bit.dy += 0.09 * t;
        bit.x += bit.dx * t;
        bit.y += bit.dy * t;
        pen.globalAlpha = Math.min(1, bit.life * 1.5);
        pen.fillStyle = bit.color;
        pen.fillText(bit.letter, bit.x, bit.y);
      }
      request = bits.length ? requestAnimationFrame(draw) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.timeStamp - lastMove < 18) return;
      lastMove = e.timeStamp;
      for (let i = 0; i < 2; i++) {
        bits.push({
          letter: any(letters),
          color: any(colors),
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + 4,
          dx: (Math.random() - 0.5) * 0.9,
          dy: Math.random() * 0.6,
          life: 1,
        });
      }
      if (bits.length > 160) bits.splice(0, bits.length - 160);
      if (!request) request = requestAnimationFrame(draw);
    };

    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 size-full" />;
}
