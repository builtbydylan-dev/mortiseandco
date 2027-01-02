import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense, ViewTransition } from "react";
import { firstLookPath, firstLookTitle, readFirstLook } from "@/components/first-look/address";
import { Starting } from "@/components/first-look/starting";
import { Viewer } from "@/components/first-look/viewer";
import { pageMetadata } from "@/lib/metadata";
import { rates } from "@/lib/rates";

/** Everyone sees something else here, so it's kept out of search results. Links people send each other say whose it is. */
export async function generateMetadata({ searchParams }: PageProps<"/first-look">): Promise<Metadata> {
  const asked = await searchParams;
  const look = readFirstLook({ get: (key) => [asked[key]].flat()[0] ?? null });
  const { name } = look;
  return {
    ...pageMetadata({
      title: `A first look at ${name ? `a website for ${name}` : "your website"}`,
      description: "One drawn for this kind of place and three more to flip through, with stand-in words and pictures.",
      path: "/first-look",
      address: name ? firstLookPath(look) : undefined,
    }),
    title: { absolute: firstLookTitle(name) },
    alternates: null,
    robots: { index: false, follow: true },
  };
}

export default function FirstLookPage() {
  return (
    // Coming from the homepage, it appears over the computer's screen, which fills the window by then (see hero.tsx).
    <ViewTransition enter={{ dive: "surface", default: "none" }} default="none">
      <main id="main">
        <Suspense fallback={<Starting />}>
          <Viewer rates={rates} />
        </Suspense>
        <Suspense>
          <PerVisit />
        </Suspense>
      </main>
    </ViewTransition>
  );
}

/** Has the server put the website in the page for each visit, instead of leaving it to the browser. */
async function PerVisit() {
  await connection();
  return null;
}
