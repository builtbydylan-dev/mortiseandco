import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { cardPath, readOutfit } from "@/components/card/address";
import { Card, type Way } from "@/components/card/card";
import { codeFor } from "@/components/card/code";
import { Front } from "@/components/card/front";
import { About, Foot, Links, Work } from "@/components/card/sections";
import { JsonLd } from "@/components/page-parts";
import { card } from "@/content/card";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

export const viewport: Viewport = { themeColor: "#4a2e1d" };

/** A card with somebody's name on the sign says so wherever its link is sent. */
export async function generateMetadata({ searchParams }: PageProps<"/card">): Promise<Metadata> {
  const asked = await searchParams;
  const outfit = readOutfit({ get: (key) => [asked[key]].flat()[0] ?? null });
  return pageMetadata({
    title: outfit?.name ? `For ${outfit.name}, from ${card.name}` : card.name,
    description: `The business card of ${card.name}, who builds websites for small businesses, churches and startups. Put your own name on it and watch it change.`,
    path: "/card",
    address: cardPath(outfit),
    image: {
      url: "/card/opengraph-image.jpg",
      width: 1200,
      height: 630,
      alt: `${card.name}’s card: a photo of Dylan under a shop window that says ${site.name} in gold letters.`,
    },
  });
}

/** What's under "Save my contact". The number and the address only exist in Vercel, because this code is public. */
function waysToTalk(): Way[] {
  const { CARD_PHONE: phone, CARD_EMAIL: email } = process.env;
  const ways: (Way | false | undefined | "")[] = [
    phone && { icon: "call", label: "Call", href: `tel:${phone}` },
    phone && { icon: "text", label: "Text", href: `sms:${phone}` },
    email && { icon: "mail", label: "Email", href: `mailto:${email}` },
    { icon: "book", label: "Book a call", href: "/book" },
    !email && { icon: "mail", label: "Message", href: "/contact" },
    { icon: "work", label: "My work", href: "/work" },
  ];
  return ways.filter((way) => !!way).slice(0, 3);
}

export default function CardPage() {
  return (
    <>
      <Card ways={waysToTalk()} front={<Front />} code={codeFor(`${site.url}/card`)} foot={<Foot />}>
        <Work />
        <Links />
        <About />
      </Card>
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
