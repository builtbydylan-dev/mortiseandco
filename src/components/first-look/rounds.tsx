import type { ReactElement } from "react";
import type { KindId } from "./kinds";
import { DogBed, Dahlia, GiftBox, Lens, Mirror, Plate, Pole, Smile, Stethoscope, Swatches } from "./rounds/counter";
import { Fan, Meter, SawBlade, Sprinkler, ToolClock, Valve, Washer, Wheel } from "./rounds/shed";
import { Barrel, Breakfast, Coffee, Donut, Pizza, Sunflower, Supper } from "./rounds/table";
import {
  Crayons,
  DiscoBall,
  FrontDoor,
  RoseWindow,
  RotaryPhone,
  RoundWindow,
  Safe,
  Speaker,
  StartButton,
} from "./rounds/town";

/*
 * The big and bright look has one giant round thing for each kind of place. All are drawn around (0, 0), about 440
 * in radius.
 */
export const rounds: Record<KindId, () => ReactElement> = {
  church: RoseWindow,
  youth: Speaker,
  nonprofit: Supper,
  school: Crayons,
  restaurant: Breakfast,
  pizza: Pizza,
  coffee: Coffee,
  bakery: Donut,
  bar: Barrel,
  farm: Sunflower,
  builder: SawBlade,
  plumbing: Valve,
  electric: Meter,
  heating: Fan,
  lawn: Sprinkler,
  cleaning: Washer,
  handy: ToolClock,
  auto: Wheel,
  salon: Mirror,
  barber: Pole,
  nails: Swatches,
  gym: Plate,
  dentist: Smile,
  health: Stethoscope,
  shop: GiftBox,
  flowers: Dahlia,
  pets: DogBed,
  photo: Lens,
  events: DiscoBall,
  inn: RoundWindow,
  realty: FrontDoor,
  office: Safe,
  startup: StartButton,
  other: RotaryPhone,
};

/** These have no up or down, so they go on turning while someone scrolls. */
export const turning: KindId[] = [
  "church",
  "nonprofit",
  "school",
  "restaurant",
  "pizza",
  "coffee",
  "bakery",
  "farm",
  "builder",
  "heating",
  "lawn",
  "auto",
  "nails",
  "gym",
  "shop",
  "flowers",
  "pets",
  "photo",
];
