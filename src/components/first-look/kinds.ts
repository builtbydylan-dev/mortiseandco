/*
 * The kinds of places we can show a first look for. Each has the stand-in words its website gets, which are the
 * same in every look. (How we tell the kind from a name is in guess.ts.)
 */

export type Words = {
  /** For the list people pick their kind from. */
  label: string;
  nav: [string, string, string, string];
  /** The sentence under the name. */
  line: string;
  buttons: [string, string];
  /** The roadside sign's three lines, 16 characters at most. It only has capitals, digits and a few marks. */
  sign: [string, string, string];
  /** What people come to a website for: hours, a place, one more thing. */
  facts: [label: string, value: string][];
  list: { title: string; rows: [name: string, detail: string][] };
};

const where: [string, string] = ["Where", "Your street, your town"];
const area: [string, string] = ["Area", "Your town and 30\u00a0miles\u00a0out"];
const weekdays: [string, string] = ["Hours", "Monday to Friday, 7\u00a0to\u00a05"];

export const kinds = {
  church: {
    label: "Church",
    nav: ["Sundays", "Kids & youth", "Messages", "Give"],
    line: "Sundays at\u00a010, with coffee on from\u00a09:30. Wear what you’ve got on.",
    buttons: ["Plan a visit", "Watch last Sunday"],
    sign: ["SUNDAYS AT 10", "COFFEE AT 9:30", "SAVED YOU A SEAT"],
    facts: [["When", "Sundays at 10\u00a0am"], where, ["Kids", "Nursery to 5th\u00a0grade"]],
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
  youth: {
    label: "Youth or kids ministry",
    nav: ["Wednesdays", "Camps", "Parents", "Serve"],
    line: "Wednesdays at\u00a06:30. Games, pizza and room for the hard questions.",
    buttons: ["Come Wednesday", "For parents"],
    sign: ["WEDNESDAY 6:30", "BRING A FRIEND", "THERE IS PIZZA"],
    facts: [["When", "Wednesdays at 6:30\u00a0pm"], where, ["Who", "6th to 12th\u00a0grade"]],
    list: {
      title: "On the calendar",
      rows: [
        ["Dodgeball night", "Wear shoes you can run in."],
        ["Serve Saturday", "We rake leaves for the neighbors."],
        ["Winter retreat", "One weekend, two nights, no phones."],
        ["Parent night", "What your kid is hearing, and why."],
      ],
    },
  },
  nonprofit: {
    label: "Nonprofit or community group",
    nav: ["What we do", "Volunteer", "Events", "Donate"],
    line: "Neighbors helping neighbors. An hour of your Saturday goes a long way.",
    buttons: ["Lend a hand", "Donate"],
    sign: ["MANY HANDS", "SATURDAYS AT 9", "COME HELP"],
    facts: [["When", "Saturdays, 9 to noon"], where, ["Need help?", "Call, or just walk in"]],
    list: {
      title: "Ways to help",
      rows: [
        ["Give an hour", "Saturdays. No sign-up needed."],
        ["Give things", "We keep a list of what’s running low."],
        ["Give money", "You’ll hear what it paid for."],
        ["Spread the word", "Bring a friend next time."],
      ],
    },
  },
  school: {
    label: "Daycare, school or tutor",
    nav: ["Our day", "Ages", "Enroll", "Contact"],
    line: "Blocks, books and naps. Come see a morning for yourself.",
    buttons: ["Book a tour", "See our day"],
    sign: ["NOW ENROLLING", "COME FOR A TOUR", "NAPS INCLUDED"],
    facts: [["Open", "Monday to Friday, 6:30\u00a0to\u00a06"], where, ["Ages", "Six weeks to 5th\u00a0grade"]],
    list: {
      title: "A day here",
      rows: [
        ["Morning", "Breakfast, then blocks."],
        ["Late morning", "Outside, unless it’s pouring."],
        ["Noon", "Lunch, a story and a nap."],
        ["Afternoon", "Paint. Dress for it."],
      ],
    },
  },
  restaurant: {
    label: "Restaurant or diner",
    nav: ["Menu", "Catering", "Hours", "Find us"],
    line: "Breakfast and lunch, made from scratch. Doors open at seven.",
    buttons: ["See the menu", "Order ahead"],
    sign: ["HOT COFFEE", "FRESH PIE", "OPEN AT 7"],
    facts: [["Open", "Tuesday to Sunday, 7\u00a0to\u00a02"], where, ["Takeout", "Ready in 15\u00a0minutes"]],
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
  pizza: {
    label: "Pizza shop",
    nav: ["Menu", "Deals", "Catering", "Find us"],
    line: "Dough made here every morning. Pickup in about 20\u00a0minutes.",
    buttons: ["Order a pizza", "See the menu"],
    sign: ["HOT SLICES", "DOUGH MADE HERE", "OPEN TILL 10"],
    facts: [["Open", "Every day, 11\u00a0to\u00a010"], where, ["Pickup", "About 20\u00a0minutes"]],
    list: {
      title: "Crowd favorites",
      rows: [
        ["Pepperoni", "$16"],
        ["The works", "$21"],
        ["White pizza", "$18"],
        ["Garlic knots", "$6"],
      ],
    },
  },
  coffee: {
    label: "Coffee shop",
    nav: ["Drinks", "Beans", "Hours", "Find us"],
    line: "Open at\u00a06:30, because somebody has to be. Sit as long as you like.",
    buttons: ["Order ahead", "See the drinks"],
    sign: ["HOT COFFEE", "OPEN AT 6:30", "SIT A WHILE"],
    facts: [["Open", "Every day, 6:30\u00a0to\u00a04"], where, ["Refills", "The first one’s free"]],
    list: {
      title: "What’s pouring",
      rows: [
        ["House drip", "$3"],
        ["Latte", "$5"],
        ["Cold brew", "$4"],
        ["Cinnamon roll", "$4"],
      ],
    },
  },
  bakery: {
    label: "Bakery or sweets",
    nav: ["Today’s bake", "Cakes", "Hours", "Find us"],
    line: "Baked this morning, usually gone by two. Come early for the good ones.",
    buttons: ["See today’s bake", "Order a cake"],
    sign: ["FRESH AT 7", "PIE ON FRIDAYS", "SMELL THAT?"],
    facts: [["Open", "Tuesday to Saturday, 7\u00a0to\u00a02"], where, ["Custom cakes", "Three days’ notice"]],
    list: {
      title: "In the case",
      rows: [
        ["Cinnamon rolls", "$4"],
        ["Sourdough loaf", "$8"],
        ["Iced sugar cookies", "$3"],
        ["Pie by the slice", "$5"],
      ],
    },
  },
  bar: {
    label: "Bar, brewery or winery",
    nav: ["On tap", "Food", "Events", "Hours"],
    line: "Twelve on tap and a stool by the window. Trivia on Thursdays.",
    buttons: ["See what’s on tap", "Book a table"],
    sign: ["COLD BEER", "TRIVIA THURSDAY", "OPEN AT 4"],
    facts: [["Open", "Tuesday to Sunday, from\u00a04"], where, ["Kitchen", "Open until\u00a09"]],
    list: {
      title: "On tap",
      rows: [
        ["Pale ale", "$6"],
        ["Amber lager", "$6"],
        ["Oatmeal stout", "$7"],
        ["Root beer", "$3"],
      ],
    },
  },
  farm: {
    label: "Farm or market",
    nav: ["What’s ripe", "Market days", "Our farm", "Find us"],
    line: "Picked this morning, a mile from where you’re standing.",
    buttons: ["See what’s ripe", "Plan a visit"],
    sign: ["SWEET CORN", "PICKED TODAY", "EGGS TOO"],
    facts: [
      ["Open", "Wednesday to Sunday, 8\u00a0to\u00a05"],
      ["Where", "Your road, your town"],
      ["Season", "May to the first hard frost"],
    ],
    list: {
      title: "On the stand",
      rows: [
        ["Sweet corn", "$4 for six"],
        ["Tomatoes", "$3 a pound"],
        ["Brown eggs", "$5 a dozen"],
        ["Pumpkins", "From September"],
      ],
    },
  },
  builder: {
    label: "Builder, roofer or remodeler",
    nav: ["What we build", "Our work", "Areas", "Contact"],
    line: "Drawn up right, built once. You get the price before we start.",
    buttons: ["Get a free estimate", "See our work"],
    sign: ["WE BUILD IT", "FREE ESTIMATES", "ROOFS AND ROOMS"],
    facts: [weekdays, area, ["Estimates", "Free, and in writing"]],
    list: {
      title: "What we build",
      rows: [
        ["Additions", "Room for one more."],
        ["Kitchens and baths", "Drawn with you before we start."],
        ["Roofs and siding", "Tight before the snow."],
        ["Decks", "Ready for the first warm Saturday."],
      ],
    },
  },
  plumbing: {
    label: "Plumber",
    nav: ["Services", "Emergencies", "Areas", "Contact"],
    line: "Leaks, clogs and cold showers. We pick up the phone, day or night.",
    buttons: ["Call a plumber", "Get an estimate"],
    sign: ["WE FIX LEAKS", "DAY OR NIGHT", "CALL US FIRST"],
    facts: [weekdays, area, ["Emergencies", "Call any time"]],
    list: {
      title: "What we do",
      rows: [
        ["Leaks", "Found, fixed, and the floor dried."],
        ["Drains", "Kitchen, bath, or the one outside."],
        ["Water heaters", "Most are swapped out in a day."],
        ["Remodels", "New lines for the new kitchen."],
      ],
    },
  },
  electric: {
    label: "Electrician",
    nav: ["Services", "Our work", "Areas", "Contact"],
    line: "Panels, lights and that one outlet that never worked.",
    buttons: ["Get a free estimate", "See our work"],
    sign: ["LIGHTS ON", "FREE ESTIMATES", "DONE TO CODE"],
    facts: [weekdays, area, ["Lights out?", "Call any time"]],
    list: {
      title: "What we do",
      rows: [
        ["Panels", "Room for everything you plug in now."],
        ["Lighting", "Inside, outside, up the driveway."],
        ["Outlets", "New ones, and the ones that died."],
        ["Car chargers", "Wired and inspected."],
      ],
    },
  },
  heating: {
    label: "Heating & cooling",
    nav: ["Heating", "Cooling", "Tune-ups", "Contact"],
    line: "Warm in January, cool in July, and a person who picks up all year.",
    buttons: ["Book a tune-up", "Get an estimate"],
    sign: ["NO HEAT? CALL US", "FURNACE CHECKS", "COOL ALL SUMMER"],
    facts: [weekdays, area, ["No heat?", "Call any time"]],
    list: {
      title: "What we do",
      rows: [
        ["Furnaces", "Fixed, or replaced when it’s time."],
        ["Air conditioning", "Checked before the first hot week."],
        ["Tune-ups", "Twice a year. We’ll remind you."],
        ["Ducts", "Cleaned, sealed, and quiet again."],
      ],
    },
  },
  lawn: {
    label: "Lawn & landscaping",
    nav: ["Mowing", "Gardens", "Snow", "Contact"],
    line: "Mowed, edged and cleaned up before you’re home from work.",
    buttons: ["Get a quote", "See our work"],
    sign: ["WE MOW", "SPRING CLEANUP", "WE PLOW TOO"],
    facts: [["Season", "April to November"], area, ["Winter", "We plow, too"]],
    list: {
      title: "What we do",
      rows: [
        ["Mowing", "Same day every week."],
        ["Beds and mulch", "Weeded, edged, topped up."],
        ["Planting", "What grows here, where it’ll grow."],
        ["Snow", "Cleared before seven."],
      ],
    },
  },
  cleaning: {
    label: "Cleaning or power washing",
    nav: ["Homes", "Offices", "Prices", "Contact"],
    line: "Homes, offices and the corner nobody gets to. We bring everything.",
    buttons: ["Get a quote", "Book a cleaning"],
    sign: ["SPOTLESS", "WE BRING IT ALL", "FREE QUOTES"],
    facts: [["Hours", "Monday to Saturday, 8\u00a0to\u00a06"], area, ["Quotes", "Free, by phone"]],
    list: {
      title: "What we clean",
      rows: [
        ["Every week", "Same day, same person."],
        ["Deep clean", "Ovens, baseboards, behind the fridge."],
        ["Move-out", "Empty house, clean house."],
        ["Outside", "Siding, decks and driveways."],
      ],
    },
  },
  handy: {
    label: "Handyman, moving or repairs",
    nav: ["What we do", "Our work", "Areas", "Contact"],
    line: "We pick up the phone, and we show up when we said we would.",
    buttons: ["Get a free estimate", "See our work"],
    sign: ["FREE ESTIMATES", "WE SHOW UP", "NO MESS LEFT"],
    facts: [weekdays, area, ["Emergencies", "Call any time"]],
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
  auto: {
    label: "Auto repair or detailing",
    nav: ["Repairs", "Tires", "Hours", "Contact"],
    line: "We’ll show you the worn part before we replace it.",
    buttons: ["Book a repair", "Get a price"],
    sign: ["BRAKES AND TIRES", "FREE ESTIMATES", "FIX THAT NOISE"],
    facts: [["Hours", "Monday to Friday, 8\u00a0to\u00a05"], where, ["Towing", "Call any time"]],
    list: {
      title: "What we fix",
      rows: [
        ["Brakes", "Same day, most days."],
        ["Oil and filters", "Done on your lunch break."],
        ["Check engine light", "We find out why it’s on."],
        ["Tires", "Mounted, balanced, rotated."],
      ],
    },
  },
  salon: {
    label: "Hair salon",
    nav: ["Services", "Prices", "Our team", "Book"],
    line: "Cuts, color, and somebody who listens first. New guests welcome.",
    buttons: ["Book a chair", "See prices"],
    sign: ["NEW GUESTS", "WELCOME", "BRIDES TOO"],
    facts: [["Open", "Tuesday to Saturday, 9\u00a0to\u00a06"], where, ["Weddings", "We come to you"]],
    list: {
      title: "Services",
      rows: [
        ["Cut and style", "$45"],
        ["Color", "from $90"],
        ["Blowout", "$35"],
        ["Updo", "$60"],
      ],
    },
  },
  barber: {
    label: "Barber shop",
    nav: ["Cuts", "Prices", "Barbers", "Book"],
    line: "A good cut and a good story. Walk-ins welcome until four.",
    buttons: ["Book a chair", "See prices"],
    sign: ["HOT SHAVES", "WALK INS WELCOME", "KIDS TOO"],
    facts: [["Open", "Tuesday to Saturday, 9\u00a0to\u00a06"], where, ["Walk-ins", "Welcome until\u00a04"]],
    list: {
      title: "On the board",
      rows: [
        ["Haircut", "$25"],
        ["Beard trim", "$15"],
        ["Hot towel shave", "$30"],
        ["Kids", "$18"],
      ],
    },
  },
  nails: {
    label: "Nails, lashes or beauty",
    nav: ["Services", "Colors", "Gift cards", "Book"],
    line: "Sit down, put your phone away, and pick a color you’d never pick.",
    buttons: ["Book a visit", "See services"],
    sign: ["NEW COLORS IN", "BRING A FRIEND", "GIFT CARDS"],
    facts: [["Open", "Tuesday to Saturday, 10\u00a0to\u00a07"], where, ["Groups", "Up to six at once"]],
    list: {
      title: "Services",
      rows: [
        ["Manicure", "$25"],
        ["Pedicure", "$40"],
        ["Gel set", "$55"],
        ["Lash lift", "$65"],
      ],
    },
  },
  gym: {
    label: "Gym, coach or team",
    nav: ["Classes", "Coaches", "Prices", "Join"],
    line: "The first class is free. The second one is harder.",
    buttons: ["Try a free class", "See the schedule"],
    sign: ["FIRST CLASS FREE", "LIFT SOMETHING", "OPEN AT 5"],
    facts: [["Open", "Every day, 5\u00a0am to 10\u00a0pm"], where, ["First class", "Free"]],
    list: {
      title: "This week",
      rows: [
        ["Barbell basics", "Monday at\u00a06"],
        ["Early circuit", "Weekdays at\u00a05:30"],
        ["Open gym", "All day, every day"],
        ["Kids’ class", "Saturday at\u00a010"],
      ],
    },
  },
  dentist: {
    label: "Dentist",
    nav: ["Services", "New patients", "Insurance", "Book"],
    line: "Gentle hands and no lectures, even if it’s been a few years.",
    buttons: ["Book a visit", "New patients"],
    sign: ["NEW PATIENTS", "WELCOME", "NO LECTURES"],
    facts: [["Open", "Monday to Thursday, 8\u00a0to\u00a05"], where, ["Toothache?", "Call. We’ll fit you in"]],
    list: {
      title: "What we do",
      rows: [
        ["Cleanings", "Twice a year, and you’re set."],
        ["Fillings", "Quick, and you’ll be numb."],
        ["Kids", "They get to ride the chair."],
        ["Emergencies", "Chipped, lost or hurting."],
      ],
    },
  },
  health: {
    label: "Doctor, therapy or wellness",
    nav: ["What to expect", "Our team", "Insurance", "Book"],
    line: "Take a breath. We’ll start wherever you are.",
    buttons: ["Book a visit", "What to expect"],
    sign: ["TAKE A BREATH", "NEW PATIENTS", "WELCOME"],
    facts: [["Open", "Monday to Friday, 8\u00a0to\u00a06"], where, ["First visit", "About 50\u00a0minutes"]],
    list: {
      title: "Your first visit",
      rows: [
        ["Before", "One short form. Five minutes."],
        ["When you arrive", "Somebody says hello."],
        ["In the room", "You talk, we listen."],
        ["Afterward", "A plan that fits on one page."],
      ],
    },
  },
  shop: {
    label: "Clothing or gift shop",
    nav: ["New in", "Shop", "Gift cards", "Visit"],
    line: "New things on the rail every Thursday. Come try something on.",
    buttons: ["See what’s new", "Visit the shop"],
    sign: ["NEW ON THURSDAY", "COME TRY IT ON", "WE WRAP GIFTS"],
    facts: [["Open", "Tuesday to Saturday, 10\u00a0to\u00a06"], where, ["Returns", "Two weeks, no questions"]],
    list: {
      title: "New in",
      rows: [
        ["The linen shirt", "$58"],
        ["Canvas tote", "$24"],
        ["The good socks", "$12"],
        ["Gift cards", "Any amount"],
      ],
    },
  },
  flowers: {
    label: "Florist or garden center",
    nav: ["Bouquets", "Weddings", "Plants", "Find us"],
    line: "Cut this morning, on the table by lunch. Tell us who it’s for.",
    buttons: ["Send flowers", "Plan a wedding"],
    sign: ["FRESH FLOWERS", "CALL YOUR MOM", "WE DELIVER"],
    facts: [["Open", "Monday to Saturday, 9\u00a0to\u00a05"], where, ["Delivery", "Same day, if you call by noon"]],
    list: {
      title: "From the cooler",
      rows: [
        ["The small one", "$25"],
        ["The big one", "$60"],
        ["Whatever’s best today", "You name the price"],
        ["Weddings", "Come in and we’ll talk"],
      ],
    },
  },
  pets: {
    label: "Vet, groomer or pet care",
    nav: ["Services", "Prices", "First visit", "Book"],
    line: "Baths, nails and a pocket full of treats. Nervous dogs get extra time.",
    buttons: ["Book a visit", "See services"],
    sign: ["ALL DOGS", "ARE GOOD DOGS", "CATS TOO"],
    facts: [["Open", "Monday to Saturday, 8\u00a0to\u00a06"], where, ["First visit", "Come say hi, no charge"]],
    list: {
      title: "Services",
      rows: [
        ["Bath and brush", "from $35"],
        ["Full groom", "from $60"],
        ["Nail trim", "$15"],
        ["A sniff around", "Free"],
      ],
    },
  },
  photo: {
    label: "Photographer or videographer",
    nav: ["Weddings", "Portraits", "Prices", "Book"],
    line: "Weddings, seniors, and families who hate having their picture taken.",
    buttons: ["Check a date", "See the pictures"],
    sign: ["SAY CHEESE", "SENIOR PHOTOS", "BOOK YOUR DATE"],
    facts: [
      ["Booking", "Evenings and weekends"],
      ["Area", "Your town, or wherever you’re going"],
      ["Pictures", "Back in three weeks"],
    ],
    list: {
      title: "What we shoot",
      rows: [
        ["Weddings", "First button to last dance."],
        ["Seniors", "Bring the letter jacket."],
        ["Families", "Kids, dogs and all."],
        ["You at work", "So people know your face."],
      ],
    },
  },
  events: {
    label: "Theater, music or events",
    nav: ["What’s on", "Tickets", "Rent the room", "Visit"],
    line: "Doors at seven, lights down at eight. Save yourself a seat.",
    buttons: ["Get tickets", "What’s on"],
    sign: ["TONIGHT AT 8", "DOORS AT 7", "GOOD SEATS LEFT"],
    facts: [["Doors", "An hour before the show"], where, ["Box office", "Open from noon"]],
    list: {
      title: "Coming up",
      rows: [
        ["Friday", "The spring musical"],
        ["Saturday", "Two bands, one stage"],
        ["Sunday", "Matinee, pay what you can"],
        ["Next month", "Open mic. Sign up at the door."],
      ],
    },
  },
  inn: {
    label: "Inn, cabin or campground",
    nav: ["Rooms", "Things to do", "Prices", "Book"],
    line: "Three rooms, one porch and no reason to hurry. Stay the weekend.",
    buttons: ["Check the dates", "See the rooms"],
    sign: ["VACANCY", "BREAKFAST AT 8", "STAY TWO NIGHTS"],
    facts: [
      ["Check-in", "After\u00a03"],
      ["Where", "Your road, your town"],
      ["Breakfast", "Included, until\u00a010"],
    ],
    list: {
      title: "The rooms",
      rows: [
        ["The front room", "Sleeps two, morning sun"],
        ["The loft", "Sleeps four, mind your head"],
        ["The cabin", "By the water, with a wood stove"],
        ["Tent sites", "Showers up by the house"],
      ],
    },
  },
  realty: {
    label: "Real estate",
    nav: ["Homes", "Selling", "About", "Contact"],
    line: "Your next house has its lights on somewhere. Let’s go find it.",
    buttons: ["See the homes", "What’s mine worth?"],
    sign: ["OPEN HOUSE", "SUNDAY AT 1", "COME LOOK AROUND"],
    facts: [
      ["Open houses", "Sundays, 1\u00a0to\u00a03"],
      ["Area", "Your town, and the ones around it"],
      ["Call", "Your phone number"],
    ],
    list: {
      title: "On the market",
      rows: [
        ["Three bedrooms, big porch", "Open Sunday"],
        ["Brick ranch, new roof", "Just listed"],
        ["Farmhouse on two acres", "Open Sunday"],
        ["Starter near the school", "New price"],
      ],
    },
  },
  office: {
    label: "Law, accounting or insurance",
    nav: ["What we do", "Our people", "Fees", "Contact"],
    line: "Plain answers to expensive questions. The first talk is free.",
    buttons: ["Book a first talk", "What we do"],
    sign: ["PLAIN ANSWERS", "FIRST TALK FREE", "COME ON IN"],
    facts: [["Hours", "Monday to Friday, 9\u00a0to\u00a05"], where, ["First talk", "Free, about half an hour"]],
    list: {
      title: "What people come in for",
      rows: [
        ["Buying a house", "We read every page."],
        ["Starting a business", "The papers, in the right order."],
        ["Taxes", "Filed, and explained."],
        ["Wills", "Easier than you’d think."],
      ],
    },
  },
  startup: {
    label: "Startup or tech",
    nav: ["Product", "Pricing", "Docs", "Log in"],
    line: "The part of your day you hate, done before your coffee’s cold.",
    buttons: ["Try it free", "See how it works"],
    sign: ["NOW IN BETA", "ASK FOR A DEMO", "WE SHIP FRIDAYS"],
    facts: [
      ["Price", "Free while you try it"],
      ["Setup", "About five minutes"],
      ["Help", "A person, by email"],
    ],
    list: {
      title: "How it works",
      rows: [
        ["Sign up", "An email address. That’s it."],
        ["Bring your stuff", "Paste it in, or upload a file."],
        ["Look it over", "Change what’s wrong."],
        ["Get on with your day", "It runs without you."],
      ],
    },
  },
  other: {
    label: "Something else",
    nav: ["What we do", "About", "Hours", "Contact"],
    line: "Call, write or come by. You’ll get a person, not a menu.",
    buttons: ["Get in touch", "What we do"],
    sign: ["COME ON IN", "WE’RE OPEN", "ASK US ANYTHING"],
    facts: [["Hours", "Monday to Friday, 9\u00a0to\u00a05"], where, ["Call", "Your phone number"]],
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

/** The kinds as people look for theirs. */
export const shelves: [title: string, kinds: KindId[]][] = [
  ["Church and community", ["church", "youth", "nonprofit", "school"]],
  ["Food and drink", ["restaurant", "pizza", "coffee", "bakery", "bar", "farm"]],
  ["Home and auto", ["builder", "plumbing", "electric", "heating", "lawn", "cleaning", "handy", "auto"]],
  ["Hair, beauty and health", ["salon", "barber", "nails", "gym", "dentist", "health"]],
  ["Shops and services", ["shop", "flowers", "pets", "photo", "events", "inn", "realty", "office", "startup"]],
  ["Anything else", ["other"]],
];
