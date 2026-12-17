import { CtaBand, JsonLd, PageHero } from "@/components/page-parts";
import { ProjectCard } from "@/components/project-card";
import { ArrowRight, ButtonLink } from "@/components/ui";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

export const metadata = pageMetadata({
  title: "Our work",
  description:
    "Websites we’ve designed and built for small businesses and ministries, including Ministry Roots, The Well Productions, MAVON Beauty and Samudio Auto. All live now.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <main id="main">
      <PageHero
        crumbs={[{ name: "Work", path: "/work" }]}
        label="Our work"
        title="Our work"
        mark={{ word: "work", kind: "circle" }}
        intro="Websites we’ve designed and built for businesses and ministries. Every one is live, so you can click through and try it yourself."
        actions={
          <ButtonLink href="/contact">
            Start a project <ArrowRight />
          </ButtonLink>
        }
      />

      <section aria-label="Projects">
        <div className="site-wrap grid gap-x-12 gap-y-20 pb-20 sm:pb-24 md:grid-cols-2 lg:gap-x-16 lg:pb-28">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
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
