"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/content/projects";
import { useComputer } from "./computer/provider";
import { ArrowRight, ArrowUpRight, PhoneFrame, ScreenFrame, SectionHead, TextLink, textLinkClass } from "./ui";

/** Where the section pins, as in the "pinned" variant in globals.css. */
const PINNED =
  "(width >= 1024px) and (height >= 640px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";

const twoDigits = (n: number) => String(n).padStart(2, "0");

/**
 * Recent work. On wide screens (and when motion is welcome) the section pins while the projects
 * slide sideways as you scroll down. Everywhere else it is a plain vertical list. The layout is all
 * CSS (.work-gallery in globals.css), so nothing jumps once the page is running.
 */
export function WorkGallery({ projects }: { projects: Project[] }) {
  const { openLibrary } = useComputer();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    if (!section || !track || !bar) return;
    const pinned = window.matchMedia(PINNED);
    let request = 0;

    const update = () => {
      request = 0;
      // The extra height is exactly how far the projects have to slide.
      const distance = pinned.matches ? Math.max(0, section.offsetHeight - window.innerHeight) : 0;
      const moved = Math.min(distance, Math.max(0, -section.getBoundingClientRect().top));
      const progress = distance ? moved / distance : 0;
      track.style.transform = distance ? `translate3d(${-moved}px, 0, 0)` : "";
      bar.style.transform = `scaleX(${progress})`;
      setActive(Math.round(progress * (projects.length - 1)));
    };
    const wake = () => {
      request ||= requestAnimationFrame(update);
    };

    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [projects.length]);

  /** Keyboard users: bring a project into view when something inside it gets focus. */
  const focusProject = (i: number) => {
    const section = sectionRef.current;
    if (!section || !window.matchMedia(PINNED).matches) return;
    const total = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (projects.length > 1 ? i / (projects.length - 1) : 0) * total });
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-title"
      data-header="dark"
      className="work-gallery relative bg-ink text-cream"
      style={{ "--projects": projects.length } as CSSProperties}
    >
      <div className="pinned:sticky pinned:top-0 pinned:flex pinned:h-svh pinned:flex-col pinned:justify-center pinned:overflow-hidden">
        <div className="site-wrap pt-20 sm:pt-24 lg:pt-28 pinned:pt-16">
          <SectionHead
            id="work-title"
            label="Work"
            title="Recent work"
            tone="dark"
            aside={
              <div className="flex flex-col gap-4 md:items-end">
                <div className="hidden w-56 items-center gap-4 text-sm text-cream-muted pinned:flex" aria-hidden="true">
                  <span className="font-serif text-xl text-cream tabular-nums">
                    {twoDigits(active + 1)}
                    <span className="text-cream-muted"> / {twoDigits(projects.length)}</span>
                  </span>
                  <span className="relative h-px flex-1 bg-cream/20">
                    <span ref={barRef} className="absolute inset-0 origin-left bg-brass-light" style={{ transform: "scaleX(0)" }} />
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-7 gap-y-3">
                  <button type="button" className={textLinkClass("dark")} onClick={() => openLibrary()}>
                    Open the library <ArrowRight />
                  </button>
                  <TextLink tone="dark" href="/work">
                    All projects <ArrowRight />
                  </TextLink>
                </div>
              </div>
            }
          />
        </div>

        <div
          ref={trackRef}
          className="site-wrap mt-14 grid gap-20 pb-24 sm:pb-28 pinned:mx-0 pinned:mt-12 pinned:flex pinned:w-max pinned:max-w-none pinned:gap-(--gap) pinned:pr-(--end) pinned:pb-0 pinned:pl-(--start) pinned:will-change-transform"
        >
          {projects.map((project, i) => (
            <article
              key={project.slug}
              onFocusCapture={(e) => (e.target as Element).matches(":focus-visible") && focusProject(i)}
              className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12 pinned:w-(--card)"
            >
              <Link
                href={`/work/${project.slug}`}
                tabIndex={-1}
                aria-hidden="true"
                data-cursor="View"
                className="group relative mb-8 block sm:mb-10"
              >
                <ScreenFrame tone="dark">
                  <div className="relative aspect-[16/10]">
                    {project.image ? (
                      <Image
                        src={project.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 620px, 100vw"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    ) : null}
                  </div>
                </ScreenFrame>
                {project.mobileImage ? (
                  <PhoneFrame
                    src={project.mobileImage}
                    sizes="(min-width: 1024px) 140px, 24vw"
                    className="absolute right-3 -bottom-8 w-[22%] transition-transform duration-700 group-hover:-translate-y-2 sm:-bottom-10 lg:-right-4"
                  />
                ) : null}
              </Link>

              <div>
                <p className="text-[14px] text-cream-muted">
                  {project.client} · {project.year}
                </p>
                <h3 className="heading mt-3 text-[clamp(2rem,3.4vw,3rem)] text-cream">{project.name}</h3>
                <p className="mt-4 text-[17px] leading-relaxed text-cream-muted">{project.summary}</p>
                {project.results?.length ? (
                  <ul className="mt-5 grid gap-2 text-[15px] text-cream/90">
                    {project.results.map((r) => (
                      <li key={r} className="flex gap-3">
                        <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-brass-light" />
                        {r}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="mt-5 text-[14px] text-cream-muted">{project.tags.join(" / ")}</p>
                <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3">
                  <TextLink tone="dark" href={`/work/${project.slug}`}>
                    See the project <ArrowRight />
                  </TextLink>
                  {project.url ? (
                    <TextLink tone="dark" href={project.url} target="_blank" rel="noreferrer">
                      Visit the site <ArrowUpRight />
                    </TextLink>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
