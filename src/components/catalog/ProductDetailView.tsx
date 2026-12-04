"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Camera,
  MessageCircle,
  ChevronDown,
  ChevronLeft,
  Package,
  Check,
} from "lucide-react";
import {
  BRANCHES,
  FRAMES,
  LENS_OPTIONS,
  buildWhatsAppUrl,
  formatIDR,
  type EyewearFrame,
  type LensTypeId,
} from "@/data/frames";
import RealPhoto3DShowcase from "@/components/viewer/RealPhoto3DShowcase";
import VirtualTryOnModal from "@/components/try-on/VirtualTryOnModal";
import CheckoutModal, {
  type CheckoutOrder,
} from "@/components/checkout/CheckoutModal";

interface ProductDetailViewProps {
  frame: EyewearFrame;
}

export default function ProductDetailView({ frame }: ProductDetailViewProps) {
  const [variantIdx, setVariantIdx] = useState(0);
  const [lensType, setLensType] = useState<LensTypeId>(
    frame.isSunglasses ? "standar" : "bluecromic"
  );
  const [mediaTab, setMediaTab] = useState<"photo" | "3d">("photo");
  const [branchId, setBranchId] = useState<"mim" | "jatos">("mim");

  // Accordion states (SATURDAYS PDP style)
  const [openMaterial, setOpenMaterial] = useState(true);
  const [openLenses, setOpenLenses] = useState(false);
  const [openIncluded, setOpenIncluded] = useState(false);

  // On-demand modals (only mounted when user clicks Try-On or Checkout)
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [latestOrder, setLatestOrder] = useState<CheckoutOrder | null>(null);

  const activeVariant = frame.variants[variantIdx] ?? frame.variants[0];
  const activeLens =
    LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];
  const totalPrice = frame.price + activeLens.extraPrice;

  const relatedFrames = FRAMES.filter((f) => f.id !== frame.id).slice(0, 4);

  return (
    <div className="min-h-screen bg-paper text-primary-ink">
      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-paper">
        <div className="mx-auto flex h-[64px] max-w-[1280px] items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo-jh-optik.png"
              alt="Logo JH Optik"
              width={34}
              height={34}
              className="h-8 w-8 object-contain"
            />
            <span className="font-apple-display text-[16px] font-bold tracking-[0.04em] text-primary-ink uppercase">
              JH OPTIK
            </span>
          </Link>

          <nav
            aria-label="Navigasi produk"
            className="hidden items-center gap-7 md:flex"
          >
            <Link
              href="/#eyeglasses"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Eyeglasses
            </Link>
            <Link
              href="/#sunglasses"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Sunglasses
            </Link>
            <Link
              href="/#panduan-lensa"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Panduan Lensa
            </Link>
            <Link
              href="/#cabang"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Gerai
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {latestOrder && (
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-hairline bg-paper px-3.5 py-1.5 text-[12px] font-medium text-primary-ink hover:border-primary-ink"
              >
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{latestOrder.pickupCode ?? latestOrder.trackingCode}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setTryOnOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-primary-ink px-4 py-1.5 text-[12px] font-medium text-paper hover:opacity-90"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try-On AR</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8 sm:py-12">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-[13px] text-mid-gray">
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-primary-ink"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Koleksi
          </Link>
          <span>/</span>
          <span className="text-primary-ink">{frame.name}</span>
        </div>

        {/* 2-Column SATURDAYS-Style Product Hero */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* LEFT: Gallery + Face Fit + Material Accordion */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="inline-flex rounded-full bg-canvas p-1">
                <button
                  type="button"
                  onClick={() => setMediaTab("photo")}
                  className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
                    mediaTab === "photo"
                      ? "bg-primary-ink text-paper"
                      : "text-mid-gray hover:text-primary-ink"
                  }`}
                >
                  Foto Studio
                </button>
                <button
                  type="button"
                  onClick={() => setMediaTab("3d")}
                  className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
                    mediaTab === "3d"
                      ? "bg-primary-ink text-paper"
                      : "text-mid-gray hover:text-primary-ink"
                  }`}
                >
                  Showcase 3D Interaktif
                </button>
              </div>
              <span className="text-[12px] text-mid-gray">
                {frame.sku} • {frame.dimensions.weightGrams} gram
              </span>
            </div>

            {mediaTab === "photo" ? (
              <div className="flex aspect-[4/3] w-full items-center justify-center rounded-[16px] border border-hairline/70 bg-paper p-8 sm:p-14">
                <img
                  src={frame.imageUrl}
                  alt={`Foto studio ${frame.name}`}
                  width={680}
                  height={460}
                  fetchPriority="high"
                  className="max-h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="rounded-[16px] border border-hairline/70 bg-paper">
                <RealPhoto3DShowcase
                  frame={frame}
                  variant={activeVariant}
                  lensType={lensType}
                  heightClass="aspect-[4/3] w-full"
                />
              </div>
            )}

            {/* Below-gallery Face Shape & Material Accordion (SATURDAYS PDP layout) */}
            <div className="mt-8 border-t border-hairline pt-6">
              <p className="text-[14px] font-medium text-primary-ink">
                Direkomendasikan untuk bentuk wajah:{" "}
                <span className="font-normal text-deep-gray">
                  {frame.faceShapes.join(", ")}
                </span>
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-mid-gray">
                {frame.description}
              </p>

              <div className="mt-6 border-y border-hairline">
                <button
                  type="button"
                  onClick={() => setOpenMaterial((v) => !v)}
                  aria-expanded={openMaterial}
                  className="flex w-full items-center justify-between py-4 text-left"
                >
                  <span className="text-[13px] font-semibold tracking-[0.06em] text-primary-ink uppercase">
                    Material &amp; Dimensi Fisik
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-primary-ink transition-transform ${
                      openMaterial ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {openMaterial && (
                  <div className="pb-5 text-[14px] text-deep-gray">
                    <p>{frame.material}</p>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-[10px] bg-canvas p-3">
                        <span className="block text-[11px] text-mid-gray">
                          Lebar Total
                        </span>
                        <span className="font-semibold text-primary-ink">
                          {frame.totalWidthMm} mm
                        </span>
                      </div>
                      <div className="rounded-[10px] bg-canvas p-3">
                        <span className="block text-[11px] text-mid-gray">
                          Lebar Lensa
                        </span>
                        <span className="font-semibold text-primary-ink">
                          {frame.dimensions.lensWidth} mm
                        </span>
                      </div>
                      <div className="rounded-[10px] bg-canvas p-3">
                        <span className="block text-[11px] text-mid-gray">
                          Nose Bridge
                        </span>
                        <span className="font-semibold text-primary-ink">
                          {frame.dimensions.bridge} mm
                        </span>
                      </div>
                      <div className="rounded-[10px] bg-canvas p-3">
                        <span className="block text-[11px] text-mid-gray">
                          Gagang
                        </span>
                        <span className="font-semibold text-primary-ink">
                          {frame.dimensions.temple} mm
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Sticky Purchase & Try-On Column (SATURDAYS PDP layout) */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[88px]">
              <h1 className="font-apple-display text-[32px] font-bold tracking-[-0.02em] text-primary-ink uppercase sm:text-[38px]">
                {frame.name}
              </h1>

              {/* Color Swatches */}
              <div className="mt-4">
                <p className="text-[12px] font-semibold tracking-[0.05em] text-primary-ink uppercase">
                  Colors:{" "}
                  <span className="font-normal text-mid-gray normal-case">
                    {activeVariant.name}
                  </span>
                </p>
                <div className="mt-2.5 flex items-center gap-2.5">
                  {frame.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      title={v.name}
                      aria-label={`Pilih warna ${v.name}`}
                      className={`h-7 w-7 rounded-full border transition-all ${
                        idx === variantIdx
                          ? "ring-2 ring-primary-ink ring-offset-2 ring-offset-paper"
                          : "border-hairline hover:scale-105"
                      }`}
                      style={{ backgroundColor: v.frameHex }}
                    />
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="mt-6">
                <p className="font-apple-display text-[26px] font-semibold text-primary-ink">
                  {formatIDR(totalPrice)}
                </p>
                <p className="mt-0.5 text-[13px] text-mid-gray">
                  {frame.isSunglasses
                    ? "Sudah termasuk lensa Polarized UV400"
                    : `Sudah termasuk paket ${activeLens.name}`}
                </p>
              </div>

              {/* Fixed Physical Size Info */}
              <div className="mt-5 rounded-[12px] bg-canvas p-4 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-primary-ink uppercase">
                    Size: {frame.fitLabel} ({frame.totalWidthMm} mm)
                  </span>
                  <span className="text-mid-gray">
                    {frame.dimensions.lensWidth}-{frame.dimensions.bridge}-
                    {frame.dimensions.temple}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-mid-gray">
                  Ukuran fisik tetap dan terkalibrasi otomatis pada Virtual
                  Try-On.
                </p>
              </div>

              {/* Lens Selector */}
              {!frame.isSunglasses && (
                <div className="mt-5">
                  <span className="mb-2 block text-[12px] font-semibold tracking-[0.05em] text-primary-ink uppercase">
                    Pilih Paket Lensa
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {LENS_OPTIONS.slice(0, 4).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLensType(opt.id)}
                        className={`flex flex-col items-start rounded-[12px] border px-3.5 py-2.5 text-left text-[13px] transition-colors ${
                          opt.id === lensType
                            ? "border-primary-ink bg-canvas"
                            : "border-hairline bg-paper hover:border-primary-ink"
                        }`}
                      >
                        <span className="font-medium text-primary-ink">
                          {opt.shortName}
                        </span>
                        <span className="text-[11px] text-mid-gray">
                          {opt.extraPrice === 0
                            ? "Termasuk paket"
                            : `+${formatIDR(opt.extraPrice)}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Primary CTAs */}
              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-primary-ink px-6 py-3 text-[14px] font-medium text-paper transition-opacity hover:opacity-90"
                >
                  Pesan Sekarang (Pick-Up Gerai / Kurir)
                </button>

                <button
                  type="button"
                  onClick={() => setTryOnOpen(true)}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-primary-ink bg-paper px-6 py-3 text-[14px] font-medium text-primary-ink hover:bg-canvas"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  Coba Virtual Try-On di Wajah
                </button>

                <div className="pt-1">
                  <div className="mb-2 flex items-center justify-between text-[12px] text-mid-gray">
                    <span>Cabang WhatsApp:</span>
                    <div className="flex gap-1.5">
                      {BRANCHES.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setBranchId(b.id)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            branchId === b.id
                              ? "bg-primary-ink text-paper"
                              : "bg-canvas text-deep-gray"
                          }`}
                        >
                          {b.shortName}
                        </button>
                      ))}
                    </div>
                  </div>
                  <a
                    href={buildWhatsAppUrl({
                      branchId,
                      frameName: frame.name,
                      sku: frame.sku,
                      variantName: activeVariant.name,
                      lensName: activeLens.name,
                      intent: "stock",
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-hairline bg-paper px-6 py-2.5 text-[13px] font-medium text-primary-ink hover:border-primary-ink"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Chat Optisien via WhatsApp
                  </a>
                </div>
              </div>

              {/* Accordions: Lenses & What's Included */}
              <div className="mt-7 divide-y divide-hairline border-y border-hairline">
                <div>
                  <button
                    type="button"
                    onClick={() => setOpenLenses((v) => !v)}
                    aria-expanded={openLenses}
                    className="flex w-full items-center justify-between py-4 text-left"
                  >
                    <span className="text-[13px] font-semibold tracking-[0.06em] text-primary-ink uppercase">
                      Lenses
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-primary-ink transition-transform ${
                        openLenses ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {openLenses && (
                    <p className="pb-4 text-[13px] leading-relaxed text-mid-gray">
                      Tersedia lensa Single Vision (Standar, Blueray,
                      Photochromic, Bluecromic) hingga Progressive untuk ukuran
                      minus (Sph 0.00 s/d -6.00) dan silinder (Cyl s/d -2.00).
                    </p>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setOpenIncluded((v) => !v)}
                    aria-expanded={openIncluded}
                    className="flex w-full items-center justify-between py-4 text-left"
                  >
                    <span className="text-[13px] font-semibold tracking-[0.06em] text-primary-ink uppercase">
                      What&apos;s Included
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-primary-ink transition-transform ${
                        openIncluded ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {openIncluded && (
                    <ul className="space-y-1.5 pb-4 text-[13px] text-mid-gray">
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-primary-ink" />
                        Hardcase resmi JH Optik &amp; kain lap microfiber
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-primary-ink" />
                        Pemeriksaan mata komputerisasi gratis di MIM / JATOS
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-primary-ink" />
                        Garansi penyetelan frame &amp; cuci ultrasonic seumur
                        hidup
                      </li>
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* YOU MIGHT LIKE (Direct Link to other /produk/[id] pages) */}
        <section className="mt-20 border-t border-hairline pt-14">
          <h2 className="font-apple-display text-[20px] font-bold tracking-[0.04em] text-primary-ink uppercase">
            You Might Like
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedFrames.map((item) => (
              <Link
                key={item.id}
                href={`/produk/${item.id}`}
                className="group block"
              >
                <div className="flex aspect-[4/3] items-center justify-center rounded-[10px] border border-hairline/70 bg-paper p-5 transition-colors group-hover:border-primary-ink">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    width={360}
                    height={240}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="font-apple-display text-[15px] font-semibold text-primary-ink group-hover:underline">
                    {item.name}
                  </span>
                  <span className="text-[13px] text-deep-gray">
                    {formatIDR(item.price)}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-mid-gray">
                  {item.totalWidthMm} mm • {item.fitLabel}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Still Undecided? Store Fitting Callout (SATURDAYS PDP Bottom Banner) */}
        <section className="mt-20 grid grid-cols-1 items-center gap-8 rounded-[16px] bg-canvas p-6 sm:p-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <img
              src="/images/boutique-editorial.jpg"
              alt="Gerai JH Optik"
              width={720}
              height={480}
              className="aspect-[16/10] w-full rounded-[12px] object-cover"
            />
          </div>
          <div className="md:col-span-6">
            <h2 className="font-apple-display text-[26px] font-semibold text-primary-ink sm:text-[32px]">
              Masih ragu memilih ukuran?
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-mid-gray">
              Coba langsung lewat Virtual Try-On atau buat kode Pick-Up untuk
              fitting fisik dan cek mata gratis di gerai MIM Bandung atau JATOS.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="min-h-[44px] rounded-full bg-primary-ink px-6 py-2.5 text-[14px] font-medium text-paper hover:opacity-90"
              >
                Buat Kode Pick-Up Gerai
              </button>
              <Link
                href="/#cabang"
                className="inline-flex min-h-[44px] items-center rounded-full border border-primary-ink bg-paper px-6 py-2.5 text-[14px] font-medium text-primary-ink hover:bg-cool-wash"
              >
                Lihat Lokasi Gerai
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-hairline bg-paper py-8 text-[12px] text-mid-gray">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-5 sm:flex-row sm:px-8">
          <span>Copyright © 2026 JH Optik (JH Moriska).</span>
          <span className="font-medium text-primary-ink">
            COPYRIGHT BY RANNN
          </span>
        </div>
      </footer>

      {/* On-demand Modals (never mounted until clicked) */}
      {tryOnOpen && (
        <VirtualTryOnModal
          isOpen={tryOnOpen}
          initialFrame={frame}
          initialMode="camera"
          onCheckout={(_, vIdx, lType) => {
            setVariantIdx(vIdx);
            setLensType(lType);
            setCheckoutOpen(true);
          }}
          onClose={() => setTryOnOpen(false)}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          isOpen={checkoutOpen}
          frame={latestOrder && !frame ? null : frame}
          variant={activeVariant}
          lensType={lensType}
          existingOrder={latestOrder}
          onOrderCreated={(order) => setLatestOrder(order)}
          onOrderUpdated={(order) => setLatestOrder(order)}
          onClose={() => setCheckoutOpen(false)}
        />
      )}
    </div>
  );
}
