import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { CursorLabel } from "@/components/cursor-label";
import { OnSite } from "@/components/on-site";
import { RevealObserver } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { HeaderShell, SiteHeader } from "@/components/site-header";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

/** Text and interface: Libre Franklin, a sturdy American grotesque. */
const franklin = localFont({
  src: "./fonts/libre-franklin.woff2",
  variable: "--font-franklin",
  weight: "100 900",
  display: "swap",
});

/** Headings and the wordmark: Fraunces, the logo's serif. */
const fraunces = localFont({
  src: [
    { path: "./fonts/fraunces.woff2", style: "normal" },
    { path: "./fonts/fraunces-italic.woff2", style: "italic" },
  ],
  variable: "--font-fraunces",
  weight: "100 900",
  display: "swap",
});

/** Handwritten notes and the caption on Dylan’s photo: Caveat (letters, digits and punctuation only). */
const caveat = localFont({
  src: "./fonts/caveat.woff2",
  variable: "--font-caveat",
  weight: "400 700",
  display: "swap",
});

/** The homepage computer and its library: Geist Mono (basic letters, digits and arrows only), fetched when used. */
const geistMono = localFont({
  src: "./fonts/geist-mono.woff2",
  variable: "--font-geist-mono",
  weight: "500 600",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: site.title,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.owner, url: siteUrl }],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: site.name,
    title: site.title,
    description: site.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#faf7f2",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: jump straight to the top of a new page instead of smooth-scrolling up from
    // where you were (CSS smooth scrolling stays on for links within a page).
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${franklin.variable} ${fraunces.variable} ${caveat.variable} ${geistMono.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="fixed top-3 left-3 z-50 -translate-y-[calc(100%+1rem)] rounded-md bg-walnut px-4 py-2.5 text-sm font-semibold text-cream focus:translate-y-0"
        >
          Skip to content
        </a>
        <Suspense fallback={<HeaderShell pathname={null} />}>
          <OnSite>
            <SiteHeader />
          </OnSite>
        </Suspense>
        {children}
        <Suspense fallback={<SiteFooter />}>
          <OnSite>
            <SiteFooter />
          </OnSite>
        </Suspense>
        <RevealObserver />
        <CursorLabel />
      </body>
    </html>
  );
}
