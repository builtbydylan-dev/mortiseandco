import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { ArrowRight, ArrowUpRight, PhoneFrame, ScreenFrame, TextLink } from "./ui";

export const hostOf = (url: string) => new URL(url).host.replace(/^www\./, "");

/** A project's screenshots: the site on a computer screen, with the phone version in front. */
export function ProjectShowcase({
  project,
  sizes,
  phoneSizes,
  preload = false,
  className = "",
}: {
  project: Project;
  sizes: string;
  phoneSizes: string;
  preload?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative ${project.mobileImage ? "mb-8 sm:mb-10" : ""} ${className}`}>
      <ScreenFrame className={preload ? undefined : "unveil"}>
        <div className="relative aspect-[16/10]">
          {project.image ? (
            <Image
              src={project.image}
              alt={`The ${project.name} website on a computer`}
              fill
              sizes={sizes}
              preload={preload}
              className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
            />
          ) : null}
        </div>
      </ScreenFrame>
      {project.mobileImage ? (
        <PhoneFrame
          src={project.mobileImage}
          alt={`The ${project.name} website on a phone`}
          sizes={phoneSizes}
          className="absolute right-3 -bottom-8 w-[22%] transition-transform duration-700 group-hover:-translate-y-2 sm:-bottom-10 lg:-right-4"
        />
      ) : null}
    </div>
  );
}

/** A project in a grid: screenshots, name, what it needed to do, and links. */
export function ProjectCard({ project, headingLevel = "h2" }: { project: Project; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="flex flex-col">
      <Link href={`/work/${project.slug}`} tabIndex={-1} aria-hidden="true" data-cursor="View" className="group block">
        <ProjectShowcase project={project} sizes="(min-width: 1024px) 580px, 100vw" phoneSizes="(min-width: 1024px) 130px, 24vw" />
      </Link>
      <p className="mt-7 text-[14px] text-muted">
        {project.client} · {project.year}
      </p>
      <Heading className="heading mt-2 text-[clamp(1.9rem,3vw,2.6rem)]">
        <Link href={`/work/${project.slug}`} className="decoration-1 underline-offset-[6px] hover:underline">
          {project.name}
        </Link>
      </Heading>
      <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-muted">{project.goal}</p>
      <p className="mt-3 text-[14px] text-muted">{project.tags.join(" / ")}</p>
      <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
        <TextLink href={`/work/${project.slug}`}>
          See the project <ArrowRight />
        </TextLink>
        {project.url ? (
          <TextLink href={project.url} target="_blank" rel="noreferrer">
            Visit the site <ArrowUpRight />
          </TextLink>
        ) : null}
      </div>
    </article>
  );
}
