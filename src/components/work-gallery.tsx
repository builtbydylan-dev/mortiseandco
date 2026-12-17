"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";
import { ArrowRight, ArrowUpRight, PhoneFrame, ScreenFrame, SectionHead, TextLink } from "./ui";

/**
 * Recent work. On wide screens (and when motion is welcome) the section pins while the projects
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

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-title"
      data-header="dark"
      className="relative bg-ink text-cream"
      style={pinned && height ? { height } : undefined}
    >
      <div className={pinned ? "sticky top-0 flex h-svh flex-col justify-center overflow-hidden" : ""}>
        <div className={`site-wrap ${pinned ? "pt-16" : "pt-20 sm:pt-24 lg:pt-28"}`}>
          <SectionHead
            id="work-title"
            label="Work"
            title="Recent work"
            tone="dark"
            aside={
              <div className="flex flex-col gap-4 md:items-end">
                {pinned ? (
                  <div className="flex w-56 items-center gap-4 text-sm text-cream-muted" aria-hidden="true">
                    <span className="font-serif text-xl text-cream tabular-nums">
                      {pad(active + 1)}
                      <span className="text-cream-muted"> / {pad(projects.length)}</span>
                    </span>
                    <span className="relative h-px flex-1 bg-cream/20">
                      <span ref={barRef} className="absolute inset-0 origin-left scale-x-0 bg-brass-light" />
                    </span>
                  </div>
                ) : null}
                <TextLink tone="dark" href="/work">
                  All projects <ArrowRight />
                </TextLink>
              </div>
            }
          />
        </div>

        <div
          ref={trackRef}
          className={
            pinned
              ? "mt-12 flex w-max gap-16 pr-[12vw] pl-[max(3rem,calc((100vw-80rem)/2+3rem))] will-change-transform"
              : "site-wrap mt-14 grid gap-20 pb-24 sm:pb-28"
          }
        >
          {projects.map((project, i) => (
            <article
              key={project.slug}
              onFocusCapture={(e) => (e.target as Element).matches(":focus-visible") && focusProject(i)}
              className={`grid items-center gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12 ${pinned ? "w-[min(1080px,80vw)]" : ""}`}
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
