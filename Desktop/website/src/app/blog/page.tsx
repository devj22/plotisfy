import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import BlogListClient from "./BlogListClient";

export const metadata: Metadata = pageMeta({
  title: "Land Investment Guides & Market News",
  description: "Guides on Navi Mumbai Airport impact, NAINA, R-Zone vs Green Zone, and land prices in Panvel and Khalapur.",
  path: "/blog",
});

export default function Page() {
  return <BlogListClient />;
}
