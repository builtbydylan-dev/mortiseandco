# Mortise & Co.

Marketing site for **Mortise & Co. LLC**, a small web studio led by Dylan Hovanec: websites, care plans and branding for small businesses, churches & ministries, and startups.

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · hosted on Vercel · contact form email via Resend.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without a Resend key, contact form submissions are printed to the terminal, so you can test the form freely.

## Pages

| Page | What's on it |
| --- | --- |
| `/` | The homepage: a quick tour of everything below |
| `/services` | Services and prices, who we build for, the extras, how it works and pricing questions |
| `/work` | Every project, with a page for each one at `/work/<slug>` (the goal, what we built, the phone view) |
| `/process` | The four steps in detail and what we'll need from the client |
| `/about` | Dylan, the team and why work with us |
| `/faq` | All the questions, grouped by topic |
| `/contact` | The contact form on its own page |
| `/book` | The Layeron booking form, built into the page (see "Booking with Layeron" below) |
| `/thanks` | "Thank you for booking!", where people land after booking. Kept out of search results and the sitemap |

Every page has its own title, description, canonical link, share image and breadcrumb, and is listed in the sitemap (`src/app/sitemap.ts`). The menu items are in `nav` in `src/content/site.ts`; each page's title and description are at the top of its `page.tsx` (`pageMetadata` in `src/lib/metadata.ts`).

## Editing content

All copy lives in `src/content/`, so you rarely need to touch components:

| File | What it controls |
| --- | --- |
| `site.ts` | Name, legal name, tagline, location and service area, photos, SEO title/description, reply time, nav, and the Layeron booking settings (see below) |
| `services.ts` | The services list with prices, the itemized website package ("What's in a $500 website" on `/services`), the one-page package ("What's in a $200 one-page website", including its $15/mo hosting line), plus the "also available" extras (also used by the moving band under the hero) |
| `projects.ts` | The Work gallery and the project pages (see below) |
| `testimonials.ts` | Client quotes. The Testimonials section appears once this has an entry |
| `process.ts` | "How it works" steps (with the details shown on `/process`), "What we'll need from you", and the "How we work" points in the About section |
| `faq.ts` | FAQ questions and answers, each with a topic. The ones marked `home: true` also show on the homepage. All of them are published as FAQ structured data on `/faq` |

The numbers under the hero are in `src/components/hero.tsx`. "The problem & the fix" statement and cards are in `src/components/statement.tsx`. The bio and tools list are in `src/components/about.tsx`. The headshot is `public/dylan-hovanec.jpg`, with a close crop for small round photos in `public/dylan-hovanec-avatar.jpg`.

### Adding projects

1. Put a desktop screenshot in `public/work/` (16:10, e.g. 1600×1000), and optionally a phone screenshot (1:2, e.g. 780×1560, named `…-mobile.jpg`).
2. Add an entry to `projects` in `src/content/projects.ts` with `image` and `mobileImage`, plus:
   - `slug`: the page address, e.g. `river-church` → `/work/river-church`
   - `description`: one sentence for Google and share previews (about 150 characters)
   - `goal` and `highlights`: "The goal" and "What we built" on the project page
3. That's it: the gallery, the Work page, the new project page, the sitemap and the gallery's project counter all update on their own.

## Brand

- **Look:** editorial and plain-spoken, with a few things done by hand. A warm white page, large serif headings, real client sites up front, and a ruled 12-column grid: each section opens with a thin rule, a small label on the left and the heading beside it (`SectionHead` in `src/components/ui.tsx`). Lists are ruled rows with short brass dashes rather than cards or check marks.
- **Hand-drawn marks** (`src/components/marks.tsx`): one word in each page title gets a marker underline or a loose circle (`mark` on `PageHero`), plus the "$500" price, "Dylan" and "project" in the contact headings. There are short handwritten notes with arrows, a round "websites from $500" sticker on the hero, and Dylan's photo as a taped instant photo.
- **Color blocks:** a tilted honey band of services across the top of the walnut "What we do" section, a honey block behind the hero screenshots, honey for the process steps, walnut for the contact section and the closing "Have a project in mind?" band. Solid buttons sit on a brass edge and press in when clicked.
- **Colors** (Walnut & Brass) are Tailwind tokens at the top of `src/app/globals.css`: page `#faf7f2`, walnut `#5b3a26` (buttons and the walnut sections), brass `#b0843a` (marks and details), honey `#f1dcad` (the band, process and highlights), ink `#1c1510` (the work section and footer).
- **Type:** Fraunces (serif) for headings and the wordmark, Libre Franklin for text, buttons and labels, Caveat for the handwritten notes and the sticker. All three are self-hosted in `src/app/fonts/`.
- **Logo:** "The Joint", two pieces that fit together. `LogoMark` and `Wordmark` in `src/components/ui.tsx` draw it in code (it also separates the items in the moving band); the browser-tab icon is `src/app/icon.svg`.

## Email signature

`public/email/signature-mark.png` is the logo in the Mortise & Co. email signature. Emails load it from https://www.mortiseandco.com/email/signature-mark.png, so keep it at that address: moving or deleting it leaves a broken image in every email already sent.

## Motion

- **Hero:** the headline rises in word by word, then the intro and a collage of client sites settle in (`hero-collage.tsx`). With a mouse, the collage layers drift gently with the pointer.
- **Work:** on large screens the section pins and the projects slide sideways as you scroll (`work-gallery.tsx`). On phones it's a simple list.
- **Hand-drawn marks** draw themselves in: in page titles once the words have landed, everywhere else the first time they scroll into view (`reveal.tsx` marks them as seen). The "they look you up." underline draws as that part of the statement lights up. The price sticker pops on after the hero settles.
- **View label:** with a mouse, a round "View" label follows the pointer over project screenshots (`cursor-label.tsx`; anything with `data-cursor="View"`).
- **Smaller touches:** the services band drifts across the page, the "What we do" statement lights up word by word as you scroll, project screenshots open up as they come into view, and the process line draws itself.

All of it respects "reduce motion": those visitors see a still page with everything fully visible (marks drawn, sticker in place, no View label). Without JavaScript the marks are simply there.

## Link preview image

`src/app/opengraph-image.png` is the picture people see when the link is shared (Messages, Slack, social). It's a 1200×630 card made from the homepage's logo, headline and project collage; remake it if those change, and update `opengraph-image.alt.txt` and the `alt` in `src/lib/metadata.ts` to match.

## Domain

The site lives at **www.mortiseandco.com** (the primary domain in **Vercel → Project → Settings → Domains**). Links in search results and share previews follow Vercel's production domain automatically (`src/lib/site-url.ts`). `site.url` in `src/content/site.ts` is only a fallback for builds outside Vercel.

The old Built by Dylan addresses (`builtbydylan.dev` and `www.builtbydylan.dev`) permanently redirect to the same page on www.mortiseandco.com. That rule lives in `next.config.ts` (`redirects`), so keep those domains attached to the Vercel project for as long as you want old links to keep working.

## Search engines

- Each page sets its own title, description and canonical link, and the sitemap at `/sitemap.xml` lists every page. `robots.txt` points search engines to it.
- Structured data (JSON-LD) tells Google what each page is: the business on the homepage, services with starting prices on `/services`, the project list on `/work`, each project, the FAQ, and breadcrumbs on every inner page.
- To get into Google faster, add the site in [Google Search Console](https://search.google.com/search-console) (a **Domain** property for `mortiseandco.com`, verified with a DNS record), then **Sitemaps → add `sitemap.xml`**.

## Booking with Layeron

People pick a package and book a project through Layeron. Two settings in `src/content/site.ts` control it:

- `signupUrl`: the Layeron booking link (`https://app.layer-on.com/book/mortiseandco`).
- `layeronId`: the account name from Layeron's embed code (`data-layeron-booking="mortiseandco"`).

With both set, **www.mortiseandco.com/book** shows the Layeron form right on the site (`src/app/book/page.tsx` and `src/components/layeron-booking.tsx`, which loads Layeron's `embed.js`). The "Choose a package" buttons on `/services` (the services list and both website packages) and on the contact panel go there, and **www.mortiseandco.com/start**, a short link to send people, forwards there too (`src/app/start/route.ts`). If the form can't load, the page offers a link to the same booking on Layeron. Clear `layeronId` to skip `/book` and send the buttons straight to Layeron; clear `signupUrl` too and the buttons are hidden and `/start` opens the contact page.

**From the contact form to a booking:** every contact-form email ends with a booking link that already has the person's name, email and project details filled in, so you can paste it into your reply when they're ready. When someone asks for a full website, a one-page website, the care plan or branding, the form's thank-you screen offers them the same link. The details go after the `#` in the link (`/book#name=…&email=…&notes=…`), which Layeron's form reads. That part of a link never reaches a server, and `/book` clears it from the address bar once it has passed the details on (`src/lib/booking-link.ts`).

`/book` also lists "How booking works" beside the form, which explains that the time people pick is their free intro call and what to put in the notes. Edit those steps at the top of `src/app/book/page.tsx`.

**After booking:** Layeron shows its own confirmation. To send people to the thank-you page, set the booking page's redirect link in Layeron to `https://www.mortiseandco.com/thanks`. Layeron then adds a "Continue to www.mortiseandco.com" button to its confirmation, and on `/book` that button opens the thank-you page in the whole tab rather than inside the form.

## Contact form → your inbox (Resend)

The form posts to a server action (`src/app/actions.ts`), which validates input, filters out bots (honeypot field plus a too-fast-to-be-human check) and emails you through Resend. Replying to the email replies straight to the person who filled it in.

One-time setup (no domain needed):

1. Create a free account at [resend.com](https://resend.com) **using the inbox you want inquiries sent to**.
2. **API Keys → Create API key** (sending access is enough) and copy it.
3. In **Vercel → Project → Settings → Environment Variables**, add:
   - `RESEND_API_KEY`: the key from step 2
   - `CONTACT_TO_EMAIL`: the inbox for inquiries (must match the Resend account email while using the test sender)
4. **Deployments → ⋯ → Redeploy** the latest deployment, then send yourself a test message from the site.

The form sends from Resend's built-in test address (`onboarding@resend.dev`), which only delivers to your own Resend account email. That's all a contact form needs. Once the new domain is set up, you can verify it in Resend (**Domains → Add domain**, then add the DNS records it shows) and set `CONTACT_FROM_EMAIL` to something like `Mortise & Co. <inquiries@yourdomain.com>`.

See `.env.example` for the full list. In production, if the key is missing, visitors see a friendly "please try again" message and the error is logged in Vercel's function logs.

## Deploying

Vercel builds every push automatically: `main` goes to production, other branches get preview URLs. There's no extra config beyond the environment variables above.

## Project layout

```
src/
  app/
    layout.tsx            fonts, metadata, skip link, header and footer
    page.tsx              the homepage: composes the sections + JSON-LD structured data
    services/ work/ process/ about/ faq/ contact/
                          one folder per page (work/[slug] is the project page)
    actions.ts            contact form server action
    globals.css           brand tokens, type styles, motion
    opengraph-image.png   link preview image (logo, headline and project collage)
    icon.svg, robots.ts, sitemap.ts, not-found.tsx
    fonts/                self-hosted Fraunces, Libre Franklin and Caveat (no Google Fonts request)
  components/             one file per section, plus ui.tsx primitives (logo, buttons, frames, section shell),
                          page-parts.tsx (page hero, breadcrumbs, closing call to action), marks.tsx (hand-drawn
                          underlines, circles, notes and the sticker), reveal.tsx and cursor-label.tsx
  content/                editable copy (see above)
  lib/                    form validation, Resend email sender, site URL, page metadata
```

Fonts: [Fraunces](https://github.com/undercasetype/Fraunces), [Libre Franklin](https://github.com/impallari/Libre-Franklin) and [Caveat](https://github.com/googlefonts/caveat), all under the SIL Open Font License. Caveat is cut down to letters, digits and punctuation to keep it small.
