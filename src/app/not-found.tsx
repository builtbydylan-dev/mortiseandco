import type { Metadata } from "next";
import { Lift } from "@/components/lift";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return <Lift />;
}
