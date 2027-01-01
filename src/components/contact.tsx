import Image from "next/image";
import { bookingHref, site } from "@/content/site";
import { ContactForm } from "./contact-form";
import { Mark } from "./marks";
import { BookingArrow } from "./services";
import { Section, SocialIcon, TextLink } from "./ui";

const reply = site.replyTime.charAt(0).toUpperCase() + site.replyTime.slice(1);

const nextSteps = [
  { title: "We reply", body: `${reply}, usually with a couple of questions.` },
  { title: "A free intro call", body: "We talk through your goals, timing and budget. No pressure." },
  { title: "A written quote", body: "The scope and the price, in writing. You decide from there." },
];

/** Homepage section with the contact form. */
export function Contact() {
  return (
    <Section
      id="contact"
      label="Contact"
      tone="walnut"
      title={
        <>
          Tell us about your{" "}
          <Mark kind="circle" className="text-honey">
            project
          </Mark>
        </>
      }
      intro="A few lines is plenty. There’s no commitment, just a conversation."
    >
      <ContactPanel tone="dark" />
    </Section>
  );
}

/**
 * What happens next, who replies, and the form. `headingLevel` keeps headings in order on each page;
 * `tone="dark"` is for the walnut section on the homepage.
 */
export function ContactPanel({
  headingLevel = "h3",
  tone = "light",
}: {
  headingLevel?: "h2" | "h3";
  tone?: "light" | "dark";
}) {
  const Heading = headingLevel;
  const dark = tone === "dark";
  const muted = dark ? "text-cream-muted" : "text-muted";
  const rule = dark ? "border-cream/20" : "border-fg/15";
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-8">
      <div className="lg:col-span-4">
        <Heading className={`text-[14px] font-medium ${muted}`}>What happens next</Heading>
        <ol className={`mt-4 border-b ${rule}`}>
          {nextSteps.map((step, i) => (
            <li key={step.title} className={`grid grid-cols-[2.25rem_1fr] gap-x-3 border-t py-4 ${rule}`}>
              <span
                aria-hidden="true"
                className={`font-serif text-[1.9rem] leading-[0.9] italic ${dark ? "text-honey" : "text-walnut"}`}
              >
                {i + 1}
              </span>
              <div>
                <p className="leading-snug font-semibold">{step.title}</p>
                <p className={`mt-1 text-[15px] leading-relaxed ${muted}`}>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex items-center gap-4">
          <Image
            src={site.avatar}
            alt=""
            width={56}
            height={56}
            className="size-12 shrink-0 rounded-full object-cover"
          />
          <p className={`text-[15px] leading-snug ${muted}`}>
            <span className={`block font-semibold ${dark ? "text-cream" : "text-fg"}`}>
              You’ll hear back from {site.owner.split(" ")[0]}.
            </span>
            {reply}.
          </p>
        </div>

        {bookingHref ? (
          <div className={`mt-8 border-t pt-6 ${rule}`}>
            <p className={`font-semibold ${dark ? "text-cream" : "text-fg"}`}>Already know what you need?</p>
            <p className={`mt-1 text-[15px] leading-relaxed ${muted}`}>
              Pick a package and a time for your free intro call.
            </p>
            <p className="mt-3">
              <TextLink href={bookingHref} tone={dark ? "dark" : "light"}>
                Choose a package <BookingArrow />
              </TextLink>
            </p>
          </div>
        ) : null}
      </div>

      <div
        className={`rounded-lg bg-surface p-6 text-fg sm:p-9 lg:col-span-7 lg:col-start-6 lg:row-span-2 ${
          dark ? "shadow-[8px_8px_0_0_var(--color-honey)]" : "border border-fg/10"
        }`}
      >
        <ContactForm />
      </div>

      {/* After the form on a phone, and beside it when there's room. */}
      <div className={`self-start border-t pt-6 lg:col-span-4 ${rule}`}>
        <p className={`font-semibold ${dark ? "text-cream" : "text-fg"}`}>Not ready yet?</p>
        <p className={`mt-1 text-[15px] leading-relaxed ${muted}`}>Follow along, and say hi whenever you like.</p>
        <p className="mt-3 flex flex-wrap gap-x-7 gap-y-2">
          {site.social.map(({ name, href }) => (
            <TextLink key={name} href={href} target="_blank" rel="noreferrer" tone={dark ? "dark" : "light"}>
              <SocialIcon name={name} /> {name}
            </TextLink>
          ))}
        </p>
      </div>
    </div>
  );
}
