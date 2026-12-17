import Image from "next/image";
import { principles } from "@/content/process";
import { site } from "@/content/site";
import { Mark } from "./marks";
import { ArrowRight, Section, TextLink } from "./ui";

/** "You'll work with Dylan", with Dylan underlined. */
export const workWithTitle = (
  <>
    You’ll work with <Mark kind="underline" className="text-brass">{site.owner.split(" ")[0]}</Mark>
  </>
);

/** Tools we actually use. */
export const tools = ["Next.js", "React", "Firebase", "Vercel", "Cloudflare", "Canva"];

/** Homepage section, with a link to the full About page. */
export function About() {
  return (
    <Section
      id="about"
      label="About"
      tone="cream"
      title={workWithTitle}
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
      <div className="w-full max-w-[400px] px-2 pt-3 lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
        <figure className="polaroid">
          <span aria-hidden="true" className="tape" />
          <div className="relative aspect-[4/5] overflow-hidden bg-line">
            <Image
              src={site.photo}
              alt="Dylan Hovanec, smiling, outdoors in front of a pine tree"
              fill
              sizes="(min-width: 1024px) 360px, (min-width: 460px) 380px, 85vw"
              className="object-cover"
            />
          </div>
          <figcaption className="absolute inset-x-0 bottom-0 flex h-16 items-center justify-center px-4 text-center font-hand text-[1.65rem] leading-none font-semibold text-walnut">
            {site.owner}, founder
          </figcaption>
        </figure>
      </div>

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
