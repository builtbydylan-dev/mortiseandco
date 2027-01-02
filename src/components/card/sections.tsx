import Link from "next/link";
import { card as words } from "@/content/card";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { usd } from "@/lib/money";
import { rates } from "@/lib/rates";
import { CurrentYear } from "../current-year";
import { ArrowRight, LogoMark, PhoneFrame, SocialIcon } from "../ui";
import styles from "./card.module.css";

/* The parts of the card that are the same whatever it's wearing. */

/** The websites Dylan has made, each on a phone. Pressing one opens the real thing. */
export const Work = () => (
  <section className={styles.work}>
    <h2>Websites I’ve built</h2>
    <ul>
      {projects
        .filter(({ url, mobileImage }) => url && mobileImage)
        .map(({ slug, name, url, mobileImage }) => (
          <li key={slug}>
            <a href={url} target="_blank" rel="noreferrer">
              <PhoneFrame src={mobileImage!} sizes="160px" />
              {name}
            </a>
          </li>
        ))}
    </ul>
  </section>
);

const links: { title: string; detail: string; href: string; icon?: "Instagram" | "Facebook" }[] = [
  {
    title: "What it costs",
    detail: `One page is ${usd(rates.onePage)}. Full websites start at ${usd(rates.full)}.`,
    href: "/services",
  },
  { title: "Book a free call", detail: "Pick a time that suits you.", href: "/book" },
  { title: "mortiseandco.com", detail: "Type your name into the computer and see a website for it.", href: "/" },
  { title: "Instagram", detail: "@mortiseandcollc", href: site.social[0].href, icon: "Instagram" },
  { title: "Facebook", detail: site.legalName, href: site.social[1].href, icon: "Facebook" },
];

export const Links = () => (
  <nav aria-label="More" className={styles.links}>
    {links.map(({ title, detail, href, icon }) => {
      const inside = (
        <>
          <strong>
            {icon ? <SocialIcon name={icon} /> : null}
            {title}
          </strong>
          <span>{detail}</span>
          <ArrowRight className="size-5" />
        </>
      );
      return icon ? (
        <a key={title} href={href} target="_blank" rel="noreferrer">
          {inside}
        </a>
      ) : (
        <Link key={title} href={href} prefetch={false}>
          {inside}
        </Link>
      );
    })}
  </nav>
);

export const About = () => (
  <section className={styles.about}>
    <h2>Hi, I’m Dylan</h2>
    {words.about.map((text) => (
      <p key={text}>{text}</p>
    ))}
  </section>
);

export const Foot = () => (
  <footer className={styles.foot}>
    <LogoMark className="size-9" />
    <p>
      © <CurrentYear /> {site.legalName}
    </p>
  </footer>
);
