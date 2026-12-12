import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import BookSiteVisitClient from "./BookSiteVisitClient";

export const metadata: Metadata = pageMeta({
  title: "Book a Free Site Visit",
  description: "Schedule a guided site visit to plots in Panvel or Khalapur-Khopoli. Pick a date and we'll arrange the rest.",
  path: "/book-site-visit",
});

export default function Page() {
  return <BookSiteVisitClient />;
}
