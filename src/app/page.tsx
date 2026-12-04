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
  Search,
  HelpCircle,
  ShoppingBag,
  SlidersHorizontal,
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
import QuickCompareModal from "@/components/catalog/QuickCompareModal";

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

const FACE_STYLE_GUIDES: {
  shape: FaceShape;
  summary: string;
  recommended: string;
}[] = [
  {
    shape: "Bulat",
    summary: "Proporsi pipi penuh dengan garis rahang lembut.",
    recommended: "Square, Cat-Eye, Geometric",
  },
  {
    shape: "Oval",
    summary: "Proporsi dahi, tulang pipi, dan dagu seimbang.",
    recommended: "Semua siluet (Round, Square, Aviator)",
  },
  {
    shape: "Kotak",
    summary: "Rahang tegas dan dahi lebar sejajar.",
    recommended: "Round, Crystal Oval, Aviator",
  },
  {
    shape: "Diamond",
    summary: "Tulang pipi menonjol dengan dahi dan dagu ramping.",
    recommended: "Cat-Eye, Round, Aviator",
  },
];

interface ShoppableLook {
  id: string;
  image: string;
  title: string;
  caption: string;
  frameId: string;
  objectPos?: string;
}

const SHOPPABLE_LOOKS: ShoppableLook[] = [
  {
    id: "look-model-arka",
    image: "/images/model-style-1.jpg",
    title: "Daily Street Acetate",
    caption: "Dipakai harian dengan Arka Square (140 mm, Medium Fit)",
    frameId: "jh-02-arka-square",
    objectPos: "object-top",
  },
  {
    id: "look-hero-kama",
    image: "/images/hero-editorial.jpg",
    title: "Studio Minimalist Titanium",
    caption: "Ringan 11 gram dengan Kama Round (132 mm, Ramping)",
    frameId: "jh-01-kama-round",
    objectPos: "object-right",
  },
  {
    id: "look-boutique-luma",
    image: "/images/boutique-editorial.jpg",
    title: "In-Store Fitting Experience",
    caption: "Cek mata gratis & fitting langsung di MIM Bandung & JATOS",
    frameId: "jh-05-luma-crystal",
    objectPos: "object-center",
  },
];

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Instant Search State (Header IA)
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Size Guide Helper Popover
  const [sizeHelpOpen, setSizeHelpOpen] = useState(false);

  // Catalog Filters
  const [activeFaceShape, setActiveFaceShape] = useState<"all" | FaceShape>(
    "all"
  );
  const [activeTier, setActiveTier] = useState<"all" | PackageTier>("all");

  // Quick Compare State (up to 3 frames)
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Shoppable Lookbook active tag
  const [activeLookId, setActiveLookId] = useState<string | null>(null);

  // On-demand Modals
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

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FRAMES.slice(0, 4);
    return FRAMES.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.shapeLabel.toLowerCase().includes(q) ||
        f.material.toLowerCase().includes(q) ||
        f.faceShapes.some((fs) => fs.toLowerCase().includes(q)) ||
        f.fitLabel.toLowerCase().includes(q)
    );
  }, [searchQuery]);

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

  const comparedFrames = useMemo(
    () => FRAMES.filter((f) => compareIds.includes(f.id)),
    [compareIds]
  );

  const handleToggleCompare = (frame: EyewearFrame) => {
    setCompareIds((prev) => {
      if (prev.includes(frame.id)) {
        return prev.filter((id) => id !== frame.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), frame.id];
      }
      return [...prev, frame.id];
    });
  };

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

  const newArrivalMain = FRAMES[4]; // Luma Crystal
  const newArrivalSide1 = FRAMES[5]; // Hexa Silver
  const newArrivalSide2 = FRAMES[2]; // Vela Cat-Eye

  return (
    <div className="min-h-screen bg-paper text-primary-ink">
      {/* 1. RISK-REVERSAL VALUE PROPOSITION BAR */}
      <div className="bg-primary-ink px-4 py-2 text-center text-[12px] text-paper">
        <span>
          Gratis cek mata komputerisasi • Garansi penyetelan seumur hidup •
          Pick-Up MIM &amp; JATOS atau Kirim Kurir
        </span>
      </div>

      {/* 2. NEED-BASED GLOBAL HEADER + INSTANT SEARCH */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-paper">
        <div className="mx-auto flex h-[64px] max-w-[1280px] items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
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
          </Link>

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
              href="#panduan-lensa"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              <span>Blue Light</span>
              <span className="rounded-[4px] bg-canvas px-1.5 py-0.5 text-[10px] font-semibold text-ember uppercase">
                New
              </span>
            </a>
            <a
              href="#style-guide"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Style Guide
            </a>
            <a
              href="#cabang"
              className="text-[13px] font-medium text-deep-gray hover:text-primary-ink"
            >
              Gerai
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Instant Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Cari model kacamata"
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-primary-ink hover:bg-canvas"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleOpenOrderTracker}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-hairline bg-paper px-3 py-1.5 text-[12px] font-medium text-primary-ink hover:border-primary-ink"
            >
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {latestOrder
                  ? latestOrder.pickupCode ?? latestOrder.trackingCode
                  : "Pick-Up / Lacak"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-primary-ink px-4 py-1.5 text-[12px] font-medium text-paper hover:opacity-90"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try-On</span>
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

        {/* Instant Search Auto-Suggest Bar */}
        {searchOpen && (
          <div className="border-t border-hairline bg-paper px-4 py-4 sm:px-8">
            <div className="mx-auto max-w-[820px]">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-mid-gray"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama frame (Kama, Arka, Solis), bentuk (Round, Square), atau material (Titanium)..."
                  autoFocus
                  className="w-full rounded-full border border-hairline bg-canvas py-2.5 pr-10 pl-11 text-[14px] text-primary-ink focus:border-primary-ink focus:bg-paper focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-mid-gray hover:text-primary-ink"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {searchResults.length > 0 ? (
                  searchResults.map((item) => (
                    <Link
                      key={item.id}
                      href={`/produk/${item.id}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 rounded-[10px] border border-hairline/70 p-2.5 hover:border-primary-ink"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        width={64}
                        height={40}
                        className="h-10 w-16 object-contain"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-[14px] font-semibold text-primary-ink">
                          {item.name}
                        </p>
                        <p className="text-[12px] text-mid-gray">
                          {item.fitLabel} ({item.totalWidthMm} mm) •{" "}
                          {formatIDR(item.price)}
                        </p>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="col-span-2 py-3 text-center text-[13px] text-mid-gray">
                    Tidak ditemukan frame untuk &ldquo;{searchQuery}&rdquo;.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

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
                href="#style-guide"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[15px] font-medium text-primary-ink"
              >
                Style Guide Bentuk Wajah
              </a>
              <a
                href="#panduan-lensa"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[15px] font-medium text-primary-ink"
              >
                Blue Light &amp; Panduan Lensa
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
        {/* 3. FULL-BLEED SATURDAYS-STYLE EDITORIAL HERO */}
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

        {/* 4. RUNNING TEXT MARQUEE BELOW HERO (COPYRIGHT BY RANNN) */}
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

        {/* 5. EXPLORE TOP PICKS: EYEGLASSES & SUNGLASSES + SIZE GUIDE HELPER */}
        <section id="eyeglasses" className="bg-paper py-16 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-5 border-b border-hairline pb-6 lg:flex-row lg:items-end">
              <div>
                <p className="text-[12px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                  Explore Top Picks
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <h2 className="font-apple-display text-[28px] font-semibold tracking-[-0.02em] text-primary-ink sm:text-[36px]">
                    Eyeglasses
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSizeHelpOpen((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full bg-canvas px-3 py-1 text-[12px] font-medium text-link-blue hover:bg-cool-wash"
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Belum yakin ukuran wajah Anda?
                  </button>
                </div>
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

            {/* Inline Size Guide Helper Drawer (Heuristic #2 Fix) */}
            {sizeHelpOpen && (
              <div className="mt-5 grid grid-cols-1 items-center gap-4 rounded-[14px] border border-hairline bg-canvas p-5 md:grid-cols-12">
                <div className="md:col-span-8">
                  <p className="text-[14px] font-semibold text-primary-ink">
                    Panduan Ukuran Lebar Frame (Milimeter)
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 text-[13px] text-deep-gray sm:grid-cols-3">
                    <div className="rounded-[10px] bg-paper p-3">
                      <strong className="block text-primary-ink">
                        Ramping (132 - 134 mm)
                      </strong>
                      Cocok untuk wajah kecil / ramping.
                    </div>
                    <div className="rounded-[10px] bg-paper p-3">
                      <strong className="block text-primary-ink">
                        Medium (135 - 140 mm)
                      </strong>
                      Ukuran paling umum untuk wajah dewasa.
                    </div>
                    <div className="rounded-[10px] bg-paper p-3">
                      <strong className="block text-primary-ink">
                        Lebar (141 - 144 mm)
                      </strong>
                      Nyaman untuk tulang pipi lebar atau gaya oversized.
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 md:col-span-4 md:items-end">
                  <button
                    type="button"
                    onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-primary-ink px-5 py-2 text-[13px] font-medium text-paper"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    Ukur Otomatis via Kamera AR
                  </button>
                  <button
                    type="button"
                    onClick={() => setSizeHelpOpen(false)}
                    className="text-[12px] text-mid-gray hover:text-primary-ink"
                  >
                    Tutup panduan
                  </button>
                </div>
              </div>
            )}

            {eyeglassesList.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {eyeglassesList.map((frame) => (
                  <FrameCard
                    key={frame.id}
                    frame={frame}
                    isCompared={compareIds.includes(frame.id)}
                    onToggleCompare={handleToggleCompare}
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

            {/* SUNGLASSES ROW */}
            <div id="sunglasses" className="mt-16 border-t border-hairline pt-12">
              <p className="text-[12px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                UV400 Polarized Collection
              </p>
              <h2 className="font-apple-display mt-1 text-[28px] font-semibold tracking-[-0.02em] text-primary-ink sm:text-[34px]">
                Sunglasses
              </h2>

              <div className="mt-8">
                {sunglassesList.map((sun) => (
                  <div
                    key={sun.id}
                    className="grid grid-cols-1 items-center gap-6 rounded-[16px] border border-hairline bg-paper p-6 sm:p-8 md:grid-cols-12"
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
                        {sun.sku} • Tersedia {sun.fitLabel} ({sun.totalWidthMm}{" "}
                        mm)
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
                          Try Virtually
                        </button>
                        <Link
                          href={`/produk/${sun.id}`}
                          className="inline-flex min-h-[44px] items-center rounded-full border border-primary-ink bg-paper px-6 py-2.5 text-[14px] font-medium text-primary-ink hover:bg-canvas"
                        >
                          Lihat Produk &amp; Pesan
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. 2-COLUMN FULL-BLEED EDITORIAL CAMPAIGN SPLIT (USING USER'S REAL MODEL PHOTO) */}
        <section className="bg-canvas py-10 sm:py-14">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Left Campaign Tile: User's Real Model Photo */}
              <div className="group relative min-h-[440px] overflow-hidden rounded-[16px] bg-primary-ink sm:min-h-[540px]">
                <img
                  src="/images/model-style-1.jpg"
                  alt="Model mengenakan kacamata Arka Square JH Optik"
                  width={900}
                  height={1100}
                  className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-primary-ink/85 via-primary-ink/25 to-transparent"
                />
                <div className="relative z-10 flex h-full min-h-[440px] flex-col justify-end p-7 text-paper sm:min-h-[540px] sm:p-10">
                  <span className="text-[11px] font-semibold tracking-[0.08em] text-cool-wash uppercase">
                    Featured Style • Acetate Series
                  </span>
                  <h2 className="font-apple-display mt-2 text-[28px] font-semibold leading-tight sm:text-[36px]">
                    Arka Square untuk gaya harian yang tegas.
                  </h2>
                  <p className="mt-2 max-w-md text-[14px] text-cool-wash/90">
                    Cellulose acetate dengan engsel pegas stainless. Tersedia
                    ukuran Medium (140 mm) mulai {formatIDR(365000)}.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href="/produk/jh-02-arka-square"
                      className="inline-flex min-h-[44px] items-center rounded-full bg-paper px-6 py-2.5 text-[13px] font-medium text-primary-ink hover:bg-cool-wash"
                    >
                      Lihat Arka Square
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOpenTryOn(FRAMES[1], "camera")}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-paper/70 px-5 py-2.5 text-[13px] font-medium text-paper hover:bg-paper/15"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      Try Virtually
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Campaign Tile: Boutique & Omnichannel Pick-Up / Courier */}
              <div className="group relative min-h-[440px] overflow-hidden rounded-[16px] bg-primary-ink sm:min-h-[540px]">
                <img
                  src="/images/boutique-editorial.jpg"
                  alt="Gerai JH Optik MIM Bandung dan JATOS"
                  width={960}
                  height={720}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-primary-ink/85 via-primary-ink/30 to-transparent"
                />
                <div className="relative z-10 flex h-full min-h-[440px] flex-col justify-end p-7 text-paper sm:min-h-[540px] sm:p-10">
                  <span className="text-[11px] font-semibold tracking-[0.08em] text-cool-wash uppercase">
                    Omnichannel Experience • MIM &amp; JATOS
                  </span>
                  <h2 className="font-apple-display mt-2 text-[28px] font-semibold leading-tight sm:text-[36px]">
                    Pick-Up dengan kode antrian atau kirim kurir.
                  </h2>
                  <p className="mt-2 max-w-md text-[14px] text-cool-wash/90">
                    Dapatkan kode pengambilan instan (seperti KR-Grey-001) untuk
                    fitting di gerai, atau pantau pengiriman kurir secara
                    real-time.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenCheckout(FRAMES[0], 1, "bluecromic")
                      }
                      className="inline-flex min-h-[44px] items-center rounded-full bg-paper px-6 py-2.5 text-[13px] font-medium text-primary-ink hover:bg-cool-wash"
                    >
                      Buat Kode Pick-Up Gerai
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenOrderTracker}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-paper/70 px-5 py-2.5 text-[13px] font-medium text-paper hover:bg-paper/15"
                    >
                      Simulasi Kurir Live
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. NEW ARRIVALS ASYMMETRIC SHOWCASE (SATURDAYS LAYOUT) */}
        <section className="bg-paper py-16 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-[12px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                  New Arrivals
                </p>
                <h2 className="font-apple-display mt-1 text-[28px] font-semibold tracking-[-0.02em] text-primary-ink sm:text-[34px]">
                  Rilisan Terbaru JH Optik
                </h2>
              </div>
              <a
                href="#eyeglasses"
                className="text-[13px] font-medium text-link-blue hover:underline"
              >
                Lihat semua
              </a>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Large Hero Packshot Left */}
              <Link
                href={`/produk/${newArrivalMain.id}`}
                className="group flex flex-col justify-between rounded-[16px] border border-hairline/80 bg-paper p-7 transition-colors hover:border-primary-ink lg:col-span-7"
              >
                <div className="flex flex-1 items-center justify-center py-8">
                  <img
                    src={newArrivalMain.imageUrl}
                    alt={newArrivalMain.name}
                    width={580}
                    height={360}
                    className="max-h-[260px] w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-end justify-between border-t border-hairline pt-4">
                  <div>
                    <h3 className="font-apple-display text-[20px] font-semibold text-primary-ink group-hover:underline">
                      {newArrivalMain.name}
                    </h3>
                    <p className="text-[13px] text-mid-gray">
                      Tersedia {newArrivalMain.fitLabel} (
                      {newArrivalMain.totalWidthMm} mm) •{" "}
                      {newArrivalMain.variants.length} warna
                    </p>
                  </div>
                  <span className="text-[16px] font-semibold text-primary-ink">
                    {formatIDR(newArrivalMain.price)}
                  </span>
                </div>
              </Link>

              {/* Two Stacked Packshots Right */}
              <div className="grid grid-cols-1 gap-6 lg:col-span-5">
                {[newArrivalSide1, newArrivalSide2].map((item) => (
                  <Link
                    key={item.id}
                    href={`/produk/${item.id}`}
                    className="group flex flex-col justify-between rounded-[16px] border border-hairline/80 bg-paper p-6 transition-colors hover:border-primary-ink"
                  >
                    <div className="flex items-center justify-center py-3">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        width={360}
                        height={180}
                        className="max-h-[120px] w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-3 flex items-end justify-between border-t border-hairline pt-3">
                      <div>
                        <h3 className="font-apple-display text-[17px] font-semibold text-primary-ink group-hover:underline">
                          {item.name}
                        </h3>
                        <p className="text-[12px] text-mid-gray">
                          Tersedia {item.fitLabel} ({item.totalWidthMm} mm) •{" "}
                          {item.variants.length} warna
                        </p>
                      </div>
                      <span className="text-[15px] font-semibold text-primary-ink">
                        {formatIDR(item.price)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8. GUIDED SELLING: FIND THE BEST FRAME FOR YOUR FACE SHAPE */}
        <section id="style-guide" className="bg-canvas py-16 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="max-w-xl">
              <p className="text-[12px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                Style Guide
              </p>
              <h2 className="font-apple-display mt-1 text-[28px] font-semibold tracking-[-0.02em] text-primary-ink sm:text-[36px]">
                Temukan frame terbaik untuk bentuk wajah Anda.
              </h2>
              <p className="mt-2.5 text-[15px] text-mid-gray">
                Pilih bentuk wajah di bawah ini untuk langsung menyaring koleksi
                yang paling proporsional.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FACE_STYLE_GUIDES.map((guide) => (
                <a
                  key={guide.shape}
                  href="#eyeglasses"
                  onClick={() => setActiveFaceShape(guide.shape)}
                  className="group flex flex-col justify-between rounded-[14px] bg-paper p-6 transition-colors hover:bg-primary-ink hover:text-paper"
                >
                  <div>
                    <h3 className="font-apple-display text-[20px] font-semibold">
                      Wajah {guide.shape}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-mid-gray group-hover:text-cool-wash/85">
                      {guide.summary}
                    </p>
                  </div>
                  <div className="mt-5 border-t border-hairline pt-3 text-[12px] font-medium group-hover:border-paper/20">
                    Rekomendasi: {guide.recommended}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 9. SHOPPABLE "STYLE POWERED BY YOU" LOOKBOOK (CRO RECOMMENDATION) */}
        <section className="bg-paper py-16 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[12px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                  Style Powered By You
                </p>
                <h2 className="font-apple-display mt-1 text-[28px] font-semibold tracking-[-0.02em] text-primary-ink sm:text-[34px]">
                  Inspirasi Pemakaian Nyata
                </h2>
              </div>
              <p className="text-[13px] text-mid-gray">
                Klik foto untuk melihat detail produk atau langsung Try-On.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {SHOPPABLE_LOOKS.map((look) => {
                const matchedFrame =
                  FRAMES.find((f) => f.id === look.frameId) ?? FRAMES[0];
                const isOpen = activeLookId === look.id;

                return (
                  <div
                    key={look.id}
                    className="group relative aspect-[3/4] overflow-hidden rounded-[14px] bg-canvas"
                  >
                    <img
                      src={look.image}
                      alt={look.title}
                      width={600}
                      height={800}
                      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                        look.objectPos ?? "object-center"
                      }`}
                    />

                    {/* Shoppable Tag Trigger */}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveLookId(isOpen ? null : look.id)
                      }
                      className="absolute right-3.5 bottom-3.5 left-3.5 flex items-center justify-between rounded-[12px] bg-paper/95 px-4 py-3 text-left backdrop-blur-sm transition-colors hover:bg-paper"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={matchedFrame.imageUrl}
                          alt={matchedFrame.name}
                          width={48}
                          height={28}
                          className="h-7 w-12 shrink-0 object-contain"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-primary-ink">
                            {matchedFrame.name}
                          </p>
                          <p className="text-[11px] text-mid-gray">
                            {formatIDR(matchedFrame.price)} • Tap untuk aksi
                          </p>
                        </div>
                      </div>
                      <ShoppingBag
                        className="h-4 w-4 shrink-0 text-primary-ink"
                        aria-hidden="true"
                      />
                    </button>

                    {/* Shoppable Quick Overlay Card */}
                    {isOpen && (
                      <div className="absolute inset-0 flex flex-col justify-between bg-primary-ink/85 p-6 text-paper">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[11px] uppercase tracking-[0.06em] text-cool-wash/80">
                              Shop This Look
                            </span>
                            <h3 className="font-apple-display mt-1 text-[22px] font-semibold">
                              {matchedFrame.name}
                            </h3>
                            <p className="mt-1 text-[13px] text-cool-wash/85">
                              {look.caption}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveLookId(null)}
                            aria-label="Tutup kartu produk"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-paper/15 text-paper hover:bg-paper/25"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="rounded-[12px] bg-paper p-4 text-primary-ink">
                          <img
                            src={matchedFrame.imageUrl}
                            alt={matchedFrame.name}
                            width={240}
                            height={120}
                            className="mx-auto h-20 w-full object-contain"
                          />
                          <div className="mt-3 flex items-baseline justify-between text-[13px]">
                            <span className="font-medium">
                              {matchedFrame.totalWidthMm} mm (
                              {matchedFrame.fitLabel})
                            </span>
                            <span className="font-semibold">
                              {formatIDR(matchedFrame.price)}
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenTryOn(matchedFrame, "camera")
                              }
                              className="min-h-[38px] rounded-full bg-primary-ink px-3 py-2 text-[12px] font-medium text-paper"
                            >
                              Try Virtually
                            </button>
                            <Link
                              href={`/produk/${matchedFrame.id}`}
                              className="flex min-h-[38px] items-center justify-center rounded-full border border-primary-ink px-3 py-2 text-[12px] font-medium text-primary-ink"
                            >
                              Lihat Produk
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. DETAILS MATTER & INTERACTIVE LENS GUIDE */}
        <LensSimulator />

        {/* 11. STORE LOCATOR (MIM BANDUNG & JATOS) */}
        <section id="cabang" className="border-t border-hairline bg-canvas py-20">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="text-[12px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                  Store Locations
                </p>
                <h2 className="font-apple-display mt-1 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-primary-ink sm:text-[38px]">
                  Kunjungi Gerai JH Optik
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-mid-gray">
                  Konfirmasi stok frame atau jadwalkan pemeriksaan mata gratis
                  via WhatsApp sebelum berkunjung.
                </p>
              </div>
              <img
                src="/logo-jh-optik.png"
                alt="Logo resmi JH Moriska JH Optik"
                width={56}
                height={56}
                className="h-14 w-14 rounded-[10px] bg-paper p-1.5 object-contain"
              />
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
                    <a href="#style-guide" className="hover:text-primary-ink">
                      Style Guide
                    </a>
                  </li>
                  <li>
                    <a href="#panduan-lensa" className="hover:text-primary-ink">
                      Panduan Lensa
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

      {/* FLOATING QUICK COMPARE TRAY (shows when 1-3 frames selected) */}
      {comparedFrames.length > 0 && (
        <div className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-[680px] items-center justify-between gap-3 rounded-full border border-primary-ink bg-paper px-5 py-3">
          <div className="flex items-center gap-2.5 text-[13px] text-primary-ink">
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-medium">
              {comparedFrames.length} frame dipilih untuk dibandingkan
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-[12px] text-mid-gray hover:text-primary-ink"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="min-h-[36px] rounded-full bg-primary-ink px-4 py-1.5 text-[12px] font-medium text-paper hover:opacity-90"
            >
              Bandingkan Sekarang
            </button>
          </div>
        </div>
      )}

      {/* ON-DEMAND MODALS */}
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

      {compareOpen && (
        <QuickCompareModal
          frames={comparedFrames}
          isOpen={compareOpen}
          onRemove={(id) =>
            setCompareIds((prev) => prev.filter((item) => item !== id))
          }
          onTryOn={(frame) => handleOpenTryOn(frame, "camera")}
          onClose={() => setCompareOpen(false)}
        />
      )}
    </div>
  );
}
