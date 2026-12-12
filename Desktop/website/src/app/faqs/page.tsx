import type { Metadata } from "next";
import { JsonLd, pageMeta } from "@/lib/seo";
import { FAQS } from "@/lib/data";
import FaqsClient from "./FaqsClient";

export const metadata: Metadata = pageMeta({
  title: "Buying Land in Panvel & Khalapur: FAQs",
  description: "Answers on documents to check, NRI purchases, site visits and the buying process for land in Panvel and Khalapur-Khopoli.",
  path: "/faqs",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
      <FaqsClient />
    </>
  );
}
