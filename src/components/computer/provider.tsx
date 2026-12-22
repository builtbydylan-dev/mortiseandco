"use client";

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { Library } from "./library";
import type { Site } from "./sites";
import type { Stage } from "./stage";

type Computer = {
  sites: Site[];
  /** The hero's stage, once the page is running (see hero.tsx). */
  stageRef: RefObject<Stage | null>;
  /** Opens the library at a site, or at the one on the computer. */
  openLibrary: (index?: number) => void;
  /** There's no 3D here, so the computer is only a picture. */
  flat: boolean;
  setFlat: (flat: boolean) => void;
};

const ComputerContext = createContext<Computer | null>(null);

/** The computer, for the homepage's pieces that work with it: the hero, the work section and the globe. */
export function useComputer() {
  const computer = use(ComputerContext);
  if (!computer) throw new Error("useComputer() needs a <ComputerProvider> around it.");
  return computer;
}

/** Goes around the homepage. It holds the library too, which opens over the whole page. */
export function ComputerProvider({ sites, children }: { sites: Site[]; children: ReactNode }) {
  const stageRef = useRef<Stage>(null);
  const [flat, setFlat] = useState(false);
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(0);

  const openLibrary = useCallback((index?: number) => {
    setStart(index ?? stageRef.current?.current ?? 0);
    setOpen(true);
  }, []);

  // Nothing to draw on the computer while the library covers it.
  useEffect(() => stageRef.current?.hold(open), [open]);

  const computer = useMemo(() => ({ sites, stageRef, openLibrary, flat, setFlat }), [sites, openLibrary, flat]);
  return (
    <ComputerContext value={computer}>
      {children}
      <Library sites={sites} open={open} start={start} onClose={() => setOpen(false)} />
    </ComputerContext>
  );
}
