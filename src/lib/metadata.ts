import type { Metadata } from "next";
import { site } from "@/content/site";

/** Setting openGraph on a page replaces the root's, so the shared preview picture is listed again here. */
const previewImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: 'Mortise & Co.: "See your website before you pay." beside a vintage-style desktop computer, with a website on its screen that says "Your name here".',
};

/**
 * Metadata for an inner page: its own title, description and canonical address, so search
 * engines index each page on its own (instead of treating every page as a copy of the homepage).
 * Pages share the link-preview picture in src/app/opengraph-image.png, unless they have their own.
 */
export function pageMetadata({
  title,
  description,
  path,
  address = path,
  image = previewImage,
}: {
  /** Shown in the browser tab and search results as "<title> · Mortise & Co." */
  title: string;
  description: string;
  /** The page's path, e.g. "/services". */
  path: string;
  /** The same with somebody's name in it, if it has that. Facebook sends people here, not to the link that was shared. */
  address?: string;
  image?: typeof previewImage;
}): Metadata {
  const fullTitle = `${title} · ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: address,
      siteName: site.name,
      title: fullTitle,
      description,
      locale: "en_US",
      images: [image],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}
