import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileCTA from "@/components/layout/MobileCTA";
import LeadPopup from "@/components/layout/LeadPopup";
import HomePage from "@/components/home/HomePage";
import type { Metadata } from "next";
import { JsonLd, organizationLd, pageMeta, websiteLd } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Land for Sale in Panvel & Khalapur-Khopoli | Plotzify",
  description: "Verified R-Zone and NA plots near Navi Mumbai Airport and the Mumbai–Pune Expressway. Clear title, road access, site visits arranged.",
  path: "/",
  absoluteTitle: true,
});

export default function Page() {
  return (
    <>
      <JsonLd data={[organizationLd, websiteLd]} />
      <Navbar />
      <HomePage />
      <Footer />
      <MobileCTA />
      <LeadPopup />
    </>
  );
}
