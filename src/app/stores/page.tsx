"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Search, MapPin, Clock, MessageCircle, ExternalLink } from "lucide-react";
import {
  BRANCHES,
  buildWhatsAppUrl,
  type BranchCountry,
} from "@/data/frames";
import SiteHeader from "@/components/layout/SiteHeader";

const StoreMap = dynamic(() => import("@/components/stores/StoreMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[360px] items-center justify-center bg-canvas text-[13px] text-mid-gray">
      Memuat peta lokasi gerai Rann Optik...
    </div>
  ),
});

const COUNTRIES: ("all" | BranchCountry)[] = [
  "all",
  "Indonesia",
  "Singapore",
  "Malaysia",
  "Japan",
];

export default function StoresPage() {
  const [country, setCountry] = useState<"all" | BranchCountry>("all");
  const [query, setQuery] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    BRANCHES[0].id
  );

  const visibleBranches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BRANCHES.filter((b) => {
      if (country !== "all" && b.country !== country) return false;
      if (
        q &&
        !b.name.toLowerCase().includes(q) &&
        !b.address.toLowerCase().includes(q) &&
        !b.city.toLowerCase().includes(q) &&
        !b.country.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [country, query]);

  const selectedBranch =
    BRANCHES.find((b) => b.id === selectedBranchId) ?? BRANCHES[0];

  return (
    <div className="min-h-screen bg-paper text-primary-ink">
      <SiteHeader />

      {/* Split Map + Multi-Country Store Directory */}
      <main className="grid min-h-[calc(100vh-100px)] w-full grid-cols-1 lg:grid-cols-12">
        {/* Left 55%: Interactive Map with Branded Rann Optik Logo Pins */}
        <div className="relative min-h-[360px] bg-canvas lg:col-span-7 lg:min-h-[680px]">
          <StoreMap
            branches={visibleBranches}
            selectedBranchId={selectedBranch.id}
            onSelectBranch={(id) => setSelectedBranchId(id)}
          />
        </div>

        {/* Right 45%: Country Tabs & Searchable Store List */}
        <div className="flex flex-col border-l border-hairline bg-paper p-6 sm:p-10 lg:col-span-5">
          <h1 className="font-apple-display text-[28px] font-bold tracking-[0.04em] text-primary-ink uppercase">
            Store Locations
          </h1>

          {/* Country Tabs */}
          <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
            {COUNTRIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCountry(c);
                  const firstMatch =
                    c === "all"
                      ? BRANCHES[0]
                      : BRANCHES.find((b) => b.country === c);
                  if (firstMatch) setSelectedBranchId(firstMatch.id);
                }}
                className={`min-h-[38px] shrink-0 rounded-[6px] border px-3.5 text-[12px] font-medium transition-colors ${
                  country === c
                    ? "border-primary-ink bg-primary-ink text-paper"
                    : "border-hairline bg-paper text-primary-ink hover:border-primary-ink"
                }`}
              >
                {c === "all" ? "Semua Negara" : c}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative mt-4">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-mid-gray"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kota atau negara (Jakarta, Bandung, Singapore, Tokyo)..."
              className="w-full rounded-full border border-hairline bg-canvas py-2.5 pr-4 pl-11 text-[13px] text-primary-ink focus:border-primary-ink focus:bg-paper focus:outline-none"
            />
          </div>

          <p className="mt-4 text-[12px] text-mid-gray">
            Menampilkan {visibleBranches.length} gerai Rann Optik
          </p>

          {/* Branch Directory List */}
          <div className="mt-5 divide-y divide-hairline border-t border-hairline">
            {visibleBranches.map((branch) => {
              const isSelected = selectedBranchId === branch.id;
              return (
                <div
                  key={branch.id}
                  onClick={() => setSelectedBranchId(branch.id)}
                  className={`cursor-pointer py-5 transition-colors ${
                    isSelected ? "bg-canvas/60 -mx-4 px-4" : "hover:bg-canvas/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold tracking-[0.06em] text-link-blue uppercase">
                        {branch.country} • {branch.city}
                      </span>
                      <h2 className="font-apple-display mt-1 text-[17px] font-semibold text-primary-ink uppercase">
                        {branch.name}
                      </h2>
                    </div>
                    {isSelected && (
                      <span className="rounded-full bg-primary-ink px-2.5 py-0.5 text-[10px] font-medium text-paper">
                        Di Peta
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 space-y-1 text-[13px] text-deep-gray">
                    <p className="flex items-start gap-2">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-mid-gray"
                        aria-hidden="true"
                      />
                      <span>{branch.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock
                        className="h-4 w-4 shrink-0 text-mid-gray"
                        aria-hidden="true"
                      />
                      <span>{branch.hours}</span>
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href={buildWhatsAppUrl({
                        branchId: branch.id,
                        intent: "booking",
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-primary-ink px-4 py-1.5 text-[12px] font-medium text-paper hover:opacity-90"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Booking Cek Mata WA
                    </a>
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex min-h-[36px] items-center gap-1 text-[12px] font-medium text-link-blue hover:underline"
                    >
                      Google Maps
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <footer className="border-t border-hairline bg-paper py-8 text-[12px] text-mid-gray">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-6 sm:flex-row sm:px-10">
          <span>© 2026 Rann Optik. All rights reserved.</span>
          <span className="font-semibold tracking-[0.06em] text-primary-ink uppercase">
            COPYRIGHT BY RANNN
          </span>
        </div>
      </footer>
    </div>
  );
}
