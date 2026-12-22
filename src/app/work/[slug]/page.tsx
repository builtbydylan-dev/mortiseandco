import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, JsonLd, PageHero } from "@/components/page-parts";
import { hostOf, ProjectShowcase } from "@/components/project-card";
import { ArrowRight, ArrowUpRight, ButtonLink, PhoneFrame, ScreenFrame, TextLink } from "@/components/ui";
import { getProject, projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

/** Every project's page is made ahead of time and comes at once, so links to it can do without a placeholder. */
export const instant = false;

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
            <TextLink href="/contact">
              Start a project like this <ArrowRight />
            </TextLink>
          </>
        }
      >
        <div className="mt-14 lg:mt-20">
          <ProjectShowcase
            project={project}
            sizes="(min-width: 1280px) 1184px, 100vw"
            phoneSizes="(min-width: 1024px) 260px, 24vw"
            preload
          />
        </div>
      </PageHero>

      <section aria-labelledby="built-title">
        <div className="site-wrap pb-20 sm:pb-24 lg:pb-28">
          <div className="grid gap-x-8 gap-y-12 border-t border-fg/80 pt-5 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-[14px] font-medium text-muted">The goal</h2>
              <p className="heading mt-4 text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.22]">{project.goal}</p>
              <h2 className="mt-10 text-[14px] font-medium text-muted">Services</h2>
              <p className="mt-2 text-[16px]">{project.tags.join(" / ")}</p>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <h2 id="built-title" className="text-[14px] font-medium text-muted">
                What we built
              </h2>
              <ul className="mt-4 border-b border-line-strong">
                {project.highlights.map((h) => (
                  <li key={h} className="flex gap-3 border-t border-line-strong py-3.5 text-[16px] leading-snug">
                    <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-brass" />
                    {h}
                  </li>
                ))}
              </ul>
              {project.results?.length ? (
                <>
                  <h2 className="mt-10 text-[14px] font-medium text-muted">Where it is now</h2>
                  <ul className="mt-4 grid gap-2.5">
                    {project.results.map((r) => (
                      <li key={r} className="flex gap-3 text-[16px] leading-relaxed">
                        <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-brass" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {project.mobileImage ? (
        <section aria-labelledby="phone-title" className="overflow-hidden bg-raised">
          <div className="site-wrap grid items-center gap-12 py-20 sm:py-24 md:grid-cols-12 md:gap-8 lg:py-28">
            <PhoneFrame
              src={project.mobileImage}
              alt={`The ${project.name} website on a phone`}
              sizes="(min-width: 768px) 300px, 70vw"
              className="mx-auto w-[min(300px,70vw)] md:col-span-5 lg:col-span-4"
            />
            <div className="md:col-span-7 lg:col-span-6 lg:col-start-6">
              <p className="text-[14px] font-medium text-muted">On a phone</p>
              <h2 id="phone-title" className="heading mt-4 text-[clamp(2.2rem,4.4vw,3.6rem)]">
                Built for phones first
              </h2>
              <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-muted">
                Every site we build is designed for phones first, then for tablets and computers, so it’s quick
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
        <div className="site-wrap py-20 sm:py-24 lg:py-28">
          <div className="flex flex-col gap-4 border-t border-fg/80 pt-5 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="more-title" className="heading text-[clamp(2rem,3.6vw,3rem)]">
              More of our work
            </h2>
            <TextLink href="/work">
              All projects <ArrowRight />
            </TextLink>
          </div>
          <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} data-cursor="View" className="group block">
                  <ScreenFrame>
                    <span className="relative block aspect-[16/10]">
                      {p.image ? (
                        <Image
                          src={p.image}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                          className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      ) : null}
                    </span>
                  </ScreenFrame>
                  <span className="mt-4 block text-[14px] text-muted">{p.client}</span>
                  <span className="heading mt-1 block text-[1.75rem] decoration-1 underline-offset-[5px] group-hover:underline">
                    {p.name}
                  </span>
                  <span className="mt-3 inline-flex items-center gap-2 text-[15px] font-semibold text-walnut">
                    {p.slug === next.slug ? "Next project" : "See the project"} <ArrowRight />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title="Want a site like this?" secondary={{ label: "Our services", href: "/services" }} />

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
