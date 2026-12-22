"use client";

import { useEffect, useRef, useState } from "react";
import { cleanPrefill } from "@/lib/booking-link";
import { ArrowUpRight, TextLink } from "./ui";

/** Layeron's embed script, from the embed code Layeron provides. */
const EMBED_SCRIPT = "https://app.layer-on.com/embed.js";
const EMBED_ORIGIN = new URL(EMBED_SCRIPT).origin;
const SCRIPT_ID = "layeron-embed";
/** How long to wait for the form before offering the link to Layeron as well. */
const GIVE_UP_MS = 15000;

declare global {
  interface Window {
    /** Set by Layeron's script once it has run. `mount()` fills in any new booking boxes. */
    LayeronBooking?: { mount: () => void };
  }
}

/**
 * Layeron's booking form, set up the way Layeron's embed code does it: an empty
 * `<div data-layeron-booking="…">`, then their script, which puts the form (an iframe from
 * Layeron) inside it. The script loads once; coming back to this page later asks it to fill in
 * the new box. React never touches what Layeron puts inside.
 *
 * Details in the page's link (/book#name=…&email=…&notes=…, made by `prefilledBookingUrl`) are
 * passed on to Layeron's form, which fills them in, and then cleared from the address bar.
 *
 * A "Loading" note covers the space until the form has loaded. If that takes too long, or the
 * script can't load, the note offers a link to the same booking on Layeron instead.
 */
export function LayeronBooking({ account, fallbackUrl }: { account: string; fallbackUrl: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  /** Where the note's link goes: Layeron's own page, with the same details. */
  const [backup, setBackup] = useState(fallbackUrl);
  const given = useRef("");

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    // Read on every visit: someone can come back to this page with other details in the link.
    const fresh = cleanPrefill(window.location.hash);
    if (fresh) given.current = fresh;
    const prefill = given.current;
    if (fresh) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    const slot = document.createElement("div");
    slot.dataset.layeronBooking = account;
    box.replaceChildren(slot);

    let frame: HTMLIFrameElement | null = null;
    const giveUp = () => {
      setBackup(prefill ? `${fallbackUrl.split("#")[0]}#${prefill}` : fallbackUrl);
      setState((now) => (now === "ready" ? now : "failed"));
    };
    const timer = setTimeout(giveUp, GIVE_UP_MS);
    const ready = () => {
      setState("ready");
      clearTimeout(timer);
    };
    // Layeron's form tells the page its height once it's showing.
    const onMessage = (event: MessageEvent) => {
      if (event.origin === EMBED_ORIGIN && frame && event.source === frame.contentWindow) ready();
    };
    window.addEventListener("message", onMessage);

    // Watch for Layeron's iframe, then wait for it to load.
    const watcher = new MutationObserver(() => {
      const found = box.querySelector("iframe");
      if (found && found !== frame) {
        frame = found;
        // Hand the details on before the form loads (Layeron's iframe waits until it's near the screen).
        if (prefill && !frame.src.includes("#")) frame.src = `${frame.src}#${prefill}`;
        frame.addEventListener("load", ready);
      } else if (!found && box.childElementCount > 0 && (slot.childElementCount > 0 || !box.contains(slot))) {
        ready(); // Layeron showed something other than an iframe
      }
    });
    watcher.observe(box, { childList: true, subtree: true });

    if (window.LayeronBooking) {
      window.LayeronBooking.mount();
    } else if (!document.getElementById(SCRIPT_ID)) {
      // Still loading from an earlier visit? Then it fills in this box when it runs.
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = EMBED_SCRIPT;
      script.async = true;
      script.onerror = () => {
        script.remove(); // so a later visit tries again
        giveUp();
      };
      document.body.appendChild(script);
    }

    return () => {
      watcher.disconnect();
      clearTimeout(timer);
      window.removeEventListener("message", onMessage);
      frame?.removeEventListener("load", ready);
      box.replaceChildren();
      setState("loading"); // for the next visit
    };
  }, [account, fallbackUrl]);

  return (
    <div className="relative min-h-60">
      <div ref={host} className="overflow-hidden rounded-lg" />
      {state !== "ready" ? (
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-center justify-center rounded-lg border border-line bg-bg px-6 py-10 text-center"
        >
          {state === "loading" ? (
            <p className="text-[15px] text-muted">Loading the booking form…</p>
          ) : (
            <>
              <p className="text-[17px]">The booking form didn’t load here.</p>
              <p className="mt-4">
                <TextLink href={backup}>
                  Open it on Layeron <ArrowUpRight />
                </TextLink>
              </p>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
