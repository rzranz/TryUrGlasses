"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";
import { FRAMES, type EyewearFrame } from "@/data/frames";
import SiteHeader from "@/components/layout/SiteHeader";
import FrameCard from "@/components/catalog/FrameCard";
import VirtualTryOnModal from "@/components/try-on/VirtualTryOnModal";

function KatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const category = searchParams.get("category") ?? "";
  const shape = searchParams.get("shape") ?? "";
  const material = searchParams.get("material") ?? "";
  const size = searchParams.get("size") ?? "";
  const face = searchParams.get("face") ?? "";
  const tier = searchParams.get("tier") ?? "";

  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">(
    "default"
  );
  const [tryOnFrame, setTryOnFrame] = useState<EyewearFrame | null>(null);

  const filtered = useMemo(() => {
    const list = FRAMES.filter((f) => {
      if (category && f.category !== category) return false;
      if (shape && f.shape !== shape) return false;
      if (material && !f.material.toLowerCase().includes(material.toLowerCase()))
        return false;
      if (size && f.fitLabel.toLowerCase() !== size.toLowerCase()) return false;
      if (
        face &&
        !f.faceShapes.some((fs) => fs.toLowerCase() === face.toLowerCase())
      )
        return false;
      if (tier && f.packageTier !== tier) return false;
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [category, shape, material, size, face, tier, sortBy]);

  const activeFilters: { key: string; label: string }[] = [
    category && {
      key: "category",
      label: category === "sunglasses" ? "Sunglasses" : "Eyeglasses",
    },
    shape && { key: "shape", label: `Bentuk: ${shape}` },
    material && { key: "material", label: `Material: ${material}` },
    size && { key: "size", label: `Ukuran: ${size}` },
    face && { key: "face", label: `Wajah: ${face}` },
    tier && { key: "tier", label: `Paket: ${tier}` },
  ].filter(Boolean) as { key: string; label: string }[];

  const removeFilter = (key: string) => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete(key);
    const qs = next.toString();
    router.push(qs ? `/katalog?${qs}` : "/katalog");
  };

  const setFilter = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!val) next.delete(key);
    else next.set(key, val);
    const qs = next.toString();
    router.push(qs ? `/katalog?${qs}` : "/katalog");
  };

  const pageTitle =
    category === "sunglasses"
      ? "Sunglasses Collection"
      : shape
      ? `${shape.toUpperCase()} FRAMES`
      : material
      ? `${material.toUpperCase()} COLLECTION`
      : size
      ? `FRAME UKURAN ${size.toUpperCase()}`
      : face
      ? `REKOMENDASI WAJAH ${face.toUpperCase()}`
      : "Semua Koleksi Frame";

  return (
    <div className="min-h-screen bg-paper text-primary-ink">
      <SiteHeader onOpenTryOn={(f) => setTryOnFrame(f ?? FRAMES[0])} />

      <main className="mx-auto max-w-[1440px] px-5 py-12 sm:px-10">
        {/* Heading & Sort Row */}
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-mid-gray uppercase">
              JH Optik Catalog • {filtered.length} Model
            </p>
            <h1 className="font-apple-display mt-1 text-[28px] font-bold tracking-[0.02em] text-primary-ink uppercase sm:text-[36px]">
              {pageTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "default", label: "Terlaris" },
                { id: "price-asc", label: "Harga Terendah" },
                { id: "price-desc", label: "Harga Tertinggi" },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id)}
                className={`min-h-[36px] rounded-[6px] border px-4 py-1.5 text-[12px] font-medium transition-colors ${
                  sortBy === s.id
                    ? "border-primary-ink bg-primary-ink text-paper"
                    : "border-hairline bg-paper text-primary-ink hover:border-primary-ink"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Filter Bar */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-semibold tracking-[0.06em] text-mid-gray uppercase">
            Filter Cepat:
          </span>
          {["round", "square", "cat-eye", "aviator", "oval", "geometric"].map(
            (sh) => (
              <button
                key={sh}
                type="button"
                onClick={() => setFilter("shape", shape === sh ? "" : sh)}
                className={`rounded-full px-3.5 py-1 text-[12px] font-medium capitalize transition-colors ${
                  shape === sh
                    ? "bg-primary-ink text-paper"
                    : "bg-canvas text-deep-gray hover:bg-cool-wash"
                }`}
              >
                {sh}
              </button>
            )
          )}
          <span className="mx-1 text-hairline">|</span>
          {["Ramping", "Medium", "Lebar"].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setFilter("size", size === sz ? "" : sz)}
              className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${
                size === sz
                  ? "bg-primary-ink text-paper"
                  : "bg-canvas text-deep-gray hover:bg-cool-wash"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>

        {/* Active Filter Chips */}
        {activeFilters.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeFilters.map((af) => (
              <button
                key={af.key}
                type="button"
                onClick={() => removeFilter(af.key)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary-ink px-3 py-1 text-[12px] font-medium text-paper"
              >
                <span>{af.label}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
            <Link
              href="/katalog"
              className="text-[12px] font-medium text-link-blue hover:underline"
            >
              Reset semua filter
            </Link>
          </div>
        )}

        {/* Product Grid */}
        {filtered.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((frame) => (
              <FrameCard
                key={frame.id}
                frame={frame}
                onTryOn={(f) => setTryOnFrame(f)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-12 bg-canvas/50 py-16 text-center">
            <p className="text-[16px] font-medium text-primary-ink">
              Tidak ada frame yang cocok dengan kombinasi filter ini.
            </p>
            <Link
              href="/katalog"
              className="mt-4 inline-flex min-h-[42px] items-center rounded-full bg-primary-ink px-6 py-2 text-[13px] font-medium text-paper"
            >
              Lihat Semua Koleksi
            </Link>
          </div>
        )}
      </main>

      <footer className="mt-16 border-t border-hairline bg-paper py-8 text-[12px] text-mid-gray">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-6 sm:flex-row sm:px-10">
          <span>© 2026 JH Optik (JH Moriska). All rights reserved.</span>
          <span className="font-semibold tracking-[0.06em] text-primary-ink uppercase">
            COPYRIGHT BY RANNN
          </span>
        </div>
      </footer>

      {tryOnFrame && (
        <VirtualTryOnModal
          isOpen={Boolean(tryOnFrame)}
          initialFrame={tryOnFrame}
          initialMode="camera"
          onClose={() => setTryOnFrame(null)}
        />
      )}
    </div>
  );
}

export default function KatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper p-10 text-center text-[14px] text-mid-gray">
          Memuat koleksi JH Optik...
        </div>
      }
    >
      <KatalogContent />
    </Suspense>
  );
}
