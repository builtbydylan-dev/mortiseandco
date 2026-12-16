import Image from "next/image";
import type { ComponentType, SVGProps } from "react";
import { principles } from "@/content/process";
import { site } from "@/content/site";
import { ArrowRight, Bolt, Chat, Handshake, Key, Mark, Section, TextLink } from "./ui";

/** Tools we actually use. */
export const tools = ["Next.js", "React", "Firebase", "Vercel", "Cloudflare", "Canva"];

/** One icon per principle, in the order they appear in src/content/process.ts. */
const principleIcons: ComponentType<SVGProps<SVGSVGElement>>[] = [Handshake, Bolt, Chat, Key];

/** Homepage section, with a link to the full About page. */
export function About() {
  return (
    <Section
      id="about"
      label="About"
      tone="cream"
      title={
        <>
          Meet <Mark>Dylan</Mark>, our founder
        </>
      }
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

/** Photo, bio, why work with us and tools. Headings start at h3 (inside a section's h2). */
export function AboutBody() {
  return (
    <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,400px)_1fr] lg:gap-20">
      <figure className="mx-auto w-full max-w-[400px] lg:sticky lg:top-28 lg:mx-0 lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-line shadow-[0_40px_80px_-40px_rgb(28_21_16_/_0.6)]">
          <Image
            src={site.photo}
            alt="Dylan Hovanec, smiling, outdoors in front of a pine tree"
            fill
            sizes="(min-width: 440px) 400px, 90vw"
            className="object-cover"
          />
          <figcaption className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl bg-surface/95 px-5 py-4 shadow-lg backdrop-blur">
            <span>
              <span className="block text-lg leading-tight font-semibold tracking-[-0.02em]">{site.owner}</span>
              <span className="mt-0.5 block text-sm text-muted">Founder · {site.location}</span>
            </span>
            <span className="shrink-0 rounded-full bg-honey px-3 py-1 text-[12px] font-semibold text-walnut">
              Your contact
            </span>
          </figcaption>
        </div>
      </figure>

      <div>
        <p className="text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.3] font-medium tracking-[-0.03em] text-balance">
          When you work with Mortise &amp; Co., you work with Dylan directly: from the first call to launch day,
          and long after.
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

        <h3 className="mt-14 text-[13px] font-semibold tracking-[0.16em] text-muted uppercase">Why work with us</h3>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {principles.map((p, i) => {
            const Icon = principleIcons[i] ?? Handshake;
            return (
              <li key={p.title} className="rounded-2xl border border-line bg-surface p-6">
                <span className="flex size-10 items-center justify-center rounded-xl bg-honey text-walnut">
                  <Icon className="size-5" />
                </span>
                <h4 className="mt-4 text-[1.15rem] leading-snug font-semibold tracking-[-0.02em]">{p.title}</h4>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.body}</p>
              </li>
            );
          })}
        </ul>

        <h3 className="mt-12 text-[13px] font-semibold tracking-[0.16em] text-muted uppercase">Tools we use</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {tools.map((t) => (
            <li key={t} className="rounded-full border border-line-strong bg-surface px-4 py-1.5 text-[15px] font-medium">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
