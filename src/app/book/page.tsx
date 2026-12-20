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
 * mortiseandco.com/book: the Layeron booking form, right on the site (see `layeronId` in
 * src/content/site.ts). The "Choose a package" buttons and mortiseandco.com/start lead here.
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
        intro={`Choose a package and tell us about your project. Dylan will look it over and get back to you ${site.replyTime}.`}
      >
        <div className="mt-14 grid gap-x-8 sm:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-9 lg:col-start-4">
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
