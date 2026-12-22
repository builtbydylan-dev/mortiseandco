import { services } from "@/content/services";
import { site } from "@/content/site";
import { Globe } from "./globe";
import { Note } from "./marks";
import { RollingNumber } from "./rolling-number";
import { price } from "./services";

const priceOf = (id: string) => price(services.find((s) => s.id === id)?.price ?? "").value;

/** Homepage section: who we are in one sentence, beside a globe of the sites we've built. */
export function Studio() {
  const onePage = priceOf("one-page-sites");
  return (
    <section id="studio" aria-labelledby="studio-title" data-tone="plain">
      <div className="site-wrap overflow-x-clip py-20 sm:py-24 lg:py-28">
        <div className="grid items-center gap-[clamp(1.5rem,5vw,4.5rem)] border-t border-fg/80 pt-5 min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <p className="text-[14px] font-medium text-muted">The studio</p>
            <h2 id="studio-title" className="heading mt-4 text-[clamp(2.4rem,5vw,4.25rem)]">
              A small web studio in <em>{site.location}.</em>
            </h2>
            <p className="mt-5 max-w-2xl text-[18px] leading-relaxed text-muted">
              Websites for small businesses, churches and ministries, and startups, nearby and anywhere online. Spin the
              globe and pick a site to open it in the library.
            </p>
            <Note className="mt-7 text-walnut">
              spin it, then pick a site
            </Note>
          </div>
          <Globe price={onePage} />
        </div>

        <p className="mt-[clamp(3.5rem,6vw,5.5rem)] border-t border-line-strong pt-[clamp(2.5rem,5vw,4rem)] font-serif text-[clamp(30px,4.4vw,62px)] leading-[1.14] tracking-[-0.025em]">
          Mortise <span className="brass-text-deep pr-[0.04em] italic">&amp;</span> Co. is{" "}
          <RollingNumber className="bg-honey">1</RollingNumber> person, Dylan, from the first call to launch day. One-page
          websites are <RollingNumber className="bg-[#ecd3b6]">{onePage}</RollingNumber>, full websites start at{" "}
          <RollingNumber className="bg-[#f2d3d4]">{priceOf("marketing-sites")}</RollingNumber>, and you’ll hear back within{" "}
          <RollingNumber className="bg-line">1</RollingNumber> business day.
        </p>
      </div>
    </section>
  );
}
