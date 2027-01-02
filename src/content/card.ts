import type { KindId } from "@/components/first-look/kinds";
import { site } from "./site";

/** Dylan's own business card, at mortiseandco.com/card. */
export const card = {
  name: site.owner,
  role: `Founder, ${site.name}`,
  /** Under that, until the card dresses up as something else. */
  line: site.tagline,

  about: [
    "I design and build websites for small businesses, churches and startups, and I look after them once they’re live. It’s just me here, so the person you meet is the person who builds your site.",
    "I’m from Northeast Ohio, I study youth ministry and preaching at Johnson University, and I started Ministry Roots.",
  ],

  /** What goes into somebody's contacts along with the name. */
  note: "Builds websites for small businesses, churches and startups in Northeast Ohio and beyond.",
};

/** What the card can dress up as: what that's called, and what it says under Dylan's name then. */
export const outfits: Record<KindId, { as: string; line: string }> = {
  church: { as: "a church", line: "Websites that save you a seat." },
  youth: { as: "a youth group", line: "Websites with the volume up." },
  nonprofit: { as: "a nonprofit", line: "Websites that lend a hand." },
  school: { as: "a preschool", line: "Websites that play well with others." },
  restaurant: { as: "a diner", line: "Websites with a table ready." },
  pizza: { as: "a pizza shop", line: "Websites with extra cheese." },
  coffee: { as: "a coffee shop", line: "Websites that wake people up." },
  bakery: { as: "a bakery", line: "Websites, fresh out of the oven." },
  bar: { as: "a taproom", line: "Websites on tap." },
  farm: { as: "a farm", line: "Websites, homegrown." },
  builder: { as: "a builder", line: "Websites with good bones." },
  plumbing: { as: "a plumber", line: "Websites that don’t leak." },
  electric: { as: "an electrician", line: "Websites that turn the lights on." },
  heating: { as: "a heating company", line: "Websites that warm up a room." },
  lawn: { as: "a lawn service", line: "Websites with clean edges." },
  cleaning: { as: "a cleaner", line: "Websites without a smudge." },
  handy: { as: "a handyman", line: "Websites, fixed the first time." },
  auto: { as: "an auto shop", line: "Websites that start every time." },
  salon: { as: "a hair salon", line: "Websites having a good hair day." },
  barber: { as: "a barber shop", line: "Websites with a fresh cut." },
  nails: { as: "a nail salon", line: "Websites with two coats of polish." },
  gym: { as: "a gym", line: "Websites that never skip leg day." },
  dentist: { as: "a dentist", line: "Websites worth a big smile." },
  health: { as: "a clinic", line: "Websites with good bedside manner." },
  shop: { as: "a clothing shop", line: "Websites in your size." },
  flowers: { as: "a florist", line: "Websites in full bloom." },
  pets: { as: "a groomer", line: "Websites that sit and stay." },
  photo: { as: "a photographer", line: "Websites from their good side." },
  events: { as: "a theater", line: "Websites that get an encore." },
  inn: { as: "a lodge", line: "Websites with the porch light on." },
  realty: { as: "a real estate office", line: "Websites with curb appeal." },
  office: { as: "a law office", line: "Websites that read the fine print." },
  startup: { as: "a startup", line: "Websites that ship on Friday." },
  other: { as: "a shop", line: "Websites that are open all night." },
};

/** The order the card offers them in, two at a time. Each one looks nothing like the one before. */
export const tour: KindId[] = [
  ...(["bakery", "church", "barber", "flowers", "electric", "pets", "builder", "coffee", "auto", "youth"] as const),
  ...(["dentist", "farm", "pizza", "salon", "plumbing", "events", "gym", "nonprofit", "lawn", "inn"] as const),
  ...(["photo", "shop", "school", "nails", "bar", "realty", "cleaning", "startup", "restaurant", "health"] as const),
  ...(["heating", "office", "handy"] as const),
];
