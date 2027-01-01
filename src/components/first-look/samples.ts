import type { KindId } from "./kinds";

/**
 * Every kind of place in a word, and a made-up name for one, for people who'd rather look around before they
 * type theirs. In the order the round things have in public/looks/rounds.webp, which is that of the lists in
 * kinds.ts. It's apart from kinds.ts because the homepage only needs this much.
 */
export const samples: Record<KindId, { short: string; name: string }> = {
  church: { short: "Church", name: "Cedar Hollow Church" },
  youth: { short: "Youth", name: "The Attic Youth" },
  nonprofit: { short: "Nonprofit", name: "Full Plate Pantry" },
  school: { short: "School", name: "Little Acorns Preschool" },
  restaurant: { short: "Restaurant", name: "The Copper Skillet" },
  pizza: { short: "Pizza", name: "Sal & Marie’s Pizza" },
  coffee: { short: "Coffee", name: "Slow Morning Coffee" },
  bakery: { short: "Bakery", name: "Nora’s Bakery" },
  bar: { short: "Bar", name: "The Brass Mug" },
  farm: { short: "Farm", name: "Sunny Ridge Farm" },
  builder: { short: "Builder", name: "Oak & Iron Builders" },
  plumbing: { short: "Plumber", name: "Blue Door Plumbing" },
  electric: { short: "Electric", name: "Bright Side Electric" },
  heating: { short: "Heating", name: "Fairway Heating & Air" },
  lawn: { short: "Lawn", name: "Goldfinch Lawn Care" },
  cleaning: { short: "Cleaning", name: "Spotless by Dana" },
  handy: { short: "Handyman", name: "Walt the Handyman" },
  auto: { short: "Auto", name: "Rivera Auto Repair" },
  salon: { short: "Salon", name: "Marigold Hair Studio" },
  barber: { short: "Barber", name: "Maple Street Barbers" },
  nails: { short: "Nails", name: "Cherry Top Nails" },
  gym: { short: "Gym", name: "Iron Yard Gym" },
  dentist: { short: "Dentist", name: "Lakeside Dental" },
  health: { short: "Health", name: "Harbor Family Clinic" },
  shop: { short: "Shop", name: "Juniper & Sage" },
  flowers: { short: "Florist", name: "Willow & Rose Florist" },
  pets: { short: "Pets", name: "Happy Paws Grooming" },
  photo: { short: "Photo", name: "Golden Hour Photo" },
  events: { short: "Events", name: "Moonrise Theater" },
  inn: { short: "Inn", name: "Pine Lake Lodge" },
  realty: { short: "Realty", name: "Lamplight Realty" },
  office: { short: "Office", name: "Hale & Porter Law" },
  startup: { short: "Startup", name: "Quickfern" },
  other: { short: "Other", name: "Hollow Oak" },
};

export const sampleKinds = Object.keys(samples) as KindId[];

/** Whether it's one of our made-up names, so nobody's own website yet. */
export const isMadeUp = (name: string) => sampleKinds.some((kind) => samples[kind].name === name);
