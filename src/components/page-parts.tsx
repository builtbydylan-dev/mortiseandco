import Link from "next/link";
import type { ReactNode } from "react";
import { bookingHref, site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import { Mark, type MarkKind } from "./marks";
import { ArrowRight, ArrowUpRight, ButtonLink, RiseWords, TextLink } from "./ui";

/** Structured data for search engines (schema.org JSON-LD). */
export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

export type Crumb = { name: string; path: string };

/** "Home / Work / MAVON Beauty", plus the matching BreadcrumbList for search results. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-muted">
          {all.map((c, i) => {
            const last = i === all.length - 1;
            return (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 ? (
                  <span aria-hidden="true" className="text-line-strong">
                    /
                  </span>
                ) : null}
                {last ? (
                  <span aria-current="page" className="text-fg">
                    {c.name}
                  </span>
                ) : (
                  <Link href={c.path} className="decoration-1 underline-offset-4 transition-colors hover:text-fg hover:underline">
                    {c.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            item: c.path === "/" ? siteUrl : `${siteUrl}${c.path}`,
          })),
        }}
      />
    </>
  );
}

/** The top of an inner page: breadcrumbs, then a ruled head with the page's one h1, intro and buttons. */
export function PageHero({
  crumbs,
  label,
  title,
  mark,
  intro,
  actions,
  children,
}: {
  crumbs: Crumb[];
  label: string;
  title: string;
  /** One word of the title to underline or circle by hand once it lands. */
  mark?: { word: string; kind: MarkKind };
  intro?: ReactNode;
  actions?: ReactNode;
  /** Anything shown under the intro, still inside the hero (an image, a list). */
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby="page-title" data-tone="plain">
      <div className="site-wrap pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 grid gap-x-8 gap-y-4 border-t border-fg/80 pt-5 lg:grid-cols-12">
          <p className="text-[14px] font-medium text-muted lg:col-span-3 lg:pt-3">{label}</p>
          <div className="lg:col-span-9">
            <h1 id="page-title" className="display text-[clamp(2.9rem,6.6vw,6rem)]">
              <RiseWords text={title} mark={mark} />
            </h1>
            {intro ? <p className="mt-7 max-w-2xl text-[19px] leading-relaxed text-muted">{intro}</p> : null}
            {actions ? <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">{actions}</div> : null}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

/** The second link in the band: the booking page when booking is set up, otherwise the work. */
const defaultSecondary = bookingHref
  ? { label: "Book a package", href: bookingHref }
  : { label: "See our work", href: "/work" };

/** The walnut "start a project" band at the bottom of inner pages. "project" gets circled. */
export function CtaBand({
  title = "Have a project in mind?",
  secondary = defaultSecondary,
}: {
  title?: string;
  secondary?: { label: string; href: string } | null;
}) {
  return (
    <section aria-labelledby="cta-title" data-header="dark" className="bg-walnut text-cream">
      <div className="site-wrap py-20 sm:py-24 lg:py-28">
        <div className="grid gap-x-8 gap-y-4 border-t border-cream/25 pt-5 lg:grid-cols-12">
          <p className="text-[14px] font-medium text-cream-muted lg:col-span-3 lg:pt-3">Start a project</p>
          <div className="lg:col-span-9">
            <h2 id="cta-title" className="heading text-[clamp(2.6rem,5.6vw,5rem)]">
              {title.split(/(project)/).map((part, i) =>
                part === "project" ? (
                  <Mark key={i} kind="circle" className="text-honey">
                    {part}
                  </Mark>
                ) : (
                  part
                ),
              )}
            </h2>
            <p className="mt-5 max-w-2xl text-[18px] leading-relaxed text-cream-muted">
              Tell us about your business or ministry. The intro call is free, and you’ll hear back{" "}
              {site.replyTime}.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <ButtonLink href="/contact" variant="light">
                Start a project <ArrowRight />
              </ButtonLink>
              {secondary ? (
                <TextLink tone="dark" href={secondary.href}>
                  {secondary.label} {secondary.href.startsWith("/") ? <ArrowRight /> : <ArrowUpRight />}
                </TextLink>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
