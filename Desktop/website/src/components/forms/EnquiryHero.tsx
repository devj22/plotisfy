import { ArrowDown } from "lucide-react";
import EnquiryCard from "@/components/forms/EnquiryCard";

interface Props {
  eyebrow: string;
  headline: string;
  intro?: string;
  priceLine: string;
  priceNote: string;
  cta: string;
  ctaNote?: string;
  form: React.ComponentProps<typeof EnquiryCard>;
  bg?: string;
  /** Use "h2" when the page already has its own h1. */
  headlineAs?: "h1" | "h2";
}

/**
 * Opening section with the enquiry form beside the copy. On phones the order
 * is headline → budget/price → CTA → form, with the page content below.
 */
export default function EnquiryHero({ eyebrow, headline, intro, priceLine, priceNote, cta, ctaNote, form, bg = "bg-[#0D2F5B]", headlineAs: Headline = "h1" }: Props) {
  return (
    <section className={`${bg} py-12 md:py-16 px-4 sm:px-6 lg:px-8`}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-8 lg:gap-12 items-start">
        <div className="lg:pt-4 min-w-0">
          <p className="text-[#E7B08A] text-xs font-bold uppercase tracking-widest mb-4">{eyebrow}</p>
          <Headline className="text-white text-3xl md:text-5xl font-bold leading-tight mb-4">{headline}</Headline>
          {intro && <p className="text-white/75 text-lg leading-relaxed max-w-xl mb-6">{intro}</p>}
          <div className="mb-6">
            <p className="text-white text-3xl md:text-4xl font-bold">{priceLine}</p>
            <p className="text-white/70 text-sm mt-1">{priceNote}</p>
          </div>
          <a
            href="#enquire"
            className="inline-flex items-center gap-2 bg-[#B86A3C] text-white font-bold px-5 py-3 rounded-xl hover:bg-[#9a5630] transition-colors"
          >
            {cta} <ArrowDown className="w-4 h-4 lg:hidden" />
          </a>
          {ctaNote && <p className="text-white/60 text-sm mt-3">{ctaNote}</p>}
        </div>
        <EnquiryCard {...form} />
      </div>
    </section>
  );
}
