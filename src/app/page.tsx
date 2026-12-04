"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Menu,
  X,
  Camera,
  MapPin,
  Clock,
  MessageCircle,
  Package,
  Store,
  Truck,
} from "lucide-react";
import {
  BRANCHES,
  FRAMES,
  buildWhatsAppUrl,
  formatIDR,
  type EyewearFrame,
  type FaceShape,
  type FrameVariant,
  type LensTypeId,
  type PackageTier,
} from "@/data/frames";
import FrameCard from "@/components/catalog/FrameCard";
import LensSimulator from "@/components/catalog/LensSimulator";
import VirtualTryOnModal from "@/components/try-on/VirtualTryOnModal";
import CheckoutModal, {
  type CheckoutOrder,
} from "@/components/checkout/CheckoutModal";

const FACE_SHAPES: ("all" | FaceShape)[] = [
  "all",
  "Bulat",
  "Oval",
  "Kotak",
  "Diamond",
];

const PACKAGE_TIERS: { id: "all" | PackageTier; label: string }[] = [
  { id: "all", label: "Semua Paket" },
  { id: "pelajar", label: "Paket Pelajar" },
  { id: "daily", label: "Daily Work" },
  { id: "executive", label: "Executive" },
];

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Catalog Filters
  const [activeFaceShape, setActiveFaceShape] = useState<"all" | FaceShape>(
    "all"
  );
  const [activeTier, setActiveTier] = useState<"all" | PackageTier>("all");

  // On-demand Modals (only mounted when active)
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const [tryOnFrame, setTryOnFrame] = useState<EyewearFrame>(FRAMES[0]);
  const [tryOnMode, setTryOnMode] = useState<"camera" | "3d">("camera");

  // Checkout & Live Order Tracking State
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutFrame, setCheckoutFrame] = useState<EyewearFrame | null>(null);
  const [checkoutVariant, setCheckoutVariant] = useState<FrameVariant | null>(
    null
  );
  const [checkoutLens, setCheckoutLens] = useState<LensTypeId>("bluecromic");
  const [latestOrder, setLatestOrder] = useState<CheckoutOrder | null>(null);

  const eyeglassesList = useMemo(() => {
    return FRAMES.filter((frame) => {
      if (frame.category !== "eyeglasses") return false;
      if (
        activeFaceShape !== "all" &&
        !frame.faceShapes.includes(activeFaceShape)
      ) {
        return false;
      }
      if (activeTier !== "all" && frame.packageTier !== activeTier) {
        return false;
      }
      return true;
    });
  }, [activeFaceShape, activeTier]);

  const sunglassesList = useMemo(
    () => FRAMES.filter((frame) => frame.category === "sunglasses"),
    []
  );

  const handleOpenTryOn = (
    frame: EyewearFrame,
    mode: "camera" | "3d" = "camera"
  ) => {
    setTryOnFrame(frame);
    setTryOnMode(mode);
    setTryOnOpen(true);
  };

  const handleOpenCheckout = (
    frame: EyewearFrame,
    variantIdx = 0,
    lens: LensTypeId = "bluecromic"
  ) => {
    setCheckoutFrame(frame);
    setCheckoutVariant(frame.variants[variantIdx] ?? frame.variants[0]);
    setCheckoutLens(lens);
    setCheckoutOpen(true);
  };

  const handleOpenOrderTracker = () => {
    if (!latestOrder) {
      handleOpenCheckout(FRAMES[0], 0, "bluecromic");
      return;
    }
    setCheckoutFrame(null);
    setCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen bg-paper text-primary-ink">
      {/* Top Utility Bar */}
      <div className="bg-primary-ink px-4 py-2 text-center text-[12px] text-paper">
        <span>
          Gratis cek mata komputerisasi di MIM Bandung &amp; JATOS. Bisa Pick-Up
          Gerai atau Kirim Kurir.
        </span>
      </div>

      {/* Modern SATURDAYS-Style Minimal Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-paper">
        <div className="mx-auto flex h-[64px] max-w-[1280px] items-center justify-between px-4 sm:px-8">
          <a href="#" className="flex items-center gap-2.5">
            <img
              src="/logo-jh-optik.png"
              alt="Logo JH Optik"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
            <div className="leading-tight">
              <span className="font-apple-display block text-[16px] font-bold tracking-[0.04em] text-primary-ink uppercase">
                JH OPTIK
              </span>
              <span className="hidden text-[10px] tracking-[0.04em] text-mid-gray uppercase sm:block">
                Kacamata &amp; Softlens Center
              </span>
            </div>
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 lg:flex"
          >
            <a
              href="#eyeglasses"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Eyeglasses
            </a>
            <a
              href="#sunglasses"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Sunglasses
            </a>
            <a
              href="#layanan-checkout"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Pick-Up &amp; Kurir
            </a>
            <a
              href="#panduan-lensa"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Panduan Lensa
            </a>
            <a
              href="#cabang"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Gerai
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenOrderTracker}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-hairline bg-paper px-3.5 py-1.5 text-[12px] font-medium text-primary-ink hover:border-primary-ink"
            >
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {latestOrder
                  ? latestOrder.pickupCode ?? latestOrder.trackingCode
                  : "Lacak / Pick-Up"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-primary-ink px-4 py-1.5 text-[12px] font-medium text-paper hover:opacity-90"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try-On AR</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-primary-ink hover:bg-canvas lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <nav
            aria-label="Navigasi mobile"
            className="border-t border-hairline bg-paper px-5 py-5 lg:hidden"
          >
            <div className="flex flex-col gap-3">
              <a
                href="#eyeglasses"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[15px] font-medium text-primary-ink"
              >
                Eyeglasses
              </a>
              <a
                href="#sunglasses"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[15px] font-medium text-primary-ink"
              >
                Sunglasses
              </a>
              <a
                href="#layanan-checkout"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[15px] font-medium text-primary-ink"
              >
                Pick-Up Gerai &amp; Kurir
              </a>
              <a
                href="#panduan-lensa"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[15px] font-medium text-primary-ink"
              >
                Panduan Lensa
              </a>
              <a
                href="#cabang"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[15px] font-medium text-primary-ink"
              >
                Gerai MIM &amp; JATOS
              </a>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* 1. FULL-BLEED SATURDAYS-STYLE EDITORIAL HERO */}
        <section className="relative overflow-hidden bg-canvas">
          <div className="relative mx-auto max-w-[1440px]">
            <div className="relative min-h-[500px] w-full sm:min-h-[580px] lg:min-h-[640px]">
              <img
                src="/images/hero-editorial.jpg"
                alt="Koleksi kacamata JH Optik dalam pemotretan studio natural"
                width={1600}
                height={900}
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover object-[72%_center] sm:object-right"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-paper/95 via-paper/78 to-transparent sm:via-paper/60 lg:w-[64%]"
              />

              <div className="relative z-10 mx-auto flex min-h-[500px] max-w-[1280px] items-center px-5 py-14 sm:min-h-[580px] sm:px-8 lg:min-h-[640px]">
                <div className="max-w-xl">
                  <p className="text-[12px] font-semibold tracking-[0.08em] text-deep-gray uppercase">
                    Optical Collections • JH Optik
                  </p>
                  <h1 className="font-apple-display mt-3 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-primary-ink sm:text-[52px] lg:text-[62px]">
                    Kacamata presisi untuk setiap bentuk wajah.
                  </h1>
                  <p className="mt-4 max-w-md text-[16px] leading-[1.55] text-deep-gray sm:text-[17px]">
                    Frame Asian Fit dengan harga paket jujur mulai{" "}
                    {formatIDR(295000)} termasuk lensa anti-refleksi. Coba
                    langsung lewat Virtual Try-On atau ambil di gerai.
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary-ink px-7 py-3 text-[14px] font-medium text-paper transition-opacity hover:opacity-90"
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      Coba Virtual Try-On
                    </button>
                    <a
                      href="#eyeglasses"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-primary-ink bg-paper/85 px-7 py-3 text-[14px] font-medium text-primary-ink hover:bg-paper"
                    >
                      Explore Top Picks
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. RUNNING TEXT MARQUEE BELOW HERO (COPYRIGHT BY RANNN) */}
        <div
          className="w-full overflow-hidden border-y border-hairline bg-paper py-3"
          aria-label="Informasi Hak Cipta Prototype"
        >
          <div className="animate-marquee flex items-center whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center">
                {[
                  "COPYRIGHT BY RANNN",
                  "JH OPTIK (JH MORISKA) KACAMATA DAN SOFTLENS CENTER",
                  "COPYRIGHT BY RANNN",
                  "PICK-UP GERAI MIM & JATOS • PENGIRIMAN KURIR LIVE TRACKING",
                  "COPYRIGHT BY RANNN",
                  "VIRTUAL TRY-ON FOTO ASLI KALIBRASI MILIMETER",
                ].map((text, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="mx-7 flex items-center gap-7 text-[12px] font-medium tracking-[0.06em] text-deep-gray"
                  >
                    <span
                      className={
                        text === "COPYRIGHT BY RANNN"
                          ? "rounded-[4px] bg-primary-ink px-2.5 py-0.5 text-[11px] font-semibold text-paper"
                          : ""
                      }
                    >
                      {text}
                    </span>
                    <span aria-hidden="true" className="text-hairline">
                      /
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 3. EXPLORE TOP PICKS: EYEGLASSES & SUNGLASSES (SATURDAYS LAYOUT) */}
        <section id="eyeglasses" className="bg-paper py-16 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-5 border-b border-hairline pb-6 lg:flex-row lg:items-end">
              <div>
                <p className="text-[12px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                  Explore Top Picks
                </p>
                <h2 className="font-apple-display mt-1 text-[28px] font-semibold tracking-[-0.02em] text-primary-ink sm:text-[36px]">
                  Eyeglasses
                </h2>
              </div>

              <div className="flex flex-col gap-2.5 sm:items-end">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[12px] text-mid-gray">Wajah:</span>
                  {FACE_SHAPES.map((fs) => (
                    <button
                      key={fs}
                      type="button"
                      onClick={() => setActiveFaceShape(fs)}
                      className={`min-h-[34px] rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${
                        activeFaceShape === fs
                          ? "bg-primary-ink text-paper"
                          : "bg-canvas text-deep-gray hover:bg-cool-wash"
                      }`}
                    >
                      {fs === "all" ? "Semua" : fs}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[12px] text-mid-gray">Paket:</span>
                  {PACKAGE_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setActiveTier(tier.id)}
                      className={`min-h-[34px] rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${
                        activeTier === tier.id
                          ? "bg-primary-ink text-paper"
                          : "bg-canvas text-deep-gray hover:bg-cool-wash"
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {eyeglassesList.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {eyeglassesList.map((frame) => (
                  <FrameCard
                    key={frame.id}
                    frame={frame}
                    onTryOn={handleOpenTryOn}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-[14px] bg-canvas p-10 text-center">
                <p className="text-[16px] font-semibold text-primary-ink">
                  Tidak ada frame yang cocok dengan filter ini
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFaceShape("all");
                    setActiveTier("all");
                  }}
                  className="mt-4 min-h-[42px] rounded-full bg-primary-ink px-6 py-2 text-[13px] font-medium text-paper"
                >
                  Reset Filter
                </button>
              </div>
            )}

            {/* SUNGLASSES SHELF (Matching SATURDAYS Top Picks Row 2) */}
            <div id="sunglasses" className="mt-16 border-t border-hairline pt-12">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[12px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                    UV400 Polarized Collection
                  </p>
                  <h2 className="font-apple-display mt-1 text-[28px] font-semibold tracking-[-0.02em] text-primary-ink sm:text-[34px]">
                    Sunglasses
                  </h2>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {sunglassesList.map((sun) => (
                  <div
                    key={sun.id}
                    className="grid grid-cols-1 items-center gap-6 rounded-[16px] border border-hairline bg-paper p-6 sm:p-8 md:grid-cols-12 lg:col-span-12"
                  >
                    <div className="md:col-span-6">
                      <Link
                        href={`/produk/${sun.id}`}
                        className="block transition-transform duration-300 hover:scale-[1.02]"
                      >
                        <img
                          src={sun.imageUrl}
                          alt={sun.name}
                          width={560}
                          height={320}
                          className="mx-auto max-h-[220px] w-full object-contain"
                        />
                      </Link>
                    </div>
                    <div className="md:col-span-6">
                      <span className="text-[12px] font-medium text-mid-gray uppercase">
                        {sun.sku} • {sun.totalWidthMm} mm ({sun.fitLabel})
                      </span>
                      <Link href={`/produk/${sun.id}`} className="block">
                        <h3 className="font-apple-display mt-1 text-[28px] font-semibold text-primary-ink hover:underline">
                          {sun.name}
                        </h3>
                      </Link>
                      <p className="mt-2 text-[15px] leading-relaxed text-mid-gray">
                        {sun.description}
                      </p>
                      <p className="mt-4 text-[18px] font-semibold text-primary-ink">
                        {formatIDR(sun.price)}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleOpenTryOn(sun, "camera")}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary-ink px-6 py-2.5 text-[14px] font-medium text-paper hover:opacity-90"
                        >
                          <Camera className="h-4 w-4" aria-hidden="true" />
                          Coba Virtual Sunglasses
                        </button>
                        <Link
                          href={`/produk/${sun.id}`}
                          className="inline-flex min-h-[44px] items-center rounded-full border border-primary-ink bg-paper px-6 py-2.5 text-[14px] font-medium text-primary-ink hover:bg-canvas"
                        >
                          Lihat Detail &amp; Pesan
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. SATURDAYS-STYLE 2-COLUMN SERVICE SHOWCASE (PICK-UP CODE & COURIER TRACKING) */}
        <section id="layanan-checkout" className="bg-canvas py-16 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-[16px] bg-primary-ink p-8 text-paper sm:p-10">
                <div>
                  <Store className="h-6 w-6 text-paper" aria-hidden="true" />
                  <p className="mt-5 text-[12px] font-semibold tracking-[0.08em] text-cool-wash/80 uppercase">
                    Pick Up di Gerai MIM &amp; JATOS
                  </p>
                  <h2 className="font-apple-display mt-2 text-[28px] font-semibold leading-tight sm:text-[34px]">
                    Pesan online, ambil langsung dengan kode antrian.
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-cool-wash/85">
                    Pilih frame favorit Anda, sistem otomatis membuatkan kode
                    pengambilan unik (seperti{" "}
                    <strong className="text-paper">KR-Grey-001</strong>) agar
                    Anda bisa langsung fitting dan cek mata gratis di gerai
                    tanpa menunggu lama.
                  </p>
                </div>
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout(FRAMES[0], 1, "bluecromic")}
                    className="min-h-[44px] rounded-full bg-paper px-6 py-2.5 text-[14px] font-medium text-primary-ink hover:bg-cool-wash"
                  >
                    Coba Simulasi Pick-Up Gerai
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-[16px] border border-hairline bg-paper p-8 text-primary-ink sm:p-10">
                <div>
                  <Truck className="h-6 w-6 text-primary-ink" aria-hidden="true" />
                  <p className="mt-5 text-[12px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                    Pengiriman Kurir Live Tracking
                  </p>
                  <h2 className="font-apple-display mt-2 text-[28px] font-semibold leading-tight sm:text-[34px]">
                    Pantau lokasi kurir dan status kirim real-time.
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-mid-gray">
                    Tersedia pilihan JH Express Same-Day untuk area Bandung dan
                    Jatinangor, GoSend Instant, maupun JNE Regular. Cek progres
                    pemasangan lensa hingga paket tiba di tangan Anda.
                  </p>
                </div>
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={handleOpenOrderTracker}
                    className="min-h-[44px] rounded-full bg-primary-ink px-6 py-2.5 text-[14px] font-medium text-paper hover:opacity-90"
                  >
                    {latestOrder
                      ? "Lihat Status Pesanan Anda"
                      : "Coba Simulasi Kirim Kurir"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. EDITORIAL BRAND STORY (BOUTIQUE PHOTO + OFFICIAL JH OPTIK LOGO) */}
        <section id="tentang-jh" className="bg-paper py-20 sm:py-24">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[16px] bg-canvas">
                  <img
                    src="/images/boutique-editorial.jpg"
                    alt="Interior gerai optik modern JH Optik dengan pencahayaan natural"
                    width={960}
                    height={720}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo-jh-optik.png"
                    alt="Logo resmi JH Moriska JH Optik"
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-[8px] border border-hairline bg-paper p-1 object-contain"
                  />
                  <div>
                    <p className="text-[13px] font-semibold text-primary-ink">
                      JH Moriska: JH Optik
                    </p>
                    <p className="text-[12px] text-mid-gray">
                      Kacamata dan Softlens Center
                    </p>
                  </div>
                </div>

                <h2 className="font-apple-display mt-6 text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-primary-ink sm:text-[38px]">
                  Details matter: optometri akurat dengan harga jujur sejak awal.
                </h2>

                <p className="mt-4 text-[16px] leading-[1.6] text-deep-gray">
                  JH Optik memadukan kenyamanan desain modern ala gerai optik
                  kontemporer dengan standar pemeriksaan mata klinis di Metro
                  Indah Mall (MIM) Bandung dan Jatinangor Town Square (JATOS).
                </p>

                <dl className="mt-8 divide-y divide-hairline border-t border-hairline">
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-[14px] font-semibold text-primary-ink">
                      Cek Mata Gratis
                    </dt>
                    <dd className="text-[14px] text-mid-gray sm:col-span-2">
                      Pemeriksaan refraksi komputerisasi dan subjektif oleh
                      Refraksionis Optisien berpengalaman.
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-[14px] font-semibold text-primary-ink">
                      Pengerjaan 30 Menit
                    </dt>
                    <dd className="text-[14px] text-mid-gray sm:col-span-2">
                      Untuk lensa Single Vision stok tersedia, kacamata dapat
                      langsung diambil di hari yang sama.
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-[14px] font-semibold text-primary-ink">
                      Garansi Servis
                    </dt>
                    <dd className="text-[14px] text-mid-gray sm:col-span-2">
                      Gratis penyetelan frame, ganti nosepad standar, dan cuci
                      ultrasonic kapan saja di seluruh cabang.
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* 6. INTERACTIVE LENS GUIDE */}
        <LensSimulator />

        {/* 7. STORE LOCATOR (MIM BANDUNG & JATOS) */}
        <section id="cabang" className="border-t border-hairline bg-canvas py-20">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="max-w-xl">
              <h2 className="font-apple-display text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-primary-ink sm:text-[38px]">
                Kunjungi Gerai JH Optik
              </h2>
              <p className="mt-3 text-[16px] leading-relaxed text-mid-gray">
                Konfirmasi stok frame atau jadwalkan pemeriksaan mata gratis via
                WhatsApp sebelum berkunjung.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {BRANCHES.map((branch) => (
                <div
                  key={branch.id}
                  className="flex flex-col justify-between rounded-[16px] bg-paper p-7 sm:p-8"
                >
                  <div>
                    <p className="text-[12px] font-semibold tracking-[0.04em] text-mid-gray uppercase">
                      {branch.shortName}
                    </p>
                    <h3 className="font-apple-display mt-2 text-[22px] font-semibold text-primary-ink">
                      {branch.name}
                    </h3>

                    <div className="mt-4 space-y-2.5 text-[14px] text-deep-gray">
                      <div className="flex items-start gap-2.5">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink"
                          aria-hidden="true"
                        />
                        <span>{branch.address}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Clock
                          className="h-4 w-4 shrink-0 text-primary-ink"
                          aria-hidden="true"
                        />
                        <span>{branch.hours}</span>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-1.5 border-t border-hairline pt-4 text-[14px] text-mid-gray">
                      {branch.highlights.map((hl) => (
                        <li key={hl}>• {hl}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <a
                      href={buildWhatsAppUrl({
                        branchId: branch.id,
                        intent: "booking",
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary-ink px-5 py-2.5 text-[14px] font-medium text-paper hover:opacity-90"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Booking Cek Mata WA
                    </a>
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-paper px-5 py-2.5 text-[14px] font-medium text-primary-ink hover:border-primary-ink"
                    >
                      Buka Google Maps
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-hairline bg-paper py-12 text-[13px] text-mid-gray">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-8 border-b border-hairline pb-8 md:flex-row">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-jh-optik.png"
                  alt="Logo JH Optik"
                  width={36}
                  height={36}
                  className="h-9 w-9 object-contain"
                />
                <div>
                  <span className="font-apple-display block text-[15px] font-semibold text-primary-ink">
                    JH Optik (JH Moriska)
                  </span>
                  <span className="text-[12px] text-mid-gray">
                    Kacamata dan Softlens Center
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed">
                Solusi penglihatan akurat dengan pilihan frame stylish, harga
                jujur, dan pemeriksaan mata profesional di Bandung dan
                Jatinangor.
              </p>
            </div>

            <div className="flex flex-wrap gap-10">
              <div>
                <p className="font-semibold text-primary-ink">Koleksi</p>
                <ul className="mt-2.5 space-y-2">
                  <li>
                    <a href="#eyeglasses" className="hover:text-primary-ink">
                      Eyeglasses
                    </a>
                  </li>
                  <li>
                    <a href="#sunglasses" className="hover:text-primary-ink">
                      Sunglasses
                    </a>
                  </li>
                  <li>
                    <a href="#panduan-lensa" className="hover:text-primary-ink">
                      Panduan Lensa
                    </a>
                  </li>
                  <li>
                    <a href="#cabang" className="hover:text-primary-ink">
                      Lokasi Gerai
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-primary-ink">Jam Operasional</p>
                <ul className="mt-2.5 space-y-2">
                  <li>MIM Bandung (Lantai GF Blok A-18)</li>
                  <li>JATOS Sumedang (Lantai LG Blok B-09)</li>
                  <li>Setiap Hari, 10.00 - 21.00 WIB</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-2 text-[12px] sm:flex-row">
            <span>
              Copyright © 2026 JH Optik (JH Moriska). Seluruh hak cipta
              dilindungi.
            </span>
            <span className="font-medium text-primary-ink">
              COPYRIGHT BY RANNN
            </span>
          </div>
        </div>
      </footer>

      {/* ON-DEMAND MODALS (mounted only when triggered) */}
      {tryOnOpen && (
        <VirtualTryOnModal
          isOpen={tryOnOpen}
          initialFrame={tryOnFrame}
          initialMode={tryOnMode}
          onCheckout={handleOpenCheckout}
          onClose={() => setTryOnOpen(false)}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          isOpen={checkoutOpen}
          frame={checkoutFrame}
          variant={checkoutVariant}
          lensType={checkoutLens}
          existingOrder={latestOrder}
          onOrderCreated={(order) => setLatestOrder(order)}
          onOrderUpdated={(order) => setLatestOrder(order)}
          onClose={() => setCheckoutOpen(false)}
        />
      )}
    </div>
  );
}
