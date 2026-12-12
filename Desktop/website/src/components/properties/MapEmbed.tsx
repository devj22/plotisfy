"use client";

import { useState } from "react";
import { MapPin, Navigation } from "lucide-react";

/**
 * Map facade: shows a placeholder until the visitor asks for the map, then
 * loads the Google Maps embed. Keeps the heavy iframe off the initial load.
 */
export default function MapEmbed({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const [show, setShow] = useState(false);
  const q = `${lat},${lng}`;

  if (show) {
    return (
      <iframe
        title={`Map of ${label}`}
        src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full h-72 rounded-xl border border-[#E2DDD6]"
      />
    );
  }

  return (
    <div className="bg-[#F7F3ED] rounded-xl h-64 flex items-center justify-center border border-[#E2DDD6]">
      <div className="text-center px-4">
        <MapPin className="w-8 h-8 text-[#B86A3C] mx-auto mb-2" aria-hidden="true" />
        <p className="text-[#162338] text-sm font-medium">{label}</p>
        <p className="text-xs text-[#6B7B94] mt-1">{lat.toFixed(4)}, {lng.toFixed(4)}</p>
        <div className="flex flex-wrap justify-center gap-2 mt-3">
          <button
            type="button"
            onClick={() => setShow(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#0D2F5B] px-3 py-1.5 rounded-lg hover:bg-[#0a2347] transition-colors"
          >
            <MapPin className="w-3 h-3" aria-hidden="true" /> Show map
          </button>
          <a
            href={`https://maps.google.com/?q=${q}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D2F5B] border border-[#0D2F5B] px-3 py-1.5 rounded-lg hover:bg-[#0D2F5B] hover:text-white transition-colors"
          >
            <Navigation className="w-3 h-3" aria-hidden="true" /> Open in Google Maps
          </a>
        </div>
      </div>
    </div>
  );
}
