import { cacheLife } from "next/cache";
import { bookingHref, site } from "@/content/site";
import { BackToTop } from "./back-to-top";
import { NavLink } from "./nav-link";
import { ArrowRight, LogoMark, SocialIcon, TextLink, Wordmark } from "./ui";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const linkClass = "decoration-1 underline-offset-[5px] transition-colors hover:text-cream hover:underline";

export function SiteFooter() {
  return (
    <footer data-header="dark" className="overflow-hidden bg-ink text-cream">
      <div className="site-wrap pt-20 sm:pt-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 border-t border-cream/20 pt-8 md:grid-cols-12 md:gap-8">
          <div className="col-span-2 md:col-span-6 lg:col-span-5">
            <NavLink href="/" className="joint-hover inline-flex items-center gap-3" aria-label={`${site.name} home`}>
              <LogoMark id="ftr" tone="dark" className="size-10" />
              <Wordmark tone="dark" className="text-2xl" />
            </NavLink>
            <p className="mt-6 max-w-sm text-[16px] leading-relaxed text-cream-muted">
              A small web studio in {site.location}, building websites for small businesses, churches and ministries,
              and startups.
            </p>
            <div className="mt-6">
              <TextLink tone="dark" href="/contact">
                Start a project <ArrowRight />
              </TextLink>
            </div>
          </div>

          <nav aria-labelledby="footer-pages" className="md:col-span-3 lg:col-start-8 lg:col-span-2">
            <h2 id="footer-pages" className="text-[14px] font-medium text-cream-muted">
              Pages
            </h2>
            <ul className="mt-4 grid gap-2.5 text-[16px] text-cream/85">
              <li>
                <NavLink href="/" className={linkClass}>
                  Home
                </NavLink>
              </li>
              {site.nav.map((item) => (
                <li key={item.href}>
                  <NavLink href={item.href} className={linkClass}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <h2 className="text-[14px] font-medium text-cream-muted">Get in touch</h2>
            <ul className="mt-4 grid gap-2.5 text-[16px] text-cream/85">
              <li>
                <NavLink href="/contact" className={linkClass}>
                  Send a message
                </NavLink>
              </li>
              {bookingHref ? (
                <li>
                  <NavLink href={bookingHref} className={linkClass}>
                    Book a package
                  </NavLink>
                </li>
              ) : null}
              <li className="text-cream-muted">{site.serviceArea}</li>
            </ul>

            <h2 className="mt-8 text-[14px] font-medium text-cream-muted">Follow along</h2>
            <ul className="mt-4 grid gap-2.5 text-[16px] text-cream/85">
              {site.social.map(({ name, href }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-2.5 ${linkClass}`}
                  >
                    <SocialIcon name={name} />
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* The name, set as large as the page allows (display cut pinned, so it fits the same at every width). */}
      <div className="@container site-wrap mt-20">
        <p
          aria-hidden="true"
          data-reveal
          suppressHydrationWarning // reveal.tsx may have marked it as seen already
          className="big-name -mb-[0.06em] font-serif text-[21.2cqw] leading-[0.9] font-normal tracking-[-0.045em] whitespace-nowrap text-cream select-none [font-variation-settings:'opsz'_144]"
        >
          <span>
            <span>Mortise</span>
          </span>{" "}
          <span>
            <span className="brass-text pr-[0.04em] font-light italic">&amp;</span>
          </span>{" "}
          <span>
            <span>Co.</span>
          </span>
        </p>
      </div>

      <div className="border-t border-cream/10">
        <div className="site-wrap flex flex-col gap-2 py-6 text-sm text-cream-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear /> {site.legalName}
          </p>
          <p>{site.tagline}</p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
