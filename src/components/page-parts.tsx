import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import { ArrowRight, ButtonLink, Mark, SectionLabel } from "./ui";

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
                  <span aria-current="page" className="font-medium text-fg">
                    {c.name}
                  </span>
                ) : (
                  <Link href={c.path} className="transition-colors hover:text-walnut">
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

/** The top of an inner page: breadcrumbs, label, the page's one h1, intro and buttons. */
export function PageHero({
  crumbs,
  label,
  title,
  intro,
  actions,
  children,
}: {
  crumbs: Crumb[];
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  /** Anything shown under the intro, still inside the hero (an image, stats). */
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby="page-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-wash pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="dots pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-20 lg:pt-36">
        <div className="motion-safe:animate-rise">
          <Breadcrumbs items={crumbs} />
          <div className="mt-10">
            <SectionLabel label={label} />
          </div>
          <h1
            id="page-title"
            className="mark-intro mt-5 max-w-4xl text-[clamp(2.6rem,5.8vw,4.5rem)] leading-[1.03] font-semibold tracking-[-0.045em] text-balance"
          >
            {title}
          </h1>
          {intro ? (
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl sm:leading-relaxed">{intro}</p>
          ) : null}
          {actions ? <div className="mt-9 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
        {children}
      </div>
    </section>
  );
}

/** The dark "start a project" band at the bottom of inner pages. */
export function CtaBand({
  title = (
    <>
      Ready for a website that <Mark>works as hard</Mark> as you do?
    </>
  ),
  secondary = { label: "See our work", href: "/work" },
}: {
  title?: ReactNode;
  secondary?: { label: string; href: string } | null;
}) {
  return (
    <section aria-labelledby="cta-title" data-header="dark" className="dark-section">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
        <div className="reveal max-w-3xl">
          <SectionLabel label="Start a project" tone="dark" />
          <h2
            id="cta-title"
            className="mark-scope mt-5 text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance text-cream"
          >
            {title}
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-cream-muted">
            Tell us about your business or ministry. The intro call is free, the quote is clear, and you&apos;ll hear
            back {site.replyTime}.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/contact" variant="light">
              Get a free quote <ArrowRight />
            </ButtonLink>
            {secondary ? (
              <ButtonLink href={secondary.href} variant="ghost">
                {secondary.label}
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
