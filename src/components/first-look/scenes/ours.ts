import type { MakeScene } from "./kit";
import { shopWindow } from "./other";

/** Our own shop: the same window, in walnut. It opens once you've had a moment to see that it was closed. */
const ours: MakeScene = (shop) =>
  shopWindow(shop, { paint: { front: "#4a2e1d", edge: "#7c5235", side: "#38220f", deep: "#22130a" }, opens: 0.6 });

export default ours;
