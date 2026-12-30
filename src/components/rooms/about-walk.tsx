import Image from "next/image";
import { principles } from "@/content/process";
import { site } from "@/content/site";
import { smaller } from "@/lib/smaller";
import { workWithTitle } from "../about";
import { Note } from "../marks";
import { Breadcrumbs } from "../page-parts";
import { ArrowRight, ButtonLink, PageTitle, TextLink } from "../ui";
import tallLight from "./light/tall.webp";
import wideLight from "./light/wide.webp";
import { Room } from "./room";
import { Rooms } from "./rooms";
import styles from "./rooms.module.css";

const names = [
  { id: "outside", name: "Outside" },
  { id: "name", name: "The name" },
  { id: "founder", name: "Dylan" },
  { id: "how-we-work", name: "How we work" },
];

/** The first part of the About page: who we are, written on the walls of the rooms. */
export function AboutWalk() {
  return (
    <Rooms names={names} light={{ wide: wideLight.src, tall: tallLight.src }} photo={smaller(site.photo, 828)}>
      <Room stop={0} id={names[0].id} titleId="page-title">
        <div className={styles.words}>
          <Breadcrumbs items={[{ name: "About", path: "/about" }]} />
          <PageTitle
            id="page-title"
            className="display"
            text="A small studio that builds solid websites"
            mark={{ word: "solid", kind: "underline" }}
          />
          <p>
            Mortise &amp; Co. designs, builds and looks after websites for small businesses, churches &amp; ministries,
            and startups, in {site.location} and anywhere online.
          </p>
          <div className={styles.actions}>
            <ButtonLink href="/contact">
              Start a project <ArrowRight />
            </ButtonLink>
            <TextLink href="/work">See our work</TextLink>
          </div>
        </div>
        <Note delay={1500} className={styles.note}>
          Come on in
        </Note>
      </Room>

      <Room stop={1} id={names[1].id} titleId="name-title">
        <div className={`${styles.words} ${styles.name}`}>
          <div>
            <h2 id="name-title" className="heading">
              What’s a mortise?
            </h2>
            <p>
              It’s a slot cut into one piece so that another can lock into it. Builders have trusted that joint for
              thousands of years. It even holds the top stones on at Stonehenge.
            </p>
            <p>We think a website should fit your business that well.</p>
          </div>
          <div aria-hidden="true" data-place="mark" className={styles.mark}>
            <Joint />
            <span className={styles.half}>the mortise</span>
            <span className={styles.half}>the tenon</span>
          </div>
        </div>
      </Room>

      <Room stop={2} id={names[2].id} titleId="founder-title">
        <div className={`${styles.words} ${styles.founder}`}>
          <div data-place="picture" className={styles.picture}>
            <Image
              src={site.photo}
              alt="Dylan Hovanec, smiling, outdoors in front of a pine tree"
              fill
              sizes="(min-width: 56rem) 17vw, 28vw"
            />
          </div>
          <h2 id="founder-title" className="heading">
            {workWithTitle}
          </h2>
          <div className={styles.bio}>
            <p>
              Dylan is a web developer from {site.location} and a student at Johnson University, studying youth ministry
              and preaching.
            </p>
            <p>
              As the founder of Ministry Roots, Dylan built its website and the Roots app for iPhone, Android and the
              web, and knows what it takes to keep something running well after launch day.
            </p>
          </div>
        </div>
      </Room>

      <Room stop={3} id={names[3].id} titleId="how-we-work-title">
        <div className={styles.words}>
          <h2 id="how-we-work-title" className="heading">
            How we work
          </h2>
          <dl className={styles.rows}>
            {principles.map(({ title, body }) => (
              <div key={title} data-place="row" className={styles.row}>
                <dt>{title}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Room>
    </Rooms>
  );
}

/** The two halves of the logo as patches of light, for where there's no 3D. In 3D the sun draws them. */
function Joint() {
  return (
    <svg viewBox="10 10 48 44">
      <path fill="#fa9b7d" d="M10 10h24v14h-8v16h8v14H10z" />
      <path fill="#fac679" d="M40 18h18v28H40v-8H29V26h11z" />
    </svg>
  );
}
