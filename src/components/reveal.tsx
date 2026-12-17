"use client";

import { useEffect } from "react";

/**
 * Marks every element with `data-reveal` as seen (`data-seen`) the first time it scrolls into
 * view, so CSS can play its entrance (a hand-drawn mark drawing itself in, for example).
 * It keeps watching the page, so content that arrives after moving to another page works too.
 */
export function RevealObserver() {
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-seen", "");
          seen.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );

    let frame = 0;
    const scan = () => {
      frame = 0;
      document.querySelectorAll("[data-reveal]:not([data-seen])").forEach((el) => seen.observe(el));
    };
    scan();

    const changes = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(scan);
    });
    changes.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      changes.disconnect();
      seen.disconnect();
    };
  }, []);

  return null;
}
