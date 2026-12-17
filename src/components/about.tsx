import Image from "next/image";
import { principles } from "@/content/process";
import { site } from "@/content/site";
import { ArrowRight, Section, TextLink } from "./ui";

/** Tools we actually use. */
export const tools = ["Next.js", "React", "Firebase", "Vercel", "Cloudflare", "Canva"];

/** Homepage section, with a link to the full About page. */
export function About() {
  return (
    <Section
      id="about"
      label="About"
      tone="cream"
      title="You'll work with Dylan"
      aside={
        <TextLink href="/about">
          More about us <ArrowRight />
        </TextLink>
      }
    >
      <AboutBody />
    </Section>
  );
}

/** Photo, bio, how we work and tools. Headings start at h3 (inside a section's h2). */
export function AboutBody() {
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
      <figure className="w-full max-w-[420px] lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
        <div className="unveil relative aspect-[4/5] overflow-hidden rounded-md bg-line">
          <Image
            src={site.photo}
            alt="Dylan Hovanec, smiling, outdoors in front of a pine tree"
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 460px) 420px, 90vw"
            className="object-cover"
          />
        </div>
        <figcaption className="mt-3 text-[13px] text-muted">
          {site.owner}, founder of {site.name}
        </figcaption>
      </figure>

      <div className="lg:col-span-7 lg:col-start-6">
        <p className="heading text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.22]">
          When you work with Mortise &amp; Co., you work with Dylan directly, from the first call to launch day and
          after.
        </p>
        <div className="mt-7 max-w-2xl space-y-5 text-[17px] leading-relaxed text-muted">
          <p>
            Dylan is a web developer from {site.location} and a student at Johnson University, studying youth
            ministry and preaching. As the founder of Ministry Roots, Dylan built its website and the Roots app
            for iPhone, Android and the web, so we know what it takes to keep something running well after
            launch day.
          </p>
          <p>
            For logos and branding, we bring in our designer, so your website and your brand look like they
            belong together.
          </p>
        </div>

        <h3 className="mt-14 text-[14px] font-medium text-muted">How we work</h3>
        <dl className="mt-4 border-b border-line-strong">
          {principles.map((p) => (
            <div
              key={p.title}
              className="grid gap-x-8 gap-y-1 border-t border-line-strong py-4 sm:grid-cols-[minmax(0,13rem)_1fr]"
            >
              <dt className="font-semibold">{p.title}</dt>
              <dd className="text-[15px] leading-relaxed text-muted">{p.body}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 text-[15px] leading-relaxed text-muted">
          <span className="font-semibold text-fg">Tools we use: </span>
          {tools.slice(0, -1).join(", ")} and {tools.at(-1)}.
        </p>
      </div>
    </div>
  );
}
