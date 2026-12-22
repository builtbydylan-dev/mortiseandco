"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";

const colors = ["var(--color-brass)", "var(--color-honey)", "var(--color-rose)", "var(--color-cream)"];

const piece = (i: number, more: Record<string, string> = {}) => (
  <i key={i} style={{ "--c": colors[i % colors.length], ...more } as CSSProperties} />
);

/** A small moving picture for each extra (see .scene in globals.css). */
const scenes: Record<string, ReactNode> = {
  branding: (
    <div className="scene-blocks">
      {Array.from({ length: 12 }, (_, i) => piece(i, { "--delay": `${(i * 0.12).toFixed(2)}s` }))}
    </div>
  ),
  "extra-pages": (
    <div className="scene-pages">
      <b />
      {[0, 1, 2].map((i) => piece(i, { "--delay": `${(i * 0.4).toFixed(1)}s` }))}
    </div>
  ),
  "business-cards": <div className="scene-cards">{[-28, 0, 28].map((turn, i) => piece(i, { "--turn": `${turn}deg` }))}</div>,
  "email-automations": (
    <svg className="scene-pulse" viewBox="0 0 240 160">
      <path d="M0 90H70L85 60L100 120L115 40L130 90H240" />
    </svg>
  ),
};

/** The rows under "Also available". With a mouse, pointing at one shows its scene beside the cursor. */
export function ExtrasScenes({ children }: { children: ReactNode }) {
  const [scene, setScene] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  return (
    <div
      onPointerMove={(e) => {
        const box = boxRef.current;
        if (e.pointerType !== "mouse" || !box) return;
        box.style.translate = `${Math.min(window.innerWidth - 260, e.clientX + 24)}px ${e.clientY - 80}px`;
        const row = (e.target as Element).closest<HTMLElement>("[data-scene]");
        setScene(row?.dataset.scene ?? null);
      }}
      onPointerLeave={() => setScene(null)}
    >
      {children}
      <div ref={boxRef} aria-hidden="true" className="scene" data-show={scene ? "" : undefined}>
        {scene ? scenes[scene] : null}
      </div>
    </div>
  );
}
