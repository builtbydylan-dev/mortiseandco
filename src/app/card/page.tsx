import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { cardPath } from "@/components/card/address";
import { Card } from "@/components/card/card";
import { WALL } from "@/components/card/layout";
import { stills } from "@/components/card/still";
import { tidyName } from "@/components/first-look/name";
import { JsonLd } from "@/components/page-parts";
import { card } from "@/content/card";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

export const viewport: Viewport = { themeColor: WALL };

/** A card with somebody's business on it says so wherever its link is sent. */
export async function generateMetadata({ searchParams }: PageProps<"/card">): Promise<Metadata> {
  const name = tidyName([(await searchParams).name].flat()[0] ?? "");
  return pageMetadata({
    title: name ? `For ${name}, from ${card.name}` : card.name,
    description: `The business card of ${card.name}, who builds websites for small businesses, churches and startups. Type a name on it to see a website for it.`,
    path: "/card",
    address: cardPath(name),
    image: {
      url: "/card/opengraph-image.jpg",
      width: 1200,
      height: 630,
      alt: `The front and back of ${card.name}’s card, which looks like a small computer with ${card.name} on its screen.`,
    },
  });
}

export default function CardPage() {
  return (
    <>
      <Card stills={stills} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          mainEntity: {
            "@type": "Person",
            name: card.name,
            jobTitle: "Founder",
            image: `${siteUrl}${site.photo}`,
            worksFor: { "@id": `${siteUrl}/#business` },
          },
        }}
      />
      <Suspense>
        <PerVisit />
      </Suspense>
    </>
  );
}

/** Lets the server look at the address on each visit, for the name in the title. */
async function PerVisit() {
  await connection();
  return null;
}
