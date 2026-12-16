import { CtaBand, JsonLd, PageHero } from "@/components/page-parts";
import { ProjectCard } from "@/components/project-card";
import { ArrowRight, ButtonLink, Mark } from "@/components/ui";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

export const metadata = pageMetadata({
  title: "Our work",
  description:
    "Websites we've designed and built for small businesses and ministries, including Ministry Roots, The Well Productions, MAVON Beauty and Samudio Auto. All live now.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <main id="main">
      <PageHero
        crumbs={[{ name: "Work", path: "/work" }]}
        label="Our work"
        title={
          <>
            Real sites, <Mark>live right now</Mark>
          </>
        }
        intro="Websites we've designed and built for businesses and ministries. Every one is live, so you can click through and try it yourself."
        actions={
          <ButtonLink href="/contact">
            Start your project <ArrowRight />
          </ButtonLink>
        }
      />

      <section aria-label="Projects">
        <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-20 px-4 pb-24 sm:px-6 sm:pb-28 md:grid-cols-2 lg:gap-x-16 lg:pb-32">
          {projects.map((project) => (
            <div key={project.slug} className="reveal">
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </section>

      <CtaBand secondary={{ label: "Our services", href: "/services" }} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Our work",
          url: `${siteUrl}/work`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: projects.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${siteUrl}/work/${p.slug}`,
              name: p.name,
            })),
          },
        }}
      />
    </main>
  );
}
