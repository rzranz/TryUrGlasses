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
  imageUrl: string;
  description: string;
  isNew?: boolean;
}

const MERCH_ITEMS: MerchItem[] = [
  {
    id: "ro-bundle-complete",
    name: "Rann Optik Complete Care Bundle",
    category: "Bundling",
    price: 249000,
    imageUrl: "/images/merch/merch-collection.jpg",
    description:
      "Paket lengkap Canvas Tote Bag, Prism Hardcase, Soft Pouch, Softlens Kit, dan Lens Care Spray.",
    isNew: true,
  },
  {
    id: "ro-prism-black",
    name: "Prism Hardcase Matte Black",
    category: "Eyewear Case",
    price: 85000,
    imageUrl: "/images/merch/case-black.jpg",
    description:
      "Hardcase lipat magnetik anti-bentur dengan lapisan beludru halus di bagian dalam.",
    isNew: true,
  },
  {
    id: "ro-prism-graphite",
    name: "Prism Hardcase Graphite",
    category: "Eyewear Case",
    price: 85000,
    imageUrl: "/images/merch/case-graphite.jpg",
    description:
      "Desain prisma minimalis bertekstur linen, muat untuk kacamata optik dan sunglasses.",
  },
  {
    id: "ro-prism-champagne",
    name: "Prism Hardcase Champagne",
    category: "Eyewear Case",
    price: 85000,
    imageUrl: "/images/merch/case-champagne.jpg",
    description:
      "Finishing matte hangat dengan engsel magnet kuat untuk perlindungan harian.",
  },
  {
    id: "ro-tote-cream",
    name: "Rann Optik Canvas Tote Cream",
    category: "Tote Bag",
    price: 145000,
    imageUrl: "/images/merch/tote-cream.jpg",
    description:
      "Tote bag kanvas tebal dengan strap jacquard RANN OPTIK, muat laptop 14 inci dan hardcase.",
    isNew: true,
  },
  {
    id: "ro-pouch-navy",
    name: "Puffy Soft Pouch Navy",
    category: "Soft Pouch",
    price: 75000,
    imageUrl: "/images/merch/pouch-navy.jpg",
    description:
      "Pouch empuk model drawstring tahan gores yang ringkas untuk dibawa di tas harian.",
    isNew: true,
  },
  {
    id: "ro-lens-care",
    name: "Rann Lens Care & Softlens Kit",
    category: "Lens Care",
    price: 95000,
    imageUrl: "/images/merch/merch-collection.jpg",
    description:
      "Cairan pembersih lensa anti-fog 60ml bebas alkohol + casing softlens travel steril.",
  },
  {
    id: "ro-egift-500",
    name: "E-Voucher Rann Optik Rp 500.000",
    category: "E-Gift Card",
    price: 500000,
    imageUrl: "/images/merch/case-champagne.jpg",
    description:
      "Dapat ditukar untuk paket frame + lensa atau merch di seluruh gerai Rann Optik.",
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
            Lengkapi perawatan kacamata dan gaya harian Anda dengan Prism
            Hardcase, Canvas Tote, Puffy Soft Pouch, serta e-voucher resmi Rann
            Optik.
          </p>
        </div>

        {/* Count & Sort Pills */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
          <span className="text-[13px] text-mid-gray">
            {items.length} Items
          </span>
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
            <article
              key={item.id}
              className="group flex flex-col justify-between"
            >
              <div>
                {/* Real Studio Merch Photo Tile */}
                <div className="relative aspect-square w-full overflow-hidden bg-canvas">
                  {item.isNew && (
                    <span className="absolute top-3 left-3 z-10 bg-paper px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-primary-ink uppercase">
                      New
                    </span>
                  )}
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    width={600}
                    height={600}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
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
