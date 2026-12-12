import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import PropertiesClient from "./PropertiesClient";

export const metadata: Metadata = pageMeta({
  title: "Plots & Land for Sale near Navi Mumbai",
  description: "Browse land for sale in Panvel, Khalapur, Khopoli and Karjat. Filter by zone, size and budget. Plots with title details and road access.",
  path: "/properties",
});

export default function Page() {
  return <PropertiesClient />;
}
