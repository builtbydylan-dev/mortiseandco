"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";
import { ArrowRight, ArrowUpRight, BrowserFrame, Check, Mark, PhoneFrame, SectionLabel, TextLink } from "./ui";

/**
 * Selected work. On wide screens (and when motion is welcome) the section pins while the projects
 * slide sideways as you scroll down. Everywhere else it is a plain vertical list.
 */
export function WorkGallery({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [pinned, setPinned] = useState(false);
  const [height, setHeight] = useState<number>();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)");
    const apply = () => setPinned(mq.matches);
    const raf = requestAnimationFrame(apply);
    mq.addEventListener("change", apply);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", apply);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!pinned || !section || !track) return;
    let distance = 0;
    let raf = 0;

    const update = () => {
      raf = 0;
      const total = section.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -section.getBoundingClientRect().top / total)) : 0;
      track.style.transform = `translate3d(${-p * distance}px, 0, 0)`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      setActive(Math.round(p * (projects.length - 1)));
    };
    const measure = () => {
      distance = Math.max(0, track.scrollWidth - window.innerWidth);
      setHeight(window.innerHeight + distance);
      update();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const first = requestAnimationFrame(measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(first);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      track.style.transform = "";
    };
  }, [pinned, projects.length]);

  /** Keyboard users: bring a project into view when something inside it gets focus. */
  const focusProject = (i: number) => {
    const section = sectionRef.current;
    if (!pinned || !section) return;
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
      className="dark-section relative"
      style={pinned && height ? { height } : undefined}
    >
      <div className={pinned ? "sticky top-0 flex h-svh flex-col justify-center overflow-hidden" : ""}>
        <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${pinned ? "pt-20" : "pt-24 sm:pt-32"}`}>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel label="Our work" tone="dark" />
              <h2
                id="work-title"
                className="mark-scope mt-5 text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance text-cream"
              >
                Real sites, <Mark>live right now.</Mark>
              </h2>
              <div className="mt-5">
                <TextLink tone="dark" href="/work">
                  All projects <ArrowRight />
                </TextLink>
              </div>
            </div>
            {pinned ? (
              <div className="flex w-56 items-center gap-4 text-sm text-cream-muted" aria-hidden="true">
                <span className="text-lg font-semibold text-cream tabular-nums">
                  0{active + 1}
                  <span className="text-cream-muted"> / 0{projects.length}</span>
                </span>
                <span className="relative h-px flex-1 bg-cream/15">
                  <span ref={barRef} className="absolute inset-0 origin-left scale-x-0 bg-brass-light" />
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <div
          ref={trackRef}
          className={
            pinned
              ? "mt-12 flex w-max gap-14 pr-[12vw] pl-[max(1rem,calc((100vw-72rem)/2+1.5rem))] will-change-transform"
              : "mx-auto mt-14 grid max-w-6xl gap-20 px-4 pb-24 sm:px-6 sm:pb-32"
          }
        >
          {projects.map((project, i) => (
            <article
              key={project.name}
              onFocusCapture={(e) => (e.target as Element).matches(":focus-visible") && focusProject(i)}
              className={`grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12 ${pinned ? "w-[min(1040px,78vw)]" : ""}`}
            >
              <Link
                href={`/work/${project.slug}`}
                tabIndex={-1}
                aria-hidden="true"
                className="group relative mb-8 block sm:mb-10"
              >
                <BrowserFrame url={project.url ? new URL(project.url).host.replace(/^www\./, "") : undefined}>
                  <div className="relative aspect-[16/10] overflow-hidden bg-raised">
                    {project.image ? (
                      <Image
                        src={project.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 600px, 100vw"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    ) : null}
                  </div>
                </BrowserFrame>
                {project.mobileImage ? (
                  <PhoneFrame
                    src={project.mobileImage}
                    sizes="(min-width: 1024px) 140px, 24vw"
                    className="absolute right-2 -bottom-8 w-[23%] rotate-[4deg] transition-transform duration-700 group-hover:-translate-y-2 sm:right-0 sm:-bottom-10 lg:-right-4"
                  />
                ) : null}
              </Link>

              <div>
                <p className="text-[12px] font-semibold tracking-[0.16em] text-brass-light uppercase">
                  {project.client} · {project.year}
                </p>
                <h3 className="mt-3 text-[clamp(1.9rem,3vw,2.6rem)] leading-tight font-semibold tracking-[-0.035em] text-cream">
                  {project.name}
                </h3>
                <p className="mt-4 text-[17px] leading-relaxed text-cream-muted">{project.summary}</p>
                {project.results?.length ? (
                  <ul className="mt-5 grid gap-2 text-[15px] text-cream/90">
                    {project.results.map((r) => (
                      <li key={r} className="flex gap-2.5">
                        <Check className="mt-0.5 size-4 shrink-0 text-brass-light" />
                        {r}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <ul className="mt-6 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-cream/20 px-3 py-1 text-sm text-cream-muted">
                      {tag}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3">
                  <TextLink tone="dark" href={`/work/${project.slug}`}>
                    See the project <ArrowRight />
                  </TextLink>
                  {project.url ? (
                    <TextLink tone="dark" href={project.url} target="_blank" rel="noreferrer">
                      Visit {project.name} <ArrowUpRight />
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
