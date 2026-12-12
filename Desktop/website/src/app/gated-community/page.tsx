import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import GatedCommunityClient from "./GatedCommunityClient";

export const metadata: Metadata = pageMeta({
  title: "Gated Community Plots near Panvel",
  description: "Plots in gated layout projects near Panvel and Khalapur. See project details and enquire about availability.",
  path: "/gated-community",
});

export default function Page() {
  return <GatedCommunityClient />;
}
