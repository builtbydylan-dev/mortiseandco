import Image from "next/image";
import { site } from "@/content/site";
import { ContactForm } from "./contact-form";
import { ArrowUpRight, Instagram, Mark, Section } from "./ui";

const nextSteps = [
  { title: "We read your message", body: `And reply ${site.replyTime}, usually with a couple of questions.` },
  { title: "We have a quick call", body: "Free and no-pressure. We talk goals, timing and what you need." },
  { title: "You get a clear quote", body: "Scope and price in writing. You decide, no hard sell." },
];

const instagram = site.socials.find((s) => s.label === "Instagram");

/** Homepage section with the contact form. */
export function Contact() {
  return (
    <Section
      id="contact"
      label="Contact"
      tone="cream"
      title={
        <>
          Let&apos;s build your <Mark>website</Mark>
        </>
      }
      intro="Tell us a little about your business or ministry and what you need. There's no commitment, just a conversation."
    >
      <ContactPanel />
    </Section>
  );
}

/** What happens next, who replies, and the form. `headingLevel` keeps headings in order on each page. */
export function ContactPanel({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <div>
        <Heading className="text-[13px] font-semibold tracking-[0.16em] text-muted uppercase">What happens next</Heading>
        <ol className="mt-6 grid gap-6">
          {nextSteps.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-walnut text-sm font-semibold text-accent-ink"
              >
                {i + 1}
              </span>
              <div>
                <p className="text-lg leading-snug font-semibold tracking-[-0.02em]">{step.title}</p>
                <p className="mt-1 leading-relaxed text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
          <Image src={site.avatar} alt="" width={56} height={56} className="size-14 rounded-full object-cover" />
          <p className="text-[15px] leading-snug text-muted">
            <span className="block font-semibold text-fg">You&apos;ll hear back from {site.owner.split(" ")[0]}.</span>
            A real reply from a real person, {site.replyTime}.
          </p>
        </div>

        {instagram ? (
          <a
            href={instagram.href}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-walnut underline decoration-brass/50 underline-offset-[6px] transition-colors hover:decoration-brass"
          >
            <Instagram className="size-5" /> Prefer Instagram? Send us a message <ArrowUpRight className="size-3.5" />
          </a>
        ) : null}
      </div>

      <div className="relative rounded-3xl border border-line bg-surface p-6 shadow-[0_40px_90px_-50px_rgb(28_21_16_/_0.6)] sm:p-9">
        <ContactForm />
      </div>
    </div>
  );
}
