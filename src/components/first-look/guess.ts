import type { KindId } from "./kinds";

/*
 * What gives a kind of place away in its name, typed in small letters. A word that could be a street, a person or
 * a hobby ("Barn", "Stone", "Garden") is only a hint, and any clue beats it.
 */
const clues: Record<Exclude<KindId, "other">, { sure: string; hint?: string }> = {
  church: {
    sure: "church|chapel|ministr(y|ies)|parish|cathedral|tabernacle|baptist|methodist|lutheran|presbyterian|catholic|episcopal|pentecostal|nazarene|assembly of god|congregation(al)?|worship center|bible (church|fellowship)|calvary|vineyard fellowship|orthodox|ame|a\\.m\\.e\\.|synagogue|temple beth",
    hint: "fellowship|worship|gospel|bible|christian|christ|faith|grace|trinity|zion|bethel|covenant|redeemer|[ei]mmanuel|(st|saint)\\.? \\w+('s|’s)?",
  },
  youth: {
    sure: "youth( group| ministr(y|ies)| night)?|student ministr(y|ies)|students|(kids|children('s|’s)?) (ministr(y|ies)|church)|vbs|young life|sunday school|church camp|bible camp|kids club|awana",
    hint: "teens?",
  },
  nonprofit: {
    sure: "nonprofit|foundation|charit(y|ies)|food (bank|pantry)|pantry|shelter|mission|relief|outreach|rotary|lions club|kiwanis|habitat for humanity|community (center|action|garden|kitchen|council)|coalition|volunteers?|fund|united way|boys (&|and) girls club|friends of( the)?|soup kitchen|rescue mission",
    hint: "community|hope|neighbors|together|alliance|association|society|initiative|project",
  },
  school: {
    sure: "daycare|day care|child ?care|preschool|pre-?k|kindergarten|montessori|schools?|academy|elementary|tutor(s|ing)?|learning center|early learning|nursery school|head start|after ?school",
    hint: "kids|children('s|’s)?|little \\w+|tots|learning|university|college",
  },
  restaurant: {
    sure: "restaurant|diner|grille?|eatery|bistro|kitchen|bbq|barbe[cq]ue|smokehouse|burgers?|tacos?|taqueria|cantina|sushi|ramen|noodles?|wings|steak ?house|seafood|chop ?house|sandwich(es)?|subs|deli|buffet|catering|food truck|pancake house|hibachi|chinese|mexican|italian|thai|indian cuisine|soul food|gyros?|hot ?dogs?",
    hint: "pasta|table|skillet|griddle|fork|spoon|plate|family restaurant|foods?|eats|supper|fish|chicken|spice",
  },
  pizza: { sure: "pizzas?|pizzeria|pizza shop|pies? & subs|calzones?|slices?" },
  coffee: {
    sure: "coffee|espresso|roasters?|roastery|caf[eé]|java|latte|tea ?(house|room|shop)|bubble tea|boba",
    hint: "brews|beans?|grounds|perk",
  },
  bakery: {
    sure: "baker(y|ies)|bakes?|bakeshop|donuts?|doughnuts?|cakes?|cupcakes?|cookies?|pastr(y|ies)|patisserie|pies?|bagels?|cand(y|ies)|chocolates?|chocolatier|sweets|ice cream|creamery|custard|gelato|desserts?|confections?|fudge",
    hint: "bread|sugar|treats|baking",
  },
  bar: {
    sure: "bar( & grille?)?|pub|tavern|brewing|brewery|brewhouse|taproom|tap ?house|ale ?house|winery|wines?|vineyards?|distillery|distilling|spirits|cider(y|works)?|saloon|lounge|beer|cocktails?|meadery",
    hint: "cellars?|barrel|mug|pint|keg|drafts?",
  },
  farm: {
    sure: "farms?|orchards?|ranch|dairy|feed( & seed| store)?|farmers?('s|’s|s’)? market|produce|maple syrup|honey|alpacas?|cattle|poultry|pumpkin patch|apiary|grain|tractor|butcher|meats",
    hint: "acres|barn|market|harvest|homestead|meadows?|fields?",
  },
  builder: {
    sure: "construction|contract(ing|ors?)|builders?|building|remodel(ing|ers)?|renovations?|roof(ing|ers)?|gutters?|siding|windows( & doors)?|flooring|floors|tile|carpets?|drywall|carpentry|carpenters?|cabinets?|cabinetry|kitchens? (&|and) baths?|woodwork(s|ing)?|masonry|concrete|paving|asphalt|excavating|excavation|foundation repair|decks?|fenc(e|ing)|framing|homes by|custom homes|millwork|architects?|architecture",
    hint: "design build|stone|brick|timber|homes",
  },
  plumbing: {
    sure: "plumbing|plumbers?|septic|drains?|sewers?|rooter|water heaters?|well drilling|pipes?",
    hint: "water",
  },
  electric: { sure: "electric(al)?|electricians?|solar|lighting|generators?|wiring", hint: "power|volt|current|light" },
  heating: {
    sure: "heating|cooling|hvac|furnaces?|air condition(ing|ers?)|heat(ing)? (&|and) air|heating (&|and) (cooling|air)|refrigeration|ductwork|mechanical|chimneys?|fireplaces?",
    hint: "comfort|air|climate",
  },
  lawn: {
    sure: "lawns?|landscap(e|es|ing|ers?)|mowing|turf|tree (service|care|removal)|trees?|yard|snow ?(removal|plow(ing|s)?)|plow(ing|s)?|irrigation|hardscap(e|es|ing)|mulch|sod",
    hint: "green|outdoor",
  },
  cleaning: {
    sure: "cleaning|cleaners?|maids?|janitorial|(power|pressure) ?wash(ing)?|housekeeping|laundr(y|omat)|dry ?clean(ing|ers)|soft wash|restoration|carpet cleaning|window (cleaning|washing)",
    hint: "clean|shine|sparkle|spotless|fresh",
  },
  handy: {
    sure: "handyman|handy ?(man|men|woman)|home (improvement|repairs?|services?)|repairs?|moving|movers|hauling|junk( removal)?|pest( control)?|exterminat(ing|ors?)|locksmiths?|paint(ing|ers?)|appliances?|garage doors?|property (maintenance|services)|maintenance|welding|pools?|storage|hardware|demolition|dumpsters?|towing|trucking|logistics|transport",
    hint: "services|tools?",
  },
  auto: {
    sure: "auto(s|motive| ?body| ?repair| ?sales| ?glass| ?detailing| ?parts)?|cars?|body shop|collision|garage|tires?|mechanics?|transmissions?|mufflers?|brakes|detail(ing|ers?)|car wash|motors?|motorsports|motorcycles?|cycles|diesel|rv|trucks?|customs",
    hint: "speed|performance|wheels|shop",
  },
  salon: {
    sure: "salons?|hair|hairdress(er|ers|ing)|stylists?|blow ?dry|blowouts?|braids|locs|curls|extensions",
    hint: "styles?|studio|cuts|tresses|mane",
  },
  barber: { sure: "barbers?|barber ?shop|fades?|shaves?|men('s|’s) (cuts|grooming)", hint: "clips?|razor|chop shop" },
  nails: {
    sure: "nails?( bar| salon| spa| studio)|nails|lash(es)?( bar)?|brows?( bar)?|beauty( bar| salon| shop| studio| supply)?|skin( ?care)?|esthetics|aesthetics|makeup|waxing|tanning|med ?spa|spa|cosmetics|microblading|glam|tattoos?|ink|piercing",
    hint: "polish|glow|bare",
  },
  gym: {
    sure: "gym|fitness|crossfit|strength|training|trainers?|yoga|pilates|martial arts|karate|jiu[- ]?jitsu|bjj|taekwondo|boxing|dance( studio| academy)?|gymnastics|cheer|athletics?|sports?|baseball|softball|basketball|soccer|football|hockey|wrestling|volleyball|golf|bowling|coach(ing)?|running|cycling|swim( club| school)?|barbell|league",
    hint: "team|club|warriors|move|power",
  },
  dentist: { sure: "dent(al|ists?|istry)|orthodontics?|orthodontists?|endodontics?|smiles?|braces|teeth|tooth" },
  health: {
    sure: "medical|doctors?|clinics?|chiropract(ic|ors?)|therap(y|ies|ists?)|physical therapy|counsel(ing|ors?)|wellness|health( ?care)?|massage|acupuncture|pharmacy|psychology|psychiatry|pediatrics?|family (medicine|practice)|urgent care|hospice|home care|senior (care|living)|optometry|eye care|vision|hearing|midwi(fe|fery|ves)|doula|dermatology|nutrition|rehab|recovery|md|podiatry",
    hint: "care|healing|balance|mind|calm|breathe",
  },
  shop: {
    sure: "boutique|clothing|clothes|apparel|fashions?|gifts?|gift shop|consignment|thrift|vintage|antiques?|resale|jewel(ry|ers?)|shoes?|threads|toys?|books?|bookstore|bookshop|yarn|quilts?|fabrics?|crafts?|candles?|soap|merch|tees|t-shirts|embroidery|screen ?printing|frames?|furniture|decor|home goods|bridal|tuxedos?|formalwear|records|pottery|ceramics",
    hint: "shop|store|goods|mercantile|emporium|trading|closet|house of|designs?|makers?",
  },
  flowers: {
    sure: "florals?|florists?|flowers?|blooms?|blossoms?|garden center|greenhouses?|nursery|nurseries|bouquets?|petals?|plants?|succulents?",
    hint: "gardens?|roses?|lily|stems|botanicals?",
  },
  pets: {
    sure: "(dog|puppy) (training|trainers?|walk(ing|ers?)|park)|pets?|dogs?|doggy|doggie|cats?|pupp(y|ies)|pups?|kittens?|vet|vets|veterinary|veterinarians?|animal (hospital|clinic|rescue|shelter|care)|groom(ing|ers?)|kennels?|paws?|tails?|canine|k-?9|boarding|obedience( training)?|aquariums?|equine|stables?",
    hint: "bark|furry|critters?|horse",
  },
  photo: {
    sure: "photo(s|graphy|graphers?|graphic)?|videograph(y|ers?)|video|films?|productions?|cinema(tic|tography)|portraits?|pictures|media|drones?|imag(es|ing)|studios? & photo|creative",
    hint: "lens|frame|focus|shutter|visuals?|studios?|captures?",
  },
  events: {
    sure: "theat(er|re)|playhouse|players|music|band|orchestra|symphony|choir|chorale|records? label|concerts?|events?|event (center|planning)|venue|festival|arts center|opera|ballet|comedy|dj|entertainment|party|parties|weddings?|ballroom|banquet( hall)?|hall|tickets|museum|gallery|podcast|radio|paint (&|and|n) sip( studio)?",
    hint: "stage|arts?|sound|audio|show|live",
  },
  inn: {
    sure: "inn|hotels?|motels?|lodges?|cabins?|campgrounds?|camp(ing|site)?|resorts?|bed (&|and) breakfast|b ?& ?b|bnb|airbnb|guest ?house|cottages?|retreats?|rv park|travel|tours?|tourism|vacations?|rentals?|marina|charters?|outfitters?|canoe|kayak",
    hint: "lake|river|getaways?|stays?|hollow|adventures?",
  },
  realty: {
    sure: "real estate|realty|realtors?|propert(y|ies)|homes for sale|brokers?|brokerage|title( agency| company)?|apartments?|leasing|property management|house buyers",
    hint: "homes|keys?|land|estates?|living|residential",
  },
  office: {
    sure: "law( firm| offices?| group)?|legal|attorneys?|lawyers?|cpas?|accounting|accountants?|bookkeep(ing|ers?)|tax(es)?|insurance|financial|wealth|investments?|bank|credit union|mortgages?|lending|notary|consult(ing|ants?)|advis(ors?|ory|ers?)|esq|llp|p\\.?l\\.?l\\.?c|funeral home|funerals?|staffing|hr",
    hint: "associates|partners|capital|partners|trust|firm",
  },
  startup: {
    sure: "tech(nology|nologies)?|software|apps?|labs?|digital|cyber|cloud|data|ai|systems?|robotics?|io|saas|computers?|computing|it (services|solutions|support)|web|code|dev|electronics|networks?|startup|analytics|platform|automation",
    hint: "solutions|innovations?|ventures|studio|logic|bytes?",
  },
};

const patterns = Object.entries(clues).map(([kind, { sure, hint }]) => ({
  kind: kind as KindId,
  sure: clue(sure),
  hint: hint && clue(hint),
}));

/** A clue counts as a word of its own, also next to letters like é that \b doesn't know. */
function clue(words: string) {
  return new RegExp(`(?<![\\p{L}\\d])(${words})(?![\\p{L}\\d])`, "gu");
}

/** What kind of place a name sounds like. The last clue counts most: Church Street Diner is a diner. */
export function guessKind(name: string): KindId {
  const text = name.toLowerCase();
  let guess: KindId = "other";
  let best = 0;
  for (const { kind, sure, hint } of patterns) {
    for (const [words, weight] of [
      [sure, 1000],
      [hint, 0],
    ] as const) {
      if (!words) continue;
      const last = [...text.matchAll(words)].at(-1);
      if (!last) continue;
      // Where it ends, and then how much of the name it takes up: "bar & grill" is a surer clue than "grill".
      const score = weight + last.index + last[0].length + last[0].length / 100;
      if (score > best) [guess, best] = [kind, score];
    }
  }
  return guess;
}
