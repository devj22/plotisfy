import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import LandDealsClient from "./LandDealsClient";

export const metadata: Metadata = pageMeta({
  title: "Land Deals near Navi Mumbai Airport",
  description: "Current land deals in Panvel and Khalapur-Khopoli, with title and road access checked before listing.",
  path: "/land-deals",
});

export default function Page() {
  return <LandDealsClient />;
}
