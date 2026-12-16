import { cacheLife } from "next/cache";
import Link from "next/link";
import { site } from "@/content/site";
import { ArrowRight, ArrowUpRight, ButtonLink, LogoMark, Wordmark } from "./ui";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const linkClass = "transition-colors hover:text-cream";

export function SiteFooter() {
  return (
    <footer data-header="dark" className="relative overflow-hidden bg-ink text-cream">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brass/60 to-transparent"
      />

      <div className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="joint-hover inline-flex items-center gap-3" aria-label={`${site.name} home`}>
              <LogoMark id="ftr" tone="dark" className="size-10" />
              <Wordmark tone="dark" className="text-2xl" />
            </Link>
            <p className="mt-5 max-w-sm leading-relaxed text-cream-muted">
              Websites for small businesses, churches &amp; ministries, and startups. Based in {site.location},
              working everywhere.
            </p>
            <ButtonLink href="/contact" variant="light" className="mt-8">
              Get a free quote <ArrowRight />
            </ButtonLink>
          </div>

          <nav aria-labelledby="footer-studio">
            <h2 id="footer-studio" className="text-[13px] font-semibold tracking-[0.16em] text-brass-light uppercase">
              Studio
            </h2>
            <ul className="mt-5 grid gap-3 text-cream-muted">
              <li>
                <Link href="/" className={linkClass}>
                  Home
                </Link>
              </li>
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-[13px] font-semibold tracking-[0.16em] text-brass-light uppercase">
              Get in touch
            </h2>
            <ul className="mt-5 grid gap-3 text-cream-muted">
              <li>
                <Link href="/contact" className={linkClass}>
                  Start a project
                </Link>
              </li>
              {site.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer me" className={`inline-flex items-center gap-1 ${linkClass}`}>
                    {s.label} <ArrowUpRight className="size-3.5" />
                  </a>
                </li>
              ))}
              <li>{site.serviceArea}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* The name, set as large as the page allows (display cut pinned, so it fits the same at every width). */}
      <div className="@container mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <p
          aria-hidden="true"
          className="-mb-[0.06em] font-serif text-[21.2cqw] leading-[0.9] font-normal tracking-[-0.045em] whitespace-nowrap text-cream select-none [font-variation-settings:'opsz'_144]"
        >
          Mortise <span className="brass-text pr-[0.04em] font-light italic">&amp;</span> Co.
        </p>
      </div>

      <div className="relative border-t border-cream/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-cream-muted/80 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © <CurrentYear /> {site.legalName}. All rights reserved.
          </p>
          <p>{site.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
