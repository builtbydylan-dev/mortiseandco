import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { LayeronBooking } from "@/components/layeron-booking";
import { PageHero } from "@/components/page-parts";
import { ArrowRight, ArrowUpRight, TextLink } from "@/components/ui";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Book a project",
  description: `Pick a website package and start your project with ${site.name}. One-page websites are $200 and full websites start at $500. You’ll hear back ${site.replyTime}.`,
  path: "/book",
});

/**
 * What happens on the booking form, shown beside it. Layeron's form is shared with other kinds of
 * businesses, so this says what its time slot and notes box mean here.
 */
const steps: { title: string; body: ReactNode }[] = [
  {
    title: "Pick a package",
    body: (
      <>
        Each one lists what’s included. Not sure which fits?{" "}
        <TextLink href="/contact" className="text-[15px]">
          Ask us first
        </TextLink>
      </>
    ),
  },
  {
    title: "Choose a time",
    body: "That’s your free intro call: a no-pressure chat about your business and what the website needs to do.",
  },
  {
    title: "Add your details",
    body: "In the notes, tell us what your business or ministry does, the website you have now (if any) and any deadline.",
  },
  {
    title: "Dylan confirms",
    body: `You’ll hear back ${site.replyTime} to confirm the call.`,
  },
];

/**
 * mortiseandco.com/book: the Layeron booking form, right on the site (see `layeronId` in
 * src/content/site.ts). The "Choose a package" buttons and mortiseandco.com/start lead here.
 * Links made by `prefilledBookingUrl` (src/lib/booking-link.ts) open it with details filled in.
 */
export default function BookPage() {
  if (!site.layeronId || !site.signupUrl) notFound();
  return (
    <main id="main">
      <PageHero
        crumbs={[{ name: "Book", path: "/book" }]}
        label="Book"
        title="Pick a package and get started"
        mark={{ word: "started", kind: "underline" }}
        intro="Choose a package and a time for your free intro call, and tell us a little about your project."
      >
        <div className="mt-14 grid gap-x-8 gap-y-10 sm:mt-16 lg:grid-cols-12">
          <section aria-labelledby="booking-steps" className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <h2 id="booking-steps" className="text-[14px] font-medium text-muted">
                How booking works
              </h2>
              <ol className="mt-4 border-b border-line">
                {steps.map((step, i) => (
                  <li key={step.title} className="grid grid-cols-[1.75rem_1fr] border-t border-line py-4">
                    <span aria-hidden="true" className="font-serif text-[22px] leading-none text-walnut italic">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="text-[16px] font-semibold text-fg">{step.title}</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-muted">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
          <div className="lg:col-span-9">
            <LayeronBooking account={site.layeronId} fallbackUrl={site.signupUrl} />
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-[15px]">
              <TextLink href="/services#website-package">
                What’s in each package <ArrowRight />
              </TextLink>
              <TextLink href="/contact">
                Ask a question first <ArrowRight />
              </TextLink>
              <TextLink href={site.signupUrl} target="_blank" rel="noreferrer">
                Open the booking on Layeron <ArrowUpRight />
              </TextLink>
            </div>
          </div>
        </div>
      </PageHero>
    </main>
  );
}
