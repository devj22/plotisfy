import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MobileCTA from "@/components/layout/MobileCTA";
import PropertyCard from "@/components/properties/PropertyCard";
import EnquiryHero from "@/components/forms/EnquiryHero";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { pageMeta } from "@/lib/seo";
import { INFRASTRUCTURE_HIGHLIGHTS } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { mapDbProperty } from "@/lib/db-mappers";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

// Listings come from the database: re-render at most every 5 minutes so
// cards never show stale area, price or availability.
export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: "Land & Plots for Sale in Khalapur and Khopoli",
  description: "Land for sale in Khalapur and Khopoli on the Mumbai–Pune Expressway corridor. Land-only budgets from ₹2.5 crore. See available parcels.",
  path: "/locations/khalapur",
});

export default async function KhalaburPage() {
  const rows = await prisma.property
    .findMany({
      where: { location: { in: ["Khalapur", "Khalapur - Khopoli"] }, published: true, status: "available" },
      orderBy: { createdAt: "desc" },
    }).catch(() => []);
  const props = rows.map(mapDbProperty);

  return (
    <>
      <Navbar />
      <main>
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Locations", path: "/locations" },
            { name: "Khalapur - Khopoli", path: "/locations/khalapur" },
          ]}
        />
        <EnquiryHero
          bg="bg-[#162338]"
          eyebrow="Khalapur + Khopoli land enquiries"
          headline="Looking for land in Khalapur or Khopoli?"
          intro="Discuss agricultural or residential land that fits your location, area and intended use."
          priceLine="₹2.5 crore+"
          priceNote="Land-only purchase budget"
          cta="Request matching land options"
          ctaNote="Parcel location, acreage and asking price before a site visit."
          form={{
            source: "location_khalapur_form",
            heading: "Tell us what you need",
            submitLabel: "Request matching land options",
            successMessage: "Thank you. Plotzify has received your Khalapur / Khopoli land enquiry. Our team will contact you to discuss matching land.",
            locations: ["Khalapur", "Khopoli", "Either Khalapur or Khopoli"],
            context: "Location page enquiry",
          }}
        />

        <section className="py-14 bg-[#F7F3ED] px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-[#0D2F5B] text-2xl font-bold">
                  Available Plots in Khalapur - Khopoli ({props.length})
                </h2>
                <p className="text-[#6B7B94] text-sm mt-1">All listings are verified by our team</p>
              </div>
              <Link
                href="/properties?location=khalapur"
                className="hidden sm:flex items-center gap-1.5 text-[#0D2F5B] font-semibold text-sm hover:text-[#B86A3C]"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {props.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 bg-white px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-[#0D2F5B] text-2xl font-bold text-center mb-8">
              The Expressway Advantage
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-1 gap-6 max-w-2xl mx-auto">
              {INFRASTRUCTURE_HIGHLIGHTS.filter((h) => h.location === "Khalapur - Khopoli").map((item) => (
                <div key={item.id} className="bg-[#F7F3ED] rounded-2xl p-6 border border-[#E2DDD6]">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-[#162338] rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                      🛣️
                    </div>
                    <div>
                      <div className="text-xs text-[#B86A3C] font-semibold uppercase tracking-wide mb-1">
                        {item.source}
                      </div>
                      <h3 className="text-[#0D2F5B] font-bold mb-2">{item.title}</h3>
                      <p className="text-[#6B7B94] text-sm leading-relaxed">{item.description}</p>
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#0D2F5B] font-medium hover:text-[#B86A3C] mt-3 inline-block"
                      >
                        Official Source ↗
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <MobileCTA />
    </>
  );
}
