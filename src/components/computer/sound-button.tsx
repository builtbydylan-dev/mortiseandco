"use client";

import { useSyncExternalStore } from "react";
import { onSoundChange, setSound, soundIsOn } from "./sound";

/** Turns the sounds of the computer and of the desk on and off. */
export function SoundButton({ className }: { className: string }) {
  const on = useSyncExternalStore(onSoundChange, soundIsOn, () => true);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label="Sound"
      title={on ? "Sound is on" : "Sound is off"}
      onClick={() => setSound(!on)}
      className={className}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        aria-hidden="true"
        className="size-4"
      >
        <path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor" stroke="none" />
        <path d={on ? "M11 5.5c1 1.4 1 3.6 0 5M13 3.5c2 2.5 2 6.5 0 9" : "M11.4 6.2l3.4 3.6M14.8 6.2l-3.4 3.6"} />
      </svg>
    </button>
  );
}
