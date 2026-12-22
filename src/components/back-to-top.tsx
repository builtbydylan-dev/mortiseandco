"use client";

/** The last thing in the footer: back up to the top of the page (on the homepage, that's the computer). */
export function BackToTop() {
  return (
    <button
      type="button"
      className="self-start text-honey underline decoration-honey/40 decoration-1 underline-offset-[5px] hover:decoration-honey sm:self-auto"
      onClick={() => {
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      }}
    >
      Back to the top ↑
    </button>
  );
}
