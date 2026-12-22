export const faqCategories = ["Pricing & timing", "Working with us", "Your website"] as const;

export type FaqItem = {
  q: string;
  a: string;
  /** Which group it's listed under on the FAQ page. */
  category: (typeof faqCategories)[number];
  /** Also shown in the FAQ section on the homepage. */
  home?: boolean;
  /** Where to go from here. */
  link?: { label: string; href: string };
  /** Other words people might type to find this answer. */
  words?: string;
};

/** Every question appears on /faq. The ones marked `home` also appear on the homepage. */
export const faq: FaqItem[] = [
  {
    q: "How much does a website cost?",
    a: "A one-page website is $200, and full websites start at $500 for up to 5 pages. Logos and branding start at $250, and our care plan, with SEO included, is $75 a month. The Services page lists everything each website includes, and after a free intro call we’ll send a written quote for your project.",
    category: "Pricing & timing",
    home: true,
    link: { label: "Work out your price", href: "/services#estimate" },
    words: "price pricing prices budget quote afford cheap expensive",
  },
  {
    q: "How long does it take?",
    a: "A one-page website usually goes live within a week of getting your content. Full websites take a few weeks from kickoff to launch, depending on size and how quickly content comes together. You’ll get a timeline along with your quote.",
    category: "Pricing & timing",
    home: true,
    link: { label: "See every step", href: "/process" },
    words: "fast quick soon rush deadline turnaround when ready weeks days",
  },
  {
    q: "Should I get a one-page site or a full website?",
    a: "A one-page site fits when people mostly need to call you, find you or check your hours, like a barber, a diner or an auto shop. It’s $200, plus $15 a month for hosting and small updates. A full website fits when you have more to explain, such as several services, events, sermons or a team. If you’re not sure, ask on the intro call and we’ll tell you which one makes sense.",
    category: "Pricing & timing",
    link: { label: "What each one includes", href: "/services#website-package" },
    words: "difference compare which small landing page",
  },
  {
    q: "Do I have to sign up for a care plan?",
    a: "No. Care plans are optional. Your site is yours either way, and you can add a plan any time if you’d like us to keep it up to date. One-page sites have a smaller $15 a month plan for hosting and small updates.",
    category: "Pricing & timing",
    link: { label: "What the care plan covers", href: "/services#care-and-maintenance" },
    words: "contract subscription cancel lock-in monthly required",
  },
  {
    q: "Do you work with churches and ministries?",
    a: "Yes. Our founder, Dylan, studies youth ministry at Johnson University and built Ministry Roots, an app for church youth teams, so we understand how churches and ministries work. We’ll build a site that helps new people find you and keeps your community in the loop.",
    category: "Working with us",
    home: true,
    link: { label: "See Ministry Roots", href: "/work/ministry-roots" },
    words: "pastor youth group worship nonprofit faith",
  },
  {
    q: "Where are you based?",
    a: "Northeast Ohio. We work with businesses and churches around Northeast Ohio, and with clients anywhere else over phone and video calls.",
    category: "Working with us",
    home: true,
    link: { label: "About us", href: "/about" },
    words: "location address near me local cleveland akron canton youngstown meet in person",
  },
  {
    q: "What do you need from me to get started?",
    a: "If you know which package you want, pick it on our booking page along with a time for a free intro call. If you’d rather ask a few questions first, send a short message about your business and what you’re looking for. For the build itself, it helps to have your logo, a few photos and the basics like your services, prices and hours. If you don’t have all of that yet, we’ll help you pull it together.",
    category: "Working with us",
    link: { label: "Check what you have", href: "/process#what-we-need" },
    words: "begin prepare photos content copy writing writes first next step",
  },
  {
    q: "Do you design logos too?",
    a: "Yes. Logos and branding start at $250. The same person designs your logo and your website, so the two look like they belong together.",
    category: "Working with us",
    link: { label: "Logos & branding", href: "/services#branding" },
    words: "brand rebrand colors graphic design",
  },
  {
    q: "Can I update the site myself?",
    a: "Yes, if you want to. We can set up a simple editor for the parts you’ll change often, like hours, events or blog posts. Or leave it to us with a care plan.",
    category: "Your website",
    home: true,
    link: { label: "What the care plan covers", href: "/services#care-and-maintenance" },
    words: "edit change editor cms login add photos blog",
  },
  {
    q: "I already have a website. Can you help?",
    a: "Yes. We can refresh, speed up or rebuild an existing site, or take over its upkeep with a care plan, even if we didn’t build it.",
    category: "Your website",
    home: true,
    link: { label: "Send us your link", href: "/contact" },
    words: "over old outdated slow broken redo redesign rebuild fix replace switch move wix squarespace wordpress shopify godaddy weebly",
  },
  {
    q: "Do you handle domains and hosting?",
    a: "Yes. We’ll connect your domain and set up fast, reliable hosting, and everything stays in your name. The first year of a standard .com is included with every website.",
    category: "Your website",
    home: true,
    link: { label: "Everything that’s included", href: "/services#website-package" },
    words: "url dotcom web address godaddy namecheap server ownership transfer",
  },
  {
    q: "Will my website work on phones?",
    a: "Yes. Every site is designed for phones first, then for tablets and computers, and built to load quickly on all of them.",
    category: "Your website",
    link: { label: "See our work", href: "/work" },
    words: "mobile responsive iphone android tablet ipad",
  },
  {
    q: "Will my website show up on Google?",
    a: "We set up what search engines look for: clear page titles and descriptions, a sitemap, fast pages and your site’s listing with Google. Where you rank depends on your competition and takes time, so we won’t promise a spot, but your site will be built to be found. For ongoing SEO after launch, it’s included in our $75-a-month care plan.",
    category: "Your website",
    link: { label: "What the care plan covers", href: "/services#care-and-maintenance" },
    words: "seo search engine ranking first page found people maps bing",
  },
];
