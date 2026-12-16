# Mortise & Co.

Marketing site for **Mortise & Co. LLC**, a small web studio led by Dylan Hovanec: websites, care plans and branding for small businesses, churches & ministries, and startups.

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · hosted on Vercel · contact form email via Resend.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without a Resend key, contact form submissions are printed to the terminal, so you can test the form freely.

## Editing content

All copy lives in `src/content/`, so you rarely need to touch components:

| File | What it controls |
| --- | --- |
| `site.ts` | Name, legal name, tagline, location, photos, SEO title/description, availability badge, reply time, hero promises, nav, social links |
| `services.ts` | The services list with starting prices, plus the "also available" extras (also used by the moving band under the hero) |
| `projects.ts` | The Work gallery (see below) |
| `testimonials.ts` | Client quotes. The Testimonials section appears once this has an entry |
| `process.ts` | "How it works" steps and "Why work with us" points |
| `faq.ts` | FAQ questions and answers (also published as FAQ structured data for Google) |

The numbers under the hero are in `src/components/hero.tsx`. "The problem & the fix" statement and cards are in `src/components/statement.tsx`. The bio and tools list are in `src/components/about.tsx`. The headshot is `public/dylan-hovanec.jpg`, with a close crop for small round photos in `public/dylan-hovanec-avatar.jpg`.

### Adding projects

1. Put a desktop screenshot in `public/work/` (16:10, e.g. 1600×1000), and optionally a phone screenshot (1:2, e.g. 780×1560, named `…-mobile.jpg`).
2. Add an entry to `projects` in `src/content/projects.ts` with `image` and `mobileImage`. The gallery and the project count under the hero update on their own.

## Brand

- **Look:** light and friendly. A warm white page, bold sans-serif headings, real client sites up front, and a key word or two in each heading picked out in a honey box (`Mark` in `src/components/ui.tsx`).
- **Colors** (Walnut & Brass) are Tailwind tokens at the top of `src/app/globals.css`: page `#faf7f2`, walnut `#5b3a26` (buttons), brass `#b0843a`, honey `#f1dcad` (highlights), ink `#1c1510` (the work section and footer).
- **Type:** Geist for everything, self-hosted in `src/app/fonts/`. Fraunces is used only for the "Mortise & Co." wordmark.
- **Logo:** "The Joint", two pieces that fit together. `LogoMark` and `Wordmark` in `src/components/ui.tsx` draw it in code (it also leads each section label and separates the moving band); the browser-tab icon is `src/app/icon.svg`.

## Motion

- **Hero:** a collage of client sites in browser windows and on a phone (`hero-collage.tsx`). With a mouse, the layers drift gently with the pointer; the founder card and phone float, the round badge turns, and the walnut highlight wipes in.
- **Work:** on large screens the section pins and the projects slide sideways as you scroll (`work-gallery.tsx`). On phones it's a simple list.
- **Smaller touches:** the services band drifts across the page, the problem-and-fix statement lights up word by word, heading highlights sweep in, sections rise into view and the process line draws itself.

All of it respects "reduce motion": those visitors see a still page with everything fully visible.

## Link preview image

`src/app/opengraph-image.png` is the picture people see when the link is shared (Messages, Slack, social). It's a 1200×630 screenshot of the top of the homepage; replace it if that changes, and update `opengraph-image.alt.txt` to match.

## Domain

The site lives at **www.mortiseandco.com** (the primary domain in **Vercel → Project → Settings → Domains**). Links in search results and share previews follow Vercel's production domain automatically (`src/lib/site-url.ts`). `site.url` in `src/content/site.ts` is only a fallback for builds outside Vercel.

The old Built by Dylan addresses (`builtbydylan.dev` and `www.builtbydylan.dev`) permanently redirect to the same page on www.mortiseandco.com. That rule lives in `next.config.ts` (`redirects`), so keep those domains attached to the Vercel project for as long as you want old links to keep working.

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
    layout.tsx            fonts, metadata, skip link
    page.tsx              composes the sections + JSON-LD structured data
    actions.ts            contact form server action
    globals.css           brand tokens, highlights, motion
    opengraph-image.png   link preview image (screenshot of the hero)
    icon.svg, robots.ts, sitemap.ts, not-found.tsx
    fonts/                self-hosted Fraunces and Geist (no Google Fonts request)
  components/             one file per section, plus ui.tsx primitives (logo, buttons, frames, section shell)
  content/                editable copy (see above)
  lib/                    form validation, Resend email sender, site URL
```

Fonts: [Fraunces](https://github.com/undercasetype/Fraunces) and [Geist](https://github.com/vercel/geist-font), both under the SIL Open Font License.
