import { AboutBody, workWithTitle } from "@/components/about";
import { CtaBand, PageHero } from "@/components/page-parts";
import { ArrowRight, ButtonLink, Section, TextLink } from "@/components/ui";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About us",
  description:
    "Mortise & Co. is a small web studio in Northeast Ohio, founded by Dylan Hovanec. You work with Dylan directly, with our designer on hand for logos and branding.",
  path: "/about",
});

const team = [
  {
    name: site.owner,
    role: "Founder · Design and development",
    body: "Plans, designs and builds every site, and stays your main contact after launch.",
  },
  {
    name: "Our designer",
    role: "Logos and branding",
    body: "Designs logos, colors and type, so your website and your brand look like they belong together.",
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
        id="team"
        label="The team"
        title="A small team, on purpose"
        intro="You won’t be passed between departments. Dylan is your contact from start to finish, with our designer on hand for logos and branding."
      >
        <ul className="border-b border-line-strong">
          {team.map((person) => (
            <li key={person.name} className="grid gap-x-8 gap-y-3 border-t border-line-strong py-7 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h3 className="heading text-[clamp(1.7rem,2.4vw,2.1rem)]">{person.name}</h3>
                <p className="mt-1 text-[14px] text-muted">{person.role}</p>
              </div>
              <p className="max-w-xl text-[17px] leading-relaxed text-muted lg:col-span-7 lg:col-start-6 lg:pt-1">
                {person.body}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand />
    </main>
  );
}
