import { AboutBody, workWithTitle } from "@/components/about";
import { CtaBand, PageHero } from "@/components/page-parts";
import { ArrowRight, ButtonLink, Section, TextLink } from "@/components/ui";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About us",
  description:
    "Mortise & Co. is a one-person web studio in Northeast Ohio, run by Dylan Hovanec. You work with Dylan directly, from the first call to launch day and after.",
  path: "/about",
});

/** What Dylan does, start to finish. */
const jobs = [
  {
    title: "Websites",
    body: "Planned, designed and built by Dylan, with a live preview link so you can follow along.",
  },
  {
    title: "Logos & branding",
    body: "Logos, colors and type from the same hands, so your website and your brand look like they belong together.",
  },
  {
    title: "After launch",
    body: "Dylan stays your contact, so you never have to explain your website to someone new.",
  },
];

export default function AboutPage() {
  return (
    <main id="main">
      <PageHero
        crumbs={[{ name: "About", path: "/about" }]}
        label="About"
        title="A small studio that builds solid websites"
        mark={{ word: "solid", kind: "underline" }}
        intro={`Mortise & Co. is a small web studio in ${site.location}. We design, build and look after websites for small businesses, churches & ministries, and startups, nearby and anywhere online.`}
        actions={
          <>
            <ButtonLink href="/contact">
              Start a project <ArrowRight />
            </ButtonLink>
            <TextLink href="/work">See our work</TextLink>
          </>
        }
      />

      <Section id="founder" label="Founder" tone="cream" title={workWithTitle}>
        <AboutBody />
      </Section>

      <Section
        id="studio"
        label="The studio"
        title="One person, on purpose"
        intro="You won’t be passed between departments. Dylan does the work, from the first call to launch day and after."
      >
        <ul className="border-b border-line-strong">
          {jobs.map((job) => (
            <li key={job.title} className="grid gap-x-8 gap-y-3 border-t border-line-strong py-7 lg:grid-cols-12">
              <h3 className="heading text-[clamp(1.7rem,2.4vw,2.1rem)] lg:col-span-4">{job.title}</h3>
              <p className="max-w-xl text-[17px] leading-relaxed text-muted lg:col-span-7 lg:col-start-6 lg:pt-1">
                {job.body}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand />
    </main>
  );
}
