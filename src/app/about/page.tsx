import Image from "next/image";
import { AboutBody } from "@/components/about";
import { Stats } from "@/components/hero";
import { CtaBand, PageHero } from "@/components/page-parts";
import { ArrowRight, ButtonLink, Mark, Palette, Section } from "@/components/ui";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About us",
  description:
    "Mortise & Co. is a small web studio in Northeast Ohio, founded by Dylan Hovanec. You work with Dylan directly, with our designer on hand for logos and branding.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <main id="main">
      <PageHero
        crumbs={[{ name: "About", path: "/about" }]}
        label="About"
        title={
          <>
            A small studio that builds <Mark>solid websites</Mark>
          </>
        }
        intro={`Mortise & Co. is a small web studio in ${site.location}. We design, build and look after websites for small businesses, churches & ministries, and startups, nearby and anywhere online.`}
        actions={
          <>
            <ButtonLink href="/contact">
              Get a free quote <ArrowRight />
            </ButtonLink>
            <ButtonLink href="/work" variant="secondary">
              See our work
            </ButtonLink>
          </>
        }
      >
        <div className="mt-16">
          <Stats />
        </div>
      </PageHero>

      <Section
        id="founder"
        label="Founder"
        tone="cream"
        title={
          <>
            Meet <Mark>Dylan</Mark>, our founder
          </>
        }
      >
        <AboutBody />
      </Section>

      <Section
        id="team"
        label="The team"
        title={
          <>
            A small team, <Mark>on purpose</Mark>
          </>
        }
        intro="You won't be passed between departments. Dylan is your point of contact from start to finish, with our designer on hand for logos and branding."
      >
        <ul className="grid gap-5 md:grid-cols-2">
          <li className="flex gap-5 rounded-3xl border border-line bg-surface p-7">
            <Image src={site.avatar} alt="" width={72} height={72} className="size-[72px] shrink-0 rounded-full object-cover" />
            <div>
              <h3 className="text-xl leading-snug font-semibold tracking-[-0.02em]">{site.owner}</h3>
              <p className="mt-1 text-[15px] font-medium text-brass-deep">Founder · Design & development</p>
              <p className="mt-3 leading-relaxed text-muted">
                Plans, designs and builds every site, and stays your main contact after launch.
              </p>
            </div>
          </li>
          <li className="flex gap-5 rounded-3xl border border-line bg-surface p-7">
            <span className="flex size-[72px] shrink-0 items-center justify-center rounded-full bg-honey text-walnut">
              <Palette className="size-8" />
            </span>
            <div>
              <h3 className="text-xl leading-snug font-semibold tracking-[-0.02em]">Our designer</h3>
              <p className="mt-1 text-[15px] font-medium text-brass-deep">Logos & branding</p>
              <p className="mt-3 leading-relaxed text-muted">
                Designs logos, colors and type, so your website and your brand look like they belong together.
              </p>
            </div>
          </li>
        </ul>
      </Section>

      <CtaBand />
    </main>
  );
}
