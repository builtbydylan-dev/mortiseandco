import { cacheLife } from "next/cache";

/** The year for a copyright line. It moves on by itself. */
export async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
