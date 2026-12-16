import type { Metadata } from "next";
import { ArrowRight, ButtonLink, LogoMark } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main id="main" className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-20">
      <div aria-hidden="true" className="hero-wash pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="dots pointer-events-none absolute inset-0" />
      <div className="joint-hover relative max-w-lg text-center">
        <LogoMark id="nf" animate className="mx-auto size-14" />
        <p aria-hidden="true" className="mt-8 text-[clamp(6rem,20vw,10rem)] leading-none font-semibold tracking-[-0.06em] text-walnut">
          4<span className="mark-solid">0</span>4
        </p>
        <h1 className="mt-9 text-[clamp(2rem,5vw,2.75rem)] leading-tight font-semibold tracking-[-0.035em]">
          This page is missing.
        </h1>
        <p className="mt-3 text-[17px] leading-relaxed text-muted">It may have moved, or the link might have a typo.</p>
        <ButtonLink href="/" className="mt-9">
          Back to the homepage <ArrowRight />
        </ButtonLink>
      </div>
    </main>
  );
}
