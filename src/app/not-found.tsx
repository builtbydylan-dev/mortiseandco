import type { Metadata } from "next";
import { ArrowRight, ButtonLink, RiseWords, TextLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main id="main" className="site-wrap flex min-h-dvh flex-col justify-center py-32">
      <div className="grid gap-x-8 gap-y-4 border-t border-fg/80 pt-5 lg:grid-cols-12">
        <p className="text-[14px] font-medium text-muted lg:col-span-3 lg:pt-3">Error 404</p>
        <div className="lg:col-span-9">
          <h1 className="display text-[clamp(3rem,8vw,7rem)]">
            <RiseWords text="This page is missing." mark={{ word: "missing.", kind: "underline" }} />
          </h1>
          <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-muted">
            It may have moved, or the link might have a typo.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <ButtonLink href="/">
              Back to the homepage <ArrowRight />
            </ButtonLink>
            <TextLink href="/contact">Contact us</TextLink>
          </div>
        </div>
      </div>
    </main>
  );
}
