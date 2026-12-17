import { ContactPanel } from "@/components/contact";
import { PageHero } from "@/components/page-parts";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Contact us for a free quote",
  description: `Tell us about your business or ministry and what you need. The intro call is free, and you’ll hear back ${site.replyTime}.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main id="main">
      <PageHero
        crumbs={[{ name: "Contact", path: "/contact" }]}
        label="Contact"
        title="Start a project"
        mark={{ word: "project", kind: "circle" }}
        intro="Tell us a little about your business or ministry and what you need. A few lines is plenty, and there’s no commitment."
      >
        <div className="mt-14 sm:mt-16">
          <ContactPanel headingLevel="h2" />
        </div>
      </PageHero>
    </main>
  );
}
