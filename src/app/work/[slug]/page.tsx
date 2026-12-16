import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, JsonLd, PageHero } from "@/components/page-parts";
import { hostOf, ProjectShowcase } from "@/components/project-card";
import { ArrowRight, ArrowUpRight, ButtonLink, Check, Mark, PhoneFrame, SectionLabel, TextLink } from "@/components/ui";
import { getProject, projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({ title: `${project.name} website`, description: project.description, path: `/work/${slug}` });
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  const others = projects.filter((p) => p.slug !== project.slug);

  return (
    <main id="main">
      <PageHero
        crumbs={[
          { name: "Work", path: "/work" },
          { name: project.name, path: `/work/${project.slug}` },
        ]}
        label={`${project.client} · ${project.year}`}
        title={project.name}
        intro={project.summary}
        actions={
          <>
            {project.url ? (
              <ButtonLink href={project.url} target="_blank" rel="noreferrer">
                Visit {hostOf(project.url)} <ArrowUpRight />
              </ButtonLink>
            ) : null}
            <ButtonLink href="/contact" variant="secondary">
              Start a project like this
            </ButtonLink>
          </>
        }
      >
        <div className="mt-16 lg:mt-20">
          <ProjectShowcase
            project={project}
            sizes="(min-width: 1152px) 1104px, 100vw"
            phoneSizes="(min-width: 1024px) 254px, 24vw"
            preload
          />
        </div>
      </PageHero>

      <section aria-labelledby="built-title">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-20">
          <div className="reveal">
            <SectionLabel label="The goal" />
            <p className="mt-5 text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.25] font-medium tracking-[-0.03em] text-balance">
              {project.goal}
            </p>
            <h2 className="mt-12 text-[13px] font-semibold tracking-[0.16em] text-muted uppercase">Services</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-line-strong bg-surface px-4 py-1.5 text-[15px] font-medium">
                  {tag}
                </li>
              ))}
            </ul>
          </div>

          <div className="reveal">
            <h2 id="built-title" className="text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-semibold tracking-[-0.03em]">
              What we built
            </h2>
            <ul className="mt-6 grid gap-3">
              {project.highlights.map((h) => (
                <li key={h} className="flex gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-[16px]">
                  <span className="mt-px flex size-6 shrink-0 items-center justify-center rounded-full bg-honey text-walnut">
                    <Check className="size-3.5" />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
            {project.results?.length ? (
              <>
                <h2 className="mt-12 text-[clamp(1.5rem,2.4vw,1.9rem)] leading-tight font-semibold tracking-[-0.03em]">
                  Where it is now
                </h2>
                <ul className="mt-5 grid gap-3">
                  {project.results.map((r) => (
                    <li key={r} className="flex gap-3 text-[16px] leading-relaxed">
                      <Check className="mt-1 size-4 shrink-0 text-brass-deep" />
                      {r}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        </div>
      </section>

      {project.mobileImage ? (
        <section aria-labelledby="phone-title" className="overflow-hidden bg-raised">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-24 md:grid-cols-[minmax(0,300px)_1fr] lg:gap-20">
            <PhoneFrame
              src={project.mobileImage}
              alt={`The ${project.name} website on a phone`}
              sizes="(min-width: 768px) 300px, 70vw"
              className="reveal mx-auto w-[min(300px,70vw)] -rotate-2"
            />
            <div className="reveal">
              <SectionLabel label="On a phone" />
              <h2
                id="phone-title"
                className="mark-scope mt-5 text-[clamp(2rem,4vw,3rem)] leading-[1.06] font-semibold tracking-[-0.04em] text-balance"
              >
                Made for the phone <Mark>in their pocket</Mark>
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                Every site we build is designed for phones first, then for tablets and computers, so it&apos;s quick
                and easy to use wherever people find you.
              </p>
              {project.url ? (
                <div className="mt-7">
                  <TextLink href={project.url} target="_blank" rel="noreferrer">
                    Try it on your phone: {hostOf(project.url)} <ArrowUpRight />
                  </TextLink>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="more-title">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="more-title" className="text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-semibold tracking-[-0.03em]">
              More of our work
            </h2>
            <TextLink href="/work">
              All projects <ArrowRight />
            </TextLink>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/work/${p.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-[0_24px_50px_-34px_rgb(28_21_16_/_0.5)]"
                >
                  <span className="relative block aspect-[16/10] overflow-hidden border-b border-line bg-raised">
                    {p.image ? (
                      <Image
                        src={p.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    ) : null}
                  </span>
                  <span className="flex flex-1 flex-col p-6">
                    <span className="text-[12px] font-semibold tracking-[0.16em] text-brass-deep uppercase">{p.client}</span>
                    <span className="mt-2 text-xl font-semibold tracking-[-0.02em]">{p.name}</span>
                    <span className="mt-auto inline-flex items-center gap-2 pt-4 text-[15px] font-semibold text-walnut">
                      {p.slug === next.slug ? "Next project" : "See the project"} <ArrowRight />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        title={
          <>
            Want a site <Mark>like this</Mark>?
          </>
        }
        secondary={{ label: "Our services", href: "/services" }}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: `${project.name} website`,
          description: project.description,
          url: `${siteUrl}/work/${project.slug}`,
          ...(project.image ? { image: `${siteUrl}${project.image}` } : {}),
          ...(project.url ? { sameAs: project.url } : {}),
          dateCreated: String(project.year),
          creator: { "@id": `${siteUrl}/#business` },
        }}
      />
    </main>
  );
}
