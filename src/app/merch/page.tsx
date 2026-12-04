"use client";

import React, { useMemo, useState } from "react";
import { MessageCircle } from "lucide-react";
import { BRANCHES, formatIDR } from "@/data/frames";
import SiteHeader from "@/components/layout/SiteHeader";

interface MerchItem {
  id: string;
  name: string;
  category: string;
  price: number;
  accentHex: string;
  description: string;
  isNew?: boolean;
}

const MERCH_ITEMS: MerchItem[] = [
  {
    id: "jh-prism-black",
    name: "Prism Hardcase Matte Black",
    category: "Eyewear Case",
    price: 75000,
    accentHex: "#1c1e22",
    description: "Hardcase lipat magnetik anti-bentur dengan lapisan beludru.",
    isNew: true,
  },
  {
    id: "jh-prism-slate",
    name: "Prism Hardcase Graphite",
    category: "Eyewear Case",
    price: 75000,
    accentHex: "#6f7780",
    description: "Desain segitiga minimalis, muat untuk kacamata optik dan sunglasses.",
  },
  {
    id: "jh-prism-sand",
    name: "Prism Hardcase Champagne",
    category: "Eyewear Case",
    price: 75000,
    accentHex: "#d6c7ad",
    description: "Finishing matte hangat dengan engsel magnet kuat.",
  },
  {
    id: "jh-pouch-navy",
    name: "Puffy Drawstring Pouch Navy",
    category: "Soft Pouch",
    price: 65000,
    accentHex: "#1d3557",
    description: "Pouch empuk tahan gores untuk dibawa di tas harian.",
    isNew: true,
  },
  {
    id: "ro-antifog-spray",
    name: "Rann Lens Cleaner & Anti-Fog 60ml",
    category: "Lens Care",
    price: 45000,
    accentHex: "#3a6ea5",
    description: "Cairan pembersih lensa bebas alkohol, aman untuk coating Blueray & Bluecromic.",
  },
  {
    id: "ro-softlens-kit",
    name: "Softlens Travel Care Kit",
    category: "Softlens Center",
    price: 55000,
    accentHex: "#495867",
    description: "Lengkap dengan casing steril, pinset silikon, dan aplikator softlens.",
    isNew: true,
  },
  {
    id: "ro-egift-250",
    name: "E-Voucher Rann Optik Rp 250.000",
    category: "E-Gift Card",
    price: 250000,
    accentHex: "#1d1d1f",
    description: "Dapat ditukar untuk paket frame + lensa atau softlens di seluruh gerai Rann Optik.",
  },
  {
    id: "ro-egift-500",
    name: "E-Voucher Rann Optik Rp 500.000",
    category: "E-Gift Card",
    price: 500000,
    accentHex: "#0071e3",
    description: "Hadiah praktis tanpa masa berlaku pendek, termasuk cek mata gratis.",
  },
];

export default function MerchPage() {
  const [sortBy, setSortBy] = useState<"bestseller" | "new" | "price-asc">(
    "bestseller"
  );

  const items = useMemo(() => {
    if (sortBy === "new") {
      return [...MERCH_ITEMS].sort(
        (a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew))
      );
    }
    if (sortBy === "price-asc") {
      return [...MERCH_ITEMS].sort((a, b) => a.price - b.price);
    }
    return MERCH_ITEMS;
  }, [sortBy]);

  const waNumber = BRANCHES[0].whatsappNumber;

  return (
    <div className="min-h-screen bg-paper text-primary-ink">
      <SiteHeader />

      <main className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10">
        {/* Centered SATURDAYS Merch Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-apple-display text-[30px] font-bold tracking-[0.04em] text-primary-ink uppercase sm:text-[38px]">
            Merch, Care &amp; E-Gift Card
          </h1>
          <p className="mt-2.5 text-[15px] text-mid-gray">
            Lengkapi perawatan kacamata dan softlens harian Anda dengan case,
            cairan anti-fog, serta e-voucher resmi Rann Optik.
          </p>
        </div>

        {/* Count & Sort Pills */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
          <span className="text-[13px] text-mid-gray">{items.length} Items</span>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "bestseller", label: "Bestsellers" },
                { id: "new", label: "New Arrivals" },
                { id: "price-asc", label: "Price ↑" },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setSortBy(btn.id)}
                className={`min-h-[36px] rounded-[6px] border px-4 py-1.5 text-[12px] font-medium transition-colors ${
                  sortBy === btn.id
                    ? "border-primary-ink bg-primary-ink text-paper"
                    : "border-hairline bg-paper text-primary-ink hover:border-primary-ink"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Column SATURDAYS Merch Grid */}
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <article key={item.id} className="group flex flex-col justify-between">
              <div>
                {/* Clean Architectural Product Tile */}
                <div className="relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden bg-canvas p-8 transition-colors group-hover:bg-cool-wash/70">
                  {item.isNew && (
                    <span className="absolute top-3 left-3 bg-paper px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-primary-ink uppercase">
                      New
                    </span>
                  )}

                  {/* Minimalist 3D-feel Merch Mockup Block */}
                  <div
                    className="flex h-24 w-44 flex-col items-center justify-center rounded-[8px] px-4 text-center text-paper transition-transform duration-300 group-hover:scale-105"
                    style={{ backgroundColor: item.accentHex }}
                  >
                    <span className="font-apple-display text-[11px] font-bold tracking-[0.14em] uppercase opacity-90">
                      RANN OPTIK
                    </span>
                    <span className="mt-1 text-[10px] opacity-75">
                      {item.category}
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 flex items-start justify-between gap-2">
                  <h2 className="text-[14px] font-medium text-primary-ink">
                    {item.name}
                  </h2>
                  <span className="shrink-0 text-[14px] font-medium text-primary-ink">
                    {formatIDR(item.price)}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-relaxed text-mid-gray">
                  {item.description}
                </p>
              </div>

              <a
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                  `Halo Admin Rann Optik, saya ingin memesan ${item.name} (${formatIDR(
                    item.price
                  )}) untuk Pick-Up gerai atau pengiriman kurir.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-hairline px-4 py-1.5 text-[12px] font-medium text-primary-ink transition-colors hover:border-primary-ink hover:bg-primary-ink hover:text-paper"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Pesan via WhatsApp
              </a>
            </article>
          ))}
        </div>
      </main>

      <footer className="mt-16 border-t border-hairline bg-paper py-8 text-[12px] text-mid-gray">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-2 px-6 sm:flex-row sm:px-10">
          <span>© 2026 Rann Optik. All rights reserved.</span>
          <span className="font-semibold tracking-[0.06em] text-primary-ink uppercase">
            COPYRIGHT BY RANNN
          </span>
        </div>
      </footer>
    </div>
  );
}
