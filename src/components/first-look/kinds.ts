/*
 * The kinds of places we can show a first look for. Each has the stand-in words its website gets, which
 * are the same in every look, and the clues in a name that give the kind away.
 */

export type Words = {
  /** For the menu people pick their kind from. */
  label: string;
  nav: string[];
  /** The sentence under the name. */
  line: string;
  buttons: [string, string];
  /** The roadside sign's three lines. It only has capitals, digits and a few marks. */
  sign: [string, string, string];
  /** What people come to a website for: hours, a place, one more thing. */
  facts: [label: string, value: string][];
  list: { title: string; rows: [name: string, detail: string][] };
};

export const kinds = {
  church: {
    label: "Church or ministry",
    nav: ["Sundays", "Kids & youth", "Messages", "Give"],
    line: "Sundays at\u00a010, with coffee on from\u00a09:30. Wear what you’ve got on.",
    buttons: ["Plan a visit", "Watch last Sunday"],
    sign: ["SUNDAYS AT 10", "COFFEE AT 9:30", "SAVED YOU A SEAT"],
    facts: [
      ["When", "Sundays at 10\u00a0am"],
      ["Where", "Your street, your town"],
      ["Kids", "Nursery to 5th\u00a0grade"],
    ],
    list: {
      title: "Your first Sunday",
      rows: [
        ["Parking", "There’s a guest row by the front door."],
        ["Kids", "Check them in at the desk on your left."],
        ["The service", "About an hour, songs and a message."],
        ["Afterward", "More coffee. Stay as long as you like."],
      ],
    },
  },
  food: {
    label: "Restaurant, café or bakery",
    nav: ["Menu", "Catering", "Hours", "Find us"],
    line: "Breakfast and lunch, made from scratch. Doors open at seven.",
    buttons: ["See the menu", "Order ahead"],
    sign: ["HOT COFFEE", "FRESH PIE", "OPEN AT 7"],
    facts: [
      ["Open", "Tuesday to Sunday, 7\u00a0to\u00a02"],
      ["Where", "Your street, your town"],
      ["Takeout", "Ready in 15\u00a0minutes"],
    ],
    list: {
      title: "On the menu",
      rows: [
        ["Two eggs, any way", "$7"],
        ["The big cinnamon roll", "$4"],
        ["Soup and fresh bread", "$8"],
        ["Coffee, all morning", "$3"],
      ],
    },
  },
  trades: {
    label: "Home or auto service",
    nav: ["What we do", "Our work", "Areas", "Contact"],
    line: "We pick up the phone, and we show up when we said we would.",
    buttons: ["Get a free estimate", "See our work"],
    sign: ["FREE ESTIMATES", "WE SHOW UP", "NO MESS LEFT"],
    facts: [
      ["Hours", "Monday to Friday, 7\u00a0to\u00a05"],
      ["Area", "Your town and 30\u00a0miles\u00a0out"],
      ["Emergencies", "Call any time"],
    ],
    list: {
      title: "What we do",
      rows: [
        ["Repairs", "Small jobs are welcome."],
        ["New installs", "You get the price in writing first."],
        ["Yearly checkups", "We’ll remind you when it’s time."],
        ["Emergencies", "Nights and weekends too."],
      ],
    },
  },
  beauty: {
    label: "Salon, barber or spa",
    nav: ["Services", "Prices", "Our team", "Book"],
    line: "A good cut and a good talk. Walk-ins welcome until four.",
    buttons: ["Book a chair", "See prices"],
    sign: ["WALK INS WELCOME", "BRIDES TOO", "TUES TO SAT"],
    facts: [
      ["Open", "Tuesday to Saturday, 9\u00a0to\u00a06"],
      ["Where", "Your street, your town"],
      ["Walk-ins", "Welcome until 4"],
    ],
    list: {
      title: "Services",
      rows: [
        ["Cut and style", "$45"],
        ["Color", "from $90"],
        ["Blowout", "$35"],
        ["Beard trim", "$20"],
      ],
    },
  },
  other: {
    label: "Something else",
    nav: ["What we do", "About", "Hours", "Contact"],
    line: "Call, write or come by. You’ll get a person, not a menu.",
    buttons: ["Get in touch", "What we do"],
    sign: ["COME ON IN", "WE’RE OPEN", "ASK US ANYTHING"],
    facts: [
      ["Hours", "Monday to Friday, 9\u00a0to\u00a05"],
      ["Where", "Your street, your town"],
      ["Call", "Your phone number"],
    ],
    list: {
      title: "What we do",
      rows: [
        ["The main thing", "What most people call you about."],
        ["The other thing", "What you wish more people asked for."],
        ["The small things", "The ones nobody else bothers with."],
        ["Questions", "Asking is free."],
      ],
    },
  },
} satisfies Record<string, Words>;

export type KindId = keyof typeof kinds;

export const kindIds = Object.keys(kinds) as KindId[];

/** Words that give a kind away, in a name typed in small letters. */
const clues: Record<Exclude<KindId, "other">, RegExp> = {
  church:
    /\b(church|chapel|ministr(y|ies)|fellowship|parish|cathedral|tabernacle|baptist|methodist|lutheran|presbyterian|catholic|episcopal|pentecostal|nazarene|assembly of god|congregation(al)?|worship|gospel|bible|christian|christ|calvary|youth group|st\.? \w+('s|’s)?$)\b/g,
  food: /\b(restaurant|caf[eé]|coffee|espresso|roasters?|tea ?house|baker(y|ies)|bakes?|donuts?|doughnuts?|cakes?|cupcakes?|cookies?|pies?|pizza|pizzeria|grille?|kitchen|diner|eatery|bistro|deli|bagels?|bbq|barbe[cq]ue|smokehouse|burgers?|tacos?|taqueria|cantina|sushi|noodles?|wings|creamery|ice cream|custard|candy|chocolates?|catering|pub|tavern|brewing|brewery|foods?|eats)\b/g,
  trades:
    /\b(plumbing|plumbers?|heating|cooling|hvac|air|electric(al)?|electricians?|roof(ing|ers)?|gutters?|siding|windows|doors|flooring|floors|tile|carpet|drywall|painting|painters?|construction|contract(ing|ors?)|builders?|building|remodel(ing|ers)?|renovations?|home improvement|handyman|landscap(e|es|ing)|lawn|tree service|excavating|paving|asphalt|concrete|masonry|fenc(e|ing)|decks?|cleaning|cleaners|maid|janitorial|maintenance|pest|locksmiths?|moving|movers|hauling|towing|auto|automotive|autobody|body shop|collision|garage|tires?|mechanics?|transmissions?|detailing|car wash|welding|repairs?|septic|pools?|power ?wash(ing)?|restoration|garage doors?)\b/g,
  beauty:
    /\b(salons?|hair|barbers?|barber ?shop|beauty|nails?|lash(es)?|brows?|spa|med ?spa|skin|skincare|esthetics|aesthetics|makeup|waxing|tanning|massage|stylists?|styles?|cuts|blow ?dry|braids|glam|tattoos?)\b/g,
};

/** What kind of place a name sounds like. The last clue counts: Church Street Diner is a diner. */
export function guessKind(name: string): KindId {
  let guess: KindId = "other";
  let last = -1;
  for (const [kind, words] of Object.entries(clues) as [KindId, RegExp][]) {
    const at = [...name.toLowerCase().matchAll(words)].at(-1)?.index ?? -1;
    if (at > last) [guess, last] = [kind, at];
  }
  return guess;
}
