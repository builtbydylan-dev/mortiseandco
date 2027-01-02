# Mortise & Co.

Marketing site for **Mortise & Co. LLC**, a small web studio led by Dylan Hovanec: websites, care plans and branding for small businesses, churches & ministries, and startups.

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · three.js for the homepage computer and the books on the Work page · hosted on Vercel · contact form email via Resend.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without a Resend key, contact form submissions are printed to the terminal, so you can test the form freely.

## Pages

| Page | What's on it |
| --- | --- |
| `/` | The homepage: a 3D computer that flips through our work, and puts up a website with the visitor's name on it when they type one. Then a quick tour of everything below |
| `/first-look` | That website in full size: a moving design drawn for that kind of place and three more looks to flip through, a desk to make it their own on, and a form for anyone who wants to keep it (see "First looks" below). Kept out of search results and the sitemap |
| `/services` | An adding machine that works out what a project starts at, then services and prices, who we build for, the extras, how it works and pricing questions |
| `/work` | The projects as books on a turning shelf, then side by side, with a page for each one at `/work/<slug>` (the goal, what we built, the phone view) |
| `/process` | A whole project on one board, showing who does what, and what we'll need from the client as a list to tick off |
| `/about` | A walk through a few sunlit rooms (the name, Dylan, how we work), then how a one-person studio works |
| `/faq` | A card index you can ask in your own words ("how much for 7 pages?"), then all the questions, grouped by topic |
| `/contact` | The contact form on its own page |
| `/book` | The Layeron booking form, built into the page (see "Booking with Layeron" below) |
| `/thanks` | "Thank you for booking!", where people land after booking. Kept out of search results and the sitemap |
| `/card` | Dylan's digital business card: save the contact, get in touch, see some work, under a shop front that moves. The whole card can turn into any kind of place, with a visitor's own name on the sign (see "The card" below) |
| anything else | The 404 page: a lift that stopped at a floor that isn't built yet. Its buttons go to every page, and it suggests the page the visitor most likely meant |

Every page above the 404 has its own title, description, canonical link, share image and breadcrumb, and is listed in the sitemap (`src/app/sitemap.ts`). The menu items are in `nav` in `src/content/site.ts`; each page's title and description are at the top of its `page.tsx` (`pageMetadata` in `src/lib/metadata.ts`).

## Editing content

All copy lives in `src/content/`, so you rarely need to touch components:

| File | What it controls |
| --- | --- |
| `site.ts` | Name, legal name, tagline, location and service area, photos, SEO title/description, reply time, nav, the Instagram and Facebook links, and the Layeron booking settings (see below) |
| `services.ts` | The services list with prices, the itemized website package ("What's in a $500 website" on `/services`), the one-page package ("What's in a $200 one-page website", including its $15/mo hosting line), plus the "also available" extras (also used by the moving band under the hero). The adding machine and the FAQ page work out their prices from it too |
| `estimate.ts` | The words on the adding machine's keys and on the list it prints. Its prices come from `services.ts` |
| `projects.ts` | The Work gallery and the project pages (see below) |
| `testimonials.ts` | Client quotes. The Testimonials section appears once this has an entry |
| `process.ts` | "How it works" steps, the project board on `/process` (`board`: who does what, card by card), "What we'll need from you", and the "How we work" points (on the homepage and in the last room on `/about`) |
| `faq.ts` | FAQ questions and answers, each with a topic. The ones marked `home: true` also show on the homepage. `link` is where an answer leads, and `words` are other words people might type to find it. All of them are published as FAQ structured data on `/faq` |
| `card.ts` | The words on the card at `/card`: Dylan's title, the line under the name for every kind of place it can turn into and the order it offers those in, "Hi, I'm Dylan", and the note that goes along into people's contacts |

The hero text is in `src/components/hero.tsx`, and the sentence with the rolling numbers beside the globe is in `src/components/studio.tsx` (its prices come from `services.ts`). The "What we do" statement and cards are in `src/components/statement.tsx`. The bio and tools list are in `src/components/about.tsx`. The headshot is `public/dylan-hovanec.jpg`, with a close crop for small round photos in `public/dylan-hovanec-avatar.jpg`.

On the inner pages:

- **FAQ:** the cards are put together from all of the files above (`src/components/card-index/cards.ts`), so they follow along when a price or a question changes. Words that mean about the same ("cost", "price", "how much") are listed in `search.ts` beside it.
- **About:** the words on the walls are in `src/components/rooms/about-walk.tsx`, the rest in `src/app/about/page.tsx`.
- **404:** the floors are the menu items. The other words it knows each page by ("portfolio" for Work, "pricing" for Services) are in `src/components/lift/floors.ts`. Add to them when people keep landing on an address that doesn't exist.

### Adding projects

1. Put a desktop screenshot in `public/work/` (16:10, e.g. 1600×1000), and optionally a phone screenshot (1:2, e.g. 780×1560, named `…-mobile.jpg`).
2. Add an entry to `projects` in `src/content/projects.ts` with `image` and `mobileImage`, plus:
   - `slug`: the page address, e.g. `river-church` → `/work/river-church`
   - `description`: one sentence for Google and share previews (about 150 characters)
   - `updated`: today's date, such as `2026-12-30`, for the sitemap
   - `goal` and `highlights`: "The goal" and "What we built" on the project page
3. For the computer on the homepage, add two more (both optional):
   - `tallImage`: a longer screenshot that the computer scrolls through, from the top of the site down. 1200 wide and about 1900 tall, saved as WebP (e.g. `river-church-tall.webp`). Without one it shows `image`.
   - `accent`: the site's own main color, light enough to read on near-black. It colors the project's number.
4. For its book on the Work page, `book` (optional): the color of the cloth, the color of the foil stamped on it, and one of the patterns in `src/components/bookshelf/patterns.ts`. Without one it's bound in its accent color.
5. That's it: the computer, the library, the globe, the gallery, the shelf, the new project page, the FAQ cards, the 404 page and the sitemap all update on their own. Only if the **first** project changes, take the shelf's picture again (see "The still pictures" below).

The blank book at the end of the shelf is `yours`, in the same file.

## First looks

"See your website before you pay." Someone types the name of their church or business on the homepage, the computer starts up with a website that has that name on it, and the page moves in and opens it in full size at `/first-look`. The words and pictures on it are stand-ins, and the bar at the bottom says so. **Keep it** opens a short form that reaches you the same way the contact form does, with a link to what they were looking at.

There are 34 kinds of place, and each has four looks. The first is a design of its own, a picture that moves and that people can play with: stained glass that lights up the floor, a pizza to spin, a barber's clippers. The other three (`sunrise`, `bright` and `roadside`) are the same for everyone, with their own colors, building and giant round thing for each kind.

**Make it yours** brings up a desk from the bar. On it they set how much goes on (from calm to wild), pick another color or one of their own, other letters, and switch the lights off. "Surprise me" does all of it at once. It works on every design, and what they made of it is in the address and in the message that **Keep it** sends you.

People who don't want to type can pick one of the round things that roll by under the name box. That puts up a place we made up (`samples.ts`), which asks for their name instead of offering to keep it (its address ends in `&sample=1`).

You can also make one for somebody and send them the link. Only the name is needed:

```
https://www.mortiseandco.com/first-look?name=Cedar+Hollow+Church&kind=church&look=bright
```

- `kind` is one of: `church`, `youth`, `nonprofit`, `school`, `restaurant`, `pizza`, `coffee`, `bakery`, `bar`, `farm`, `builder`, `plumbing`, `electric`, `heating`, `lawn`, `cleaning`, `handy`, `auto`, `salon`, `barber`, `nails`, `gym`, `dentist`, `health`, `shop`, `flowers`, `pets`, `photo`, `events`, `inn`, `realty`, `office`, `startup` or `other`. Without it, we go by the name.
- `look` is `sunrise`, `bright` or `roadside`. Without it, they see the design of its own.
- `energy` is `calm`, `easy`, `loud` or `wild`. `color` is `pine`, `lake`, `brick`, `marigold`, `plum`, `ink` or any other color by its number without the #, such as `7a8b2f`. `letters` is `classic`, `friendly`, `tall`, `sturdy`, `fancy`, `modern` or `showy`. And `lights=off` turns the lights off. Without them, everything is as it was drawn. The easiest way is to set it on the desk and copy the address.
- `&keep` at the end opens the form right away.

Everything is in `src/components/first-look/`:

- **`kinds.ts`** has the stand-in words for each kind of place, and **`guess.ts`** the words in a name that give the kind away ("chapel", "plumbing"). Add to those when the wrong picture comes up.
- **`designs.ts`** has the design for each kind: its lettering, its colors, and its file in `scenes/`, which draws the picture. What those are drawn with is in `scenes/kit.ts`. The rest of that page is `below.tsx`.
- **`looks.ts`** has the three shared looks, and `colors.ts` their colors. How they're laid out is in `look.tsx` and `look.module.css`, and their drawings in `scenes.tsx`, `buildings.tsx` and `rounds.tsx`.
- **`tune.ts`** has what can be set on the desk (`desk.tsx`), and the words for it in the address. `paint.ts` mixes the colors: it moves every color of a design over to the chosen one, and keeps how light or dark each one was. `dressed.ts` does that for a whole page and makes sure its words stay easy to read. `scenes/mood.ts` has the rest: how fast a picture moves, how crooked it hangs, and its lights.
- **`fit.ts`** makes a name fit, from "Joy" to "First Presbyterian Church of Northeast Ohio" (`name.ts` tidies it up first).
- **`viewer.tsx`** is the page around it, with the bar, and **`keep.tsx`** is the form. Its prices come from `services.ts`.

To add a kind of place, start in `kinds.ts`. The type checker (`npx tsc --noEmit`) then points out everything else it needs, and after that it needs its pictures, as described next. Visitors who prefer less motion see one still picture of its design. If that takes a while to finish, or if the hand holds something that could be in front of the name, give it `busy` and `rest` (see `Scene` in `scenes/kit.ts`). In `designs.ts`, `hues` says which of its colors are the ones that change when somebody paints it. What should keep its own color, like a face or a pizza, goes inside `natural` when it's drawn.

The computer draws the moving designs live. For the other three it has pictures, in `public/looks/`, and puts the name on top. The round things people pick from are in one picture there too. After changing how a shared look or a round thing is drawn, its words or its colors, take them again (the top of the script says how to take only some):

```bash
npm run build && npm start
node scripts/looks.mjs http://localhost:3000
```

## The card

**www.mortiseandco.com/card** is Dylan's business card. What people came for is at the top: a photo and a name, **Save my contact**, and three ways to get in touch. Below that are the websites from `projects.ts`, a few links, a word about Dylan and a code to scan.

The sign above it is our own shop, which opens when the card does. The round things beside the photo turn the whole card into some other kind of place: its sign, its colors, its letters and the line under the name. The rest are further down, where people can also type in their own name to see it on the sign. One more tap shows them a whole website with that name on it.

You can make one for somebody before you meet them. They see whose card it is first, and then it turns into theirs:

```
https://www.mortiseandco.com/card?name=Nora's+Bakery
https://www.mortiseandco.com/card?as=pizza
```

It works out the kind of place from the name. If a name doesn't say, add `&as=` and one of the kinds in `src/components/first-look/kinds.ts`. The name is in the link's title too, and the code and **Share this card** always pass on what the card looks like at that moment.

- **Call, Text and Email** come first among the ways to get in touch once `CARD_PHONE` and `CARD_EMAIL` are set in Vercel. They go into the saved contact as well (`src/app/card/dylan-hovanec.vcf/route.ts`). They're not in the code because anything in this repository is public, but once they're set, everyone who opens the card can see them. Redeploy after you set them.
- **The signs** are the moving designs of the first looks (`first-look/scenes/`), and so are the colors and letters. Our own is in `scenes/ours.ts`: the shop window from `other.ts` with a walnut front. So a change to a design changes the card too.

Everything else is in `src/components/card/`. `card.tsx` is the card, and `sections.tsx` has the lower parts of it. `wardrobe.ts` is everything it needs to turn into something else, which it only fetches once it's on the screen. `spread.ts` makes the change spread in a circle from where somebody pressed. Until the sign moves there's a picture of it (`front.tsx`, in `signs/`). With "reduce motion" the sign keeps still and the card changes at once. Without JavaScript it's the same card with our shop on it, and typing in a name goes straight to the website.

After changing how our shop looks, take its pictures again, and the one that comes along with the card's link:

```bash
npm run build && npm start
node scripts/looks.mjs http://localhost:3000 card
```

## Brand

- **Look:** editorial and plain-spoken, with a few things done by hand. A warm white page, large serif headings, real client sites up front (on an old computer), and a ruled 12-column grid: each section opens with a thin rule, a small label on the left and the heading beside it (`SectionHead` in `src/components/ui.tsx`). Lists are ruled rows with short brass dashes rather than cards or check marks.
- **Hand-drawn marks** (`src/components/marks.tsx`): one word in each page title gets a marker underline or a loose circle (`mark` on `PageHero`), plus the "$500" price, "Dylan" and "project" in the contact headings. There are two short handwritten notes, and Dylan's photo is a taped instant photo.
- **Color blocks:** a tilted honey band of services across the top of the walnut "What we do" section, honey for the process steps, walnut for the contact section and the closing "Have a project in mind?" band. Solid buttons sit on a brass edge and press in when clicked.
- **Colors** (Walnut & Brass) are Tailwind tokens at the top of `src/app/globals.css`: page `#faf7f2`, walnut `#5b3a26` (buttons and the walnut sections), brass `#b0843a` (marks and details), honey `#f1dcad` (the band, process and highlights), ink `#1c1510` (the work section and footer).
- **Type:** Fraunces (serif) for headings and the wordmark, Libre Franklin for text, buttons and labels, Caveat for the handwritten notes, Geist Mono for anything the computer "types". They're self-hosted in `src/app/fonts/`, along with the ones that only the first looks use, so those don't look like our own site (`fonts.ts` and `faces.ts` in `src/components/first-look/` say which is for what). All of them are free to use on any website.
- **Logo:** "The Joint", two pieces that fit together. `LogoMark` and `Wordmark` in `src/components/ui.tsx` draw it in code (it also separates the items in the moving band); the browser-tab icon is `src/app/icon.svg`. Google and phones can't use an SVG, so `node scripts/icons.mjs` draws the other icons from it: run it again if the logo changes.

## Email signature

`public/email/signature-mark.png` is the logo in the Mortise & Co. email signature. Emails load it from https://www.mortiseandco.com/email/signature-mark.png, so keep it at that address: moving or deleting it leaves a broken image in every email already sent.

## Motion

- **Hero:** a 3D computer that starts up and flips through the projects by itself, until someone types a name (`src/components/computer/`, see below). Then it turns to face them, and the page moves in through its screen onto their first look.
- **Work:** on large screens the section pins and the projects slide sideways as you scroll (`work-gallery.tsx`). On phones it's a simple list.
- **Hand-drawn marks** draw themselves in: in page titles once the words have landed, everywhere else the first time they scroll into view (`reveal.tsx` marks them as seen). The "they look you up." underline draws as that part of the statement lights up.
- **Globe** (`globe.tsx`): the projects on a globe that turns slowly and can be spun. Picking one opens it in the library.
- **Cursor:** on the homepage, little bits of code fall away from the mouse (`cursor-trail.tsx`), and pointing at a row under "Also available" shows a small moving picture (`extras-scenes.tsx`).
- **View label:** with a mouse, a round "View" label follows the pointer over project screenshots (`cursor-label.tsx`; anything with `data-cursor="View"`).
- **Smaller touches:** the services band drifts across the page, the "What we do" statement lights up word by word as you scroll, project screenshots open up as they come into view, the process line draws itself, and the numbers beside the globe roll like an old counter (`rolling-number.tsx`).

All of it respects "reduce motion": those visitors see a still page with everything fully visible (marks drawn, no View label, a computer that only changes sites when they press a key, and a first look that opens right away). Without JavaScript the marks are simply there.

### The inner pages

Each inner page opens with one thing to play with, and keeps the facts in plain text around it. They live in their own folders in `src/components/`:

- **Services, `adding-machine/`:** press what you need and it adds up what that starts at and prints the list, which can go along to the booking form, into a message, or into a link. The choices are in the page's address, so the link opens the same list.
- **Work, `bookshelf/`:** a book for every project. Scrolling, dragging, the names beside it and the arrow keys turn the shelf, and a book comes out to be opened and leafed through. Drawn with three.js.
- **Process, `board/`:** on large screens the page moves along the board as you scroll and checks off the tasks; on phones it's a column of cards. "Show my part" picks out what the client does.
- **FAQ, `card-index/`:** the cards that answer best come to the front, with the words that matched marked. It forgives typing mistakes, and works out prices for any number of pages.
- **About, `rooms/`:** scrolling walks you through the rooms. The soft light on the walls is worked out ahead of time: run `node scripts/rooms-light.mjs` after changing `plan.ts`.
- **404, `lift/`:** picking a page shuts the doors, takes the lift there and opens them on that page. Clicking twice goes straight there. The sky outside is painted by `node scripts/clouds.mjs`.

The rooms and the lift are drawn with WebGL directly (`src/lib/gl.ts`), without a 3D library. With "reduce motion", without JavaScript, or in a browser that can't draw 3D quickly (`src/lib/can-draw.ts`), the same words are there with a still picture or as a plain list.

### The still pictures

The shelf, the rooms and the lift have pictures that stand in for the 3D, until it's ready and where there is none. After changing how one of them looks, take its pictures again, or the page will jump when the 3D takes over:

```bash
node scripts/stills.mjs shelf
```

Use `rooms` for the About page, `lift` for the 404 page, or nothing for all of them. It draws them in a browser with Playwright, which isn't installed with the project (the top of the script says how to add it). The computer's pictures are taken by hand, as described next.

### The computer

- It browses by itself: a site sits for a moment, scrolls down, and the next one rolls up. The times are at the top of `player.ts`. Scrolling the page turns the computer to the front, moves in through its screen and flips through the sites on the way.
- ← and → (its own keys, or the ones on a keyboard) flip through the sites, and Enter opens **the library**: every project full screen, to scroll or drag through. Picking one there opens the live website in a new tab. The "Open the library" link in the work section and the globe open it too.
- When someone types a name, their first look takes the place of our work on the screen, and opens by itself after a moment (`LOOK` in `stage.ts`). Pressing ← or →, or scrolling, keeps them on the computer instead, and Enter opens the look that's up. One of our made-up places always stays on the computer until they open it, and there ← and → go on to the next place. Without 3D, the form goes straight to the page.
- It makes a soft clack when someone presses a key, and never by itself. The speaker button in the header turns that off.
- three.js only loads on the homepage, after the text. Until it's ready, a **still picture** of the computer stands in. Browsers without a graphics card to draw it (and visitors with data saver on) keep the picture, with a site on its screen, and the hero is one screen tall.
- **If you change how the computer looks,** remake the still pictures in `src/components/computer/stills/`, or it will jump when the 3D takes over. They are the 3D canvas saved as a picture while the computer is at rest: from a 1600×1000 window, cropped to x 460–1204 and y 208–832; and from a 600×1052 window, cropped to x 56–600 and y 228–652 (the `-tall` ones). `off` has the screen off, `on` has the first site on it.

## Link preview image

`src/app/opengraph-image.png` is the picture people see when the link is shared (Messages, Slack, social). It's a 1200×630 card made from the homepage's logo, headline and computer, which has the first look for "Your name here" on its screen; remake it if those change, keep it under 300 KB (some messaging apps skip bigger ones), and update `opengraph-image.alt.txt` and the `alt` in `src/lib/metadata.ts` to match.

The card has its own, `src/app/card/opengraph-image.jpg`, which `node scripts/looks.mjs http://localhost:3000 card` makes.

## Domain

The site lives at **www.mortiseandco.com** (the primary domain in **Vercel → Project → Settings → Domains**). Links in search results and share previews follow Vercel's production domain automatically (`src/lib/site-url.ts`). `site.url` in `src/content/site.ts` is only a fallback for builds outside Vercel.

The old Built by Dylan addresses (`builtbydylan.dev` and `www.builtbydylan.dev`) permanently redirect to the same page on www.mortiseandco.com. That rule lives in `next.config.ts` (`redirects`), so keep those domains attached to the Vercel project for as long as you want old links to keep working.

## Search engines

- Each page sets its own title, description and canonical link, and the sitemap at `/sitemap.xml` lists every page. `robots.txt` points search engines to it.
- Google shows about 60 letters of a title (the " · Mortise & Co." counts) and 155 of a description, so keep them shorter than that.
- The sitemap says when each page last changed, which is how Google knows to read it again. When you change a page's words, prices or links, change its date too: in `src/app/sitemap.ts`, or `updated` in `src/content/projects.ts` for a project.
- Structured data (JSON-LD) tells Google what each page is: the studio, its logo and the site's name on the homepage, services with starting prices on `/services`, the project list on `/work`, each project, the FAQ, and breadcrumbs on every inner page.
- The site is verified in [Google Search Console](https://search.google.com/search-console) as the Domain property `mortiseandco.com`. The sitemap goes under **Sitemaps**, as `https://www.mortiseandco.com/sitemap.xml`. For a new page, paste its address into the search bar at the top and choose **Request indexing**.

## Booking with Layeron

People pick a package and book a project through Layeron. Two settings in `src/content/site.ts` control it:

- `signupUrl`: the Layeron booking link (`https://app.layer-on.com/book/mortiseandco`).
- `layeronId`: the account name from Layeron's embed code (`data-layeron-booking="mortiseandco"`).

With both set, **www.mortiseandco.com/book** shows the Layeron form right on the site (`src/app/book/page.tsx` and `src/components/layeron-booking.tsx`, which loads Layeron's `embed.js`). The "Choose a package" buttons on `/services` (the services list and both website packages) and on the contact panel go there, and **www.mortiseandco.com/start**, a short link to send people, forwards there too (`src/app/start/route.ts`). If the form can't load, the page offers a link to the same booking on Layeron. Clear `layeronId` to skip `/book` and send the buttons straight to Layeron; clear `signupUrl` too and the buttons are hidden and `/start` opens the contact page.

**From the contact form to a booking:** every contact-form email ends with a booking link that already has the person's name, email and project details filled in, so you can paste it into your reply when they're ready. When someone asks for a full website, a one-page website, the care plan or branding, the form's thank-you screen offers them the same link. The details go after the `#` in the link (`/book#name=…&email=…&notes=…`), which Layeron's form reads. That part of a link never reaches a server, and `/book` clears it from the address bar once it has passed the details on (`src/lib/booking-link.ts`).

`/book` also lists "How booking works" beside the form, which explains that the time people pick is their free intro call and what to put in the notes. Edit those steps at the top of `src/app/book/page.tsx`.

**After booking:** Layeron shows its own confirmation. To send people to the thank-you page, set the booking page's redirect link in Layeron to `https://www.mortiseandco.com/thanks`. Layeron then adds a "Continue to www.mortiseandco.com" button to its confirmation, and on `/book` that button opens the thank-you page in the whole tab rather than inside the form.

## Contact form → your inbox (Resend)

The form (and the one behind **Keep it** on a first look) posts to a server action (`src/app/actions.ts`), which validates input, filters out bots (honeypot field plus a too-fast-to-be-human check) and emails you through Resend. Replying to the email replies straight to the person who filled it in.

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
    services/ work/ process/ about/ faq/ contact/ book/ thanks/ first-look/ card/
                          one folder per page (work/[slug] is the project page)
    actions.ts            contact form server action
    globals.css           brand tokens, type styles, motion
    opengraph-image.png   link preview image (logo, headline and computer)
    icon.svg, robots.ts, sitemap.ts, not-found.tsx
    favicon.ico, icon1.png, apple-icon.png
                          the same icon for Google and phones (scripts/icons.mjs draws them)
    fonts/                self-hosted Fraunces, Libre Franklin, Caveat and Geist Mono, and the first looks' own
                          four (no Google Fonts request)
  components/             one file per section, plus ui.tsx primitives (logo, buttons, frames, section shell),
                          page-parts.tsx (page hero, breadcrumbs, closing call to action), marks.tsx (hand-drawn
                          underlines, circles and notes), page-sketches.tsx (the five small pages on Services),
                          needs-list.tsx (the list to tick off on Process), field.tsx (what both forms' boxes look like),
                          settle-height.tsx (keeps the page still when there's no 3D), on-site.tsx (leaves our header and
                          footer off a first look and the card), reveal.tsx and cursor-label.tsx
  components/computer/    the homepage computer: stage.ts runs it as the page scrolls, player.ts decides which site
                          is up, reel.ts what it has to show, model.ts and stickers.ts build it, scene.ts lights and draws
                          it, screen.ts is its screen, still.tsx the picture before the 3D is ready, library.tsx the library
  components/first-look/  a website with a visitor's name on it (see "First looks")
  components/card/        Dylan's business card (see "The card")
  components/adding-machine/ bookshelf/ board/ card-index/ rooms/ lift/
                          what each inner page and the 404 page open with (see "The inner pages")
  content/                editable copy (see above)
  lib/                    form validation, Resend email sender, site URL, page metadata, links that fill in the
                          booking and contact forms, prices as numbers (rates.ts, money.ts), and what the 3D pages
                          share: can-draw.ts decides who gets 3D, gl.ts, canvas.ts, ease.ts, pace.ts
scripts/                  makes the pictures the 3D pages need: stills.mjs, rooms-light.mjs, clouds.mjs;
                          looks.mjs takes the pictures of the first looks and the card's sign; icons.mjs draws the icons from icon.svg
```

Styles are Tailwind classes, except in the inner pages' folders, which keep plain CSS in a `.module.css` file next to the component. `data-header` on a section tells the header what's behind it: `dark`, or `clear` for a section that fills the window.

Fonts: [Fraunces](https://github.com/undercasetype/Fraunces), [Libre Franklin](https://github.com/impallari/Libre-Franklin), [Caveat](https://github.com/googlefonts/caveat), [Geist Mono](https://github.com/vercel/geist-font), [Young Serif](https://github.com/noirblancrouge/YoungSerif), [Caprasimo](https://github.com/docrepair-fonts/caprasimo-fonts), [Big Shoulders](https://github.com/xotypeco/big_shoulders) and [Figtree](https://github.com/erikdkennedy/figtree), all under the SIL Open Font License. Caveat and Geist Mono are cut down to the characters the site uses to keep them small.
