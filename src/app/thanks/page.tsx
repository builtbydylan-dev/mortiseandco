import type { Metadata } from "next";
import { ArrowRight, ButtonLink, PageTitle, TextLink } from "@/components/ui";
import { site } from "@/content/site";

/**
 * mortiseandco.com/thanks: where people land after booking through Layeron. Set it as the
 * redirect (or "thank you") link in Layeron. It's kept out of search results and the sitemap.
 */
export const metadata: Metadata = {
  title: "Thanks for booking",
  description: `Thanks for booking a project. We’ll be in touch ${site.replyTime}.`,
  robots: { index: false, follow: true },
};

export default function ThanksPage() {
  return (
    <main id="main" className="site-wrap flex min-h-dvh flex-col justify-center py-32">
      <div className="grid gap-x-8 gap-y-4 border-t border-fg/80 pt-5 lg:grid-cols-12">
        <p className="text-[14px] font-medium text-muted lg:col-span-3 lg:pt-3">You’re booked</p>
        <div className="lg:col-span-9">
          <PageTitle
            className="display text-[clamp(3rem,8vw,7rem)]"
            text="Thank you for booking!"
            mark={{ word: "booking!", kind: "underline" }}
          />
          <p className="mt-7 max-w-2xl text-[19px] leading-relaxed text-muted">
            We’re glad you picked {site.name} for your project. Dylan will look over everything you sent and get back
            to you {site.replyTime} with next steps.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <ButtonLink href="/">
              Back to the homepage <ArrowRight />
            </ButtonLink>
            <TextLink href="/process">
              How a project goes <ArrowRight />
            </TextLink>
          </div>
          <p className="mt-12 text-[15px] text-muted">
            Questions before then?{" "}
            <TextLink href="/contact" className="text-[15px]">
              Send us a message
            </TextLink>
          </p>
        </div>
      </div>
    </main>
  );
}
