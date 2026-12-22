import { books } from "@/components/bookshelf/books";
import { Bookshelf } from "@/components/bookshelf/bookshelf";
import { ShelfStill } from "@/components/bookshelf/still";
import { Breadcrumbs, CtaBand, JsonLd } from "@/components/page-parts";
import { ProjectCard } from "@/components/project-card";
import { RiseWords, Section, TextLink } from "@/components/ui";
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
      <Bookshelf books={books} still={<ShelfStill />}>
        <Breadcrumbs items={[{ name: "Work", path: "/work" }]} />
        <h1 id="page-title" className="display">
          <RiseWords text="Our work" mark={{ word: "work", kind: "circle" }} />
        </h1>
        <p>
          Websites we’ve designed and built for businesses and ministries, bound as books.
          <span data-live-only=""> Take one out and look inside.</span>
        </p>
        <TextLink href="#projects">See them side by side</TextLink>
      </Bookshelf>

      <Section
        id="projects"
        label="All projects"
        title="Side by side"
        intro="Every one of these is live, so you can click through and try it yourself."
      >
        <div className="grid gap-x-12 gap-y-20 md:grid-cols-2 lg:gap-x-16">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} headingLevel="h3" />
          ))}
        </div>
      </Section>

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
