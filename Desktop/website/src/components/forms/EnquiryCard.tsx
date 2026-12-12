"use client";

import { useId, useState } from "react";
import { CheckCircle, MessageCircle } from "lucide-react";
import QualifiedLeadForm from "@/components/forms/QualifiedLeadForm";
import { reportConversion } from "@/lib/gtag";

interface Props {
  /** Form identifier saved with the lead, e.g. "location_panvel_form". */
  source: string;
  heading: string;
  submitLabel: string;
  successMessage: string;
  /** Location choices. One choice is saved as-is; several show a picker that starts blank. */
  locations?: string[];
  /** Property the enquiry is about (uses that property's budget bands, if it has its own). */
  propertyId?: string;
  /** Saved in the lead's message for context. */
  context: string;
}

/**
 * Enquiry card shown near the top of the location pages and property offer
 * pages. Reuses the budget-first QualifiedLeadForm: below the budget minimum it
 * collects nothing; eligible buyers give name, phone, purpose and area. The
 * lead conversion fires only after the server confirms the save.
 */
export default function EnquiryCard({ source, heading, submitLabel, successMessage, locations = [], propertyId, context }: Props) {
  const id = useId();
  const [location, setLocation] = useState(locations.length === 1 ? locations[0] : "");
  const [saved, setSaved] = useState(false);

  return (
    <div id="enquire" className="bg-white rounded-2xl border border-[#E2DDD6] shadow-2xl overflow-hidden text-left scroll-mt-24">
      <div className="bg-[#F7F3ED] px-5 py-4 border-b border-[#E2DDD6]">
        <h2 className="text-[#0D2F5B] font-bold text-lg leading-snug">{heading}</h2>
      </div>
      <div className="px-5 py-5">
        {saved ? (
          <div role="status" className="text-center py-6">
            <CheckCircle className="w-10 h-10 text-[#2D7A4F] mx-auto mb-3" />
            <p className="text-[#162338] text-sm leading-relaxed mb-5">{successMessage}</p>
            <a
              href="https://wa.me/918169693894"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => reportConversion()}
              className="inline-flex items-center gap-2 bg-[#25D366] text-white font-bold px-5 py-2.5 rounded-xl text-sm hover:bg-[#1eb558] transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Continue on WhatsApp
            </a>
          </div>
        ) : (
          <QualifiedLeadForm
            source={source}
            propertyId={propertyId}
            context={location ? `${context} — ${location}` : context}
            submitLabel={submitLabel}
            onSaved={() => setSaved(true)}
            extraPayload={location ? { locationPreference: location } : undefined}
            extraFields={
              locations.length > 1 ? (
                <div>
                  <label htmlFor={`${id}-location`} className="block text-xs font-semibold text-[#162338] mb-1">Preferred location *</label>
                  <select
                    id={`${id}-location`}
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full border border-[#E2DDD6] rounded-lg px-3 py-2.5 text-sm text-[#162338] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D2F5B]/30 focus:border-[#0D2F5B]"
                  >
                    <option value="" disabled>Select location</option>
                    {locations.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              ) : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
