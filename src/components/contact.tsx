import Image from "next/image";
import { site } from "@/content/site";
import { ContactForm } from "./contact-form";
import { ArrowUpRight, Instagram, Section } from "./ui";

const reply = site.replyTime.charAt(0).toUpperCase() + site.replyTime.slice(1);

const nextSteps = [
  { title: "We reply", body: `${reply}, usually with a couple of questions.` },
  { title: "A free intro call", body: "We talk through your goals, timing and budget. No pressure." },
  { title: "A written quote", body: "The scope and the price, in writing. You decide from there." },
];

const instagram = site.socials.find((s) => s.label === "Instagram");

/** Homepage section with the contact form. */
export function Contact() {
  return (
    <Section
      id="contact"
      label="Contact"
      tone="honey"
      title="Tell us about your project"
      intro="A few lines is plenty. There's no commitment, just a conversation."
    >
      <ContactPanel />
    </Section>
  );
}

/** What happens next, who replies, and the form. `headingLevel` keeps headings in order on each page. */
export function ContactPanel({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-4">
        <Heading className="text-[14px] font-medium text-muted">What happens next</Heading>
        <ol className="mt-4 border-b border-fg/15">
          {nextSteps.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[2rem_1fr] gap-x-3 border-t border-fg/15 py-4">
              <span aria-hidden="true" className="font-serif text-[1.4rem] leading-none text-walnut">
                {i + 1}
              </span>
              <div>
                <p className="leading-snug font-semibold">{step.title}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex items-center gap-4">
          <Image src={site.avatar} alt="" width={56} height={56} className="size-12 shrink-0 rounded-full object-cover" />
          <p className="text-[15px] leading-snug text-muted">
            <span className="block font-semibold text-fg">You&apos;ll hear back from {site.owner.split(" ")[0]}.</span>
            {reply}.
          </p>
        </div>

        {instagram ? (
          <a
            href={instagram.href}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-walnut underline decoration-walnut/35 decoration-1 underline-offset-[6px] transition-[text-decoration-color] hover:decoration-walnut"
          >
            <Instagram className="size-[18px]" /> Or message us on Instagram <ArrowUpRight className="size-3.5" />
          </a>
        ) : null}
      </div>

      <div className="rounded-lg border border-fg/10 bg-surface p-6 sm:p-9 lg:col-span-7 lg:col-start-6">
        <ContactForm />
      </div>
    </div>
  );
}
