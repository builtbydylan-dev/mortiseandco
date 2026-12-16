import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { ArrowRight, ArrowUpRight, BrowserFrame, PhoneFrame, TextLink } from "./ui";

export const hostOf = (url: string) => new URL(url).host.replace(/^www\./, "");

/** A project's screenshots: the site in a browser window, with the phone version in front. */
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
      <BrowserFrame url={project.url ? hostOf(project.url) : undefined}>
        <div className="relative aspect-[16/10] overflow-hidden bg-raised">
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
      </BrowserFrame>
      {project.mobileImage ? (
        <PhoneFrame
          src={project.mobileImage}
          alt={`The ${project.name} website on a phone`}
          sizes={phoneSizes}
          className="absolute right-2 -bottom-8 w-[23%] rotate-[4deg] transition-transform duration-700 group-hover:-translate-y-2 sm:right-0 sm:-bottom-10 lg:-right-4"
        />
      ) : null}
    </div>
  );
}

/** A project in a grid: screenshots, name, summary and links. */
export function ProjectCard({ project, headingLevel = "h2" }: { project: Project; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="flex flex-col">
      <Link href={`/work/${project.slug}`} tabIndex={-1} aria-hidden="true" className="group block">
        <ProjectShowcase project={project} sizes="(min-width: 1024px) 540px, 100vw" phoneSizes="(min-width: 1024px) 124px, 24vw" />
      </Link>
      <p className="mt-6 text-[12px] font-semibold tracking-[0.16em] text-brass-deep uppercase">
        {project.client} · {project.year}
      </p>
      <Heading className="mt-2 text-[clamp(1.6rem,2.6vw,2.1rem)] leading-tight font-semibold tracking-[-0.03em]">
        <Link href={`/work/${project.slug}`} className="transition-colors hover:text-walnut">
          {project.name}
        </Link>
      </Heading>
      <p className="mt-3 text-[16px] leading-relaxed text-muted">{project.goal}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <li key={tag} className="rounded-full border border-line-strong px-3 py-1 text-sm text-muted">
            {tag}
          </li>
        ))}
      </ul>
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
