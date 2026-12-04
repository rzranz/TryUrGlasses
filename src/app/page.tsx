"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  ArrowRight,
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

interface ShoppableLook {
  id: string;
  image: string;
  handle: string;
  title: string;
  caption: string;
  frameId: string;
  objectPos?: string;
}

const SHOPPABLE_LOOKS: ShoppableLook[] = [
  {
    id: "look-model-arka",
    image: "/images/model-style-1.jpg",
    handle: "@jhoptik.street",
    title: "Daily Street Acetate",
    caption: "Arka Square (140 mm, Medium Fit)",
    frameId: "jh-02-arka-square",
    objectPos: "object-top",
  },
  {
    id: "look-hero-kama",
    image: "/images/hero-editorial.jpg",
    handle: "@jhoptik.studio",
    title: "Minimalist Titanium",
    caption: "Kama Round (132 mm, Ramping)",
    frameId: "jh-01-kama-round",
    objectPos: "object-[78%_center]",
  },
  {
    id: "look-boutique-luma",
    image: "/images/boutique-editorial.jpg",
    handle: "@jhoptik.mim",
    title: "In-Store Fitting",
    caption: "Luma Crystal (135 mm, Medium)",
    frameId: "jh-05-luma-crystal",
    objectPos: "object-center",
  },
  {
    id: "look-hero-aviator",
    image: "/images/hero-editorial.jpg",
    handle: "@jhoptik.jatos",
    title: "Executive Series",
    caption: "Aero Aviator (144 mm, Lebar)",
    frameId: "jh-04-aero-aviator",
    objectPos: "object-[42%_center]",
  },
];

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Instant Search State
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Size Guide Helper
  const [sizeHelpOpen, setSizeHelpOpen] = useState(false);

  // Catalog Filters
  const [activeFaceShape, setActiveFaceShape] = useState<"all" | FaceShape>(
    "all"
  );
  const [activeTier, setActiveTier] = useState<"all" | PackageTier>("all");

  // Quick Compare State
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
      {/* 1. RISK-REVERSAL TOP BAR */}
      <div className="bg-primary-ink px-4 py-2 text-center text-[11px] tracking-[0.04em] text-paper uppercase">
        <span>
          Gratis cek mata komputerisasi • Garansi penyetelan seumur hidup •
          Pick-Up MIM &amp; JATOS atau Kirim Kurir
        </span>
      </div>

      {/* 2. MINIMAL FULL-WIDTH STICKY HEADER */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-300 ${
          scrolled
            ? "border-b border-hairline bg-paper/95 backdrop-blur-md"
            : "border-b border-transparent bg-paper"
        }`}
      >
        <div className="mx-auto flex h-[60px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo-jh-optik.png"
              alt="Logo JH Optik"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <span className="font-apple-display text-[15px] font-bold tracking-[0.1em] text-primary-ink uppercase">
              JH OPTIK
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-8 lg:flex"
          >
            <a
              href="#eyeglasses"
              className="text-[12px] font-medium tracking-[0.06em] text-deep-gray uppercase transition-colors hover:text-primary-ink"
            >
              Eyeglasses
            </a>
            <a
              href="#sunglasses"
              className="text-[12px] font-medium tracking-[0.06em] text-deep-gray uppercase transition-colors hover:text-primary-ink"
            >
              Sunglasses
            </a>
            <a
              href="#panduan-lensa"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.06em] text-deep-gray uppercase transition-colors hover:text-primary-ink"
            >
              <span>Blue Light</span>
              <span className="text-[9px] font-bold text-ember">NEW</span>
            </a>
            <a
              href="#style-guide"
              className="text-[12px] font-medium tracking-[0.06em] text-deep-gray uppercase transition-colors hover:text-primary-ink"
            >
              Style Guide
            </a>
            <a
              href="#cabang"
              className="text-[12px] font-medium tracking-[0.06em] text-deep-gray uppercase transition-colors hover:text-primary-ink"
            >
              Store Locations
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Cari model kacamata"
              aria-expanded={searchOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full text-primary-ink transition-colors hover:bg-canvas"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleOpenOrderTracker}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-hairline px-3.5 py-1 text-[11px] font-semibold tracking-[0.04em] text-primary-ink uppercase transition-colors hover:border-primary-ink"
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
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-primary-ink px-4 py-1 text-[11px] font-semibold tracking-[0.04em] text-paper uppercase transition-opacity hover:opacity-90"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try-On</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full text-primary-ink hover:bg-canvas lg:hidden"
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
          <div className="border-t border-hairline bg-paper px-4 py-5 sm:px-8">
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
                  className="w-full border-b border-primary-ink bg-transparent py-2.5 pr-10 pl-11 text-[14px] text-primary-ink focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-mid-gray hover:text-primary-ink"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {searchResults.length > 0 ? (
                  searchResults.map((item) => (
                    <Link
                      key={item.id}
                      href={`/produk/${item.id}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 bg-canvas/50 p-3 transition-colors hover:bg-canvas"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        width={64}
                        height={40}
                        className="h-10 w-16 object-contain mix-blend-multiply"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-primary-ink uppercase">
                          {item.name}
                        </p>
                        <p className="text-[12px] text-mid-gray">
                          {item.fitLabel} ({item.totalWidthMm} mm) •{" "}
                          {formatIDR(item.price)}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-mid-gray"
                        aria-hidden="true"
                      />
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
            <div className="flex flex-col gap-3.5 text-[14px] font-medium uppercase tracking-[0.05em]">
              <a
                href="#eyeglasses"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Eyeglasses
              </a>
              <a
                href="#sunglasses"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Sunglasses
              </a>
              <a
                href="#style-guide"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Style Guide
              </a>
              <a
                href="#panduan-lensa"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Blue Light &amp; Lensa
              </a>
              <a
                href="#cabang"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Store Locations
              </a>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* 3. FULL-BLEED EDGE-TO-EDGE CAMPAIGN HERO (100vw, bottom-left editorial typography) */}
        <section className="relative h-[78vh] min-h-[540px] max-h-[820px] w-full overflow-hidden bg-primary-ink">
          <img
            src="/images/hero-editorial.jpg"
            alt="Koleksi kacamata JH Optik dalam pemotretan studio editorial"
            width={1920}
            height={1080}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[70%_center] sm:object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-primary-ink/75 via-primary-ink/20 to-transparent"
          />

          <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-6 pb-12 sm:px-12 sm:pb-16">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-paper/85 uppercase">
              JH Optik • Optical Collections 2026
            </p>
            <h1 className="font-apple-display mt-2 max-w-2xl text-[36px] font-semibold leading-[1.06] tracking-[-0.02em] text-paper sm:text-[54px] lg:text-[64px]">
              Presisi di setiap bentuk wajah.
            </h1>
            <p className="mt-3 max-w-lg text-[15px] text-paper/90 sm:text-[16px]">
              Frame Asian Fit mulai {formatIDR(295000)} termasuk lensa
              anti-refleksi dan pemeriksaan mata komputerisasi gratis.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
                className="editorial-link text-[13px] font-semibold tracking-[0.08em] text-paper uppercase"
              >
                Coba Virtual Try-On
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <a
                href="#eyeglasses"
                className="editorial-link text-[13px] font-semibold tracking-[0.08em] text-paper/85 uppercase hover:text-paper"
              >
                Explore Collection
              </a>
            </div>
          </div>
        </section>

        {/* 4. RUNNING TEXT MARQUEE BELOW HERO (COPYRIGHT BY RANNN) */}
        <div
          className="w-full overflow-hidden border-b border-hairline bg-paper py-3"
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
                  "VIRTUAL TRY-ON KALIBRASI MILIMETER • 3D WEBGL 360°",
                ].map((text, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="mx-7 flex items-center gap-7 text-[11px] font-semibold tracking-[0.08em] text-deep-gray uppercase"
                  >
                    <span
                      className={
                        text === "COPYRIGHT BY RANNN"
                          ? "bg-primary-ink px-2.5 py-0.5 text-paper"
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

        {/* 5. EXPLORE TOP PICKS: BORDERLESS GALLERY GRID */}
        <section id="eyeglasses" className="w-full bg-paper py-16 sm:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <div className="flex flex-col justify-between gap-5 pb-8 lg:flex-row lg:items-end">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.12em] text-mid-gray uppercase">
                  Explore Top Picks
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-4">
                  <h2 className="font-apple-display text-[26px] font-semibold tracking-[0.02em] text-primary-ink uppercase sm:text-[32px]">
                    Eyeglasses
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSizeHelpOpen((v) => !v)}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-link-blue hover:underline"
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Belum yakin ukuran wajah Anda?
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 sm:items-end">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-medium tracking-[0.04em] text-mid-gray uppercase">
                    Wajah:
                  </span>
                  {FACE_SHAPES.map((fs) => (
                    <button
                      key={fs}
                      type="button"
                      onClick={() => setActiveFaceShape(fs)}
                      className={`min-h-[32px] rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${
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
                  <span className="mr-1 text-[11px] font-medium tracking-[0.04em] text-mid-gray uppercase">
                    Paket:
                  </span>
                  {PACKAGE_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setActiveTier(tier.id)}
                      className={`min-h-[32px] rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors ${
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

            {sizeHelpOpen && (
              <div className="mb-8 grid grid-cols-1 items-center gap-4 border-y border-hairline bg-canvas/50 p-5 md:grid-cols-12">
                <div className="md:col-span-8">
                  <p className="text-[13px] font-semibold tracking-[0.04em] text-primary-ink uppercase">
                    Panduan Ukuran Lebar Frame (Milimeter)
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-3 text-[13px] text-deep-gray sm:grid-cols-3">
                    <div>
                      <strong className="block text-primary-ink">
                        Ramping (132 - 134 mm)
                      </strong>
                      Cocok untuk wajah kecil / ramping.
                    </div>
                    <div>
                      <strong className="block text-primary-ink">
                        Medium (135 - 140 mm)
                      </strong>
                      Proporsi standar wajah dewasa Asia.
                    </div>
                    <div>
                      <strong className="block text-primary-ink">
                        Lebar (141 - 144 mm)
                      </strong>
                      Nyaman untuk tulang pipi lebar / oversized.
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 md:col-span-4 md:items-end">
                  <button
                    type="button"
                    onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-primary-ink px-5 py-2 text-[12px] font-medium text-paper"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    Ukur Otomatis via Kamera AR
                  </button>
                </div>
              </div>
            )}

            {eyeglassesList.length > 0 ? (
              <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
              <div className="bg-canvas/50 py-14 text-center">
                <p className="text-[15px] font-medium text-primary-ink">
                  Tidak ada frame yang cocok dengan filter ini.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFaceShape("all");
                    setActiveTier("all");
                  }}
                  className="mt-4 rounded-full bg-primary-ink px-6 py-2 text-[12px] font-medium text-paper"
                >
                  Reset Filter
                </button>
              </div>
            )}

            {/* SUNGLASSES ROW */}
            <div id="sunglasses" className="mt-20 border-t border-hairline pt-14">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-mid-gray uppercase">
                UV400 Polarized
              </p>
              <h2 className="font-apple-display mt-1 text-[26px] font-semibold tracking-[0.02em] text-primary-ink uppercase sm:text-[32px]">
                Sunglasses
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {sunglassesList.map((sun) => (
                  <FrameCard
                    key={sun.id}
                    frame={sun}
                    isCompared={compareIds.includes(sun.id)}
                    onToggleCompare={handleToggleCompare}
                    onTryOn={handleOpenTryOn}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. FULL-BLEED EDGE-TO-EDGE 50/50 CAMPAIGN SPLIT (ZERO GAPS, ZERO ROUNDED BOXES) */}
        <section className="w-full">
          <div className="grid w-full grid-cols-1 md:grid-cols-2">
            {/* Left 50%: User's Real Model Photo */}
            <Link
              href="/produk/jh-02-arka-square"
              className="group relative block h-[520px] w-full overflow-hidden bg-primary-ink sm:h-[640px]"
            >
              <img
                src="/images/model-style-1.jpg"
                alt="Model mengenakan Arka Square JH Optik"
                width={960}
                height={1200}
                className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-primary-ink/80 via-primary-ink/15 to-transparent"
              />
              <div className="relative z-10 flex h-full flex-col justify-end p-8 text-paper sm:p-12">
                <span className="text-[11px] font-semibold tracking-[0.12em] text-paper/80 uppercase">
                  Acetate Series • Medium Fit
                </span>
                <h2 className="font-apple-display mt-1.5 text-[30px] font-semibold tracking-[0.02em] uppercase sm:text-[38px]">
                  Arka Square
                </h2>
                <span className="editorial-link mt-3 w-fit text-[12px] font-semibold tracking-[0.1em] uppercase">
                  Explore Product
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>

            {/* Right 50%: Boutique & Omnichannel Experience */}
            <div className="group relative h-[520px] w-full overflow-hidden bg-primary-ink sm:h-[640px]">
              <img
                src="/images/boutique-editorial.jpg"
                alt="Gerai optik modern JH Optik MIM Bandung dan JATOS"
                width={960}
                height={720}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-primary-ink/80 via-primary-ink/20 to-transparent"
              />
              <div className="relative z-10 flex h-full flex-col justify-end p-8 text-paper sm:p-12">
                <span className="text-[11px] font-semibold tracking-[0.12em] text-paper/80 uppercase">
                  MIM Bandung &amp; JATOS
                </span>
                <h2 className="font-apple-display mt-1.5 text-[30px] font-semibold tracking-[0.02em] uppercase sm:text-[38px]">
                  Pick-Up &amp; Cek Mata Gratis
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenCheckout(FRAMES[0], 1, "bluecromic")
                    }
                    className="editorial-link text-[12px] font-semibold tracking-[0.1em] text-paper uppercase"
                  >
                    Generate Kode Pick-Up
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenOrderTracker}
                    className="editorial-link text-[12px] font-semibold tracking-[0.1em] text-paper/85 uppercase hover:text-paper"
                  >
                    Lacak Kurir Live
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FULL-BLEED FEATURE BANNER (PICK-UP CODE & COURIER TRACKING) */}
        <section className="relative w-full bg-primary-ink text-paper">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-6 py-16 sm:px-12 sm:py-20 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-paper/70 uppercase">
                Omnichannel Service • JH Optik
              </p>
              <h2 className="font-apple-display mt-3 text-[30px] font-semibold leading-[1.12] tracking-[0.01em] uppercase sm:text-[42px]">
                Ambil di gerai dengan kode antrian, atau pantau kurir langsung.
              </h2>
              <p className="mt-3 max-w-xl text-[15px] text-paper/80">
                Pesan online untuk mendapatkan kode pengambilan otomatis seperti{" "}
                <strong className="text-paper">KR-Grey-001</strong> di MIM
                Bandung &amp; JATOS, atau pilih pengiriman kurir dengan
                pelacakan lokasi real-time.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => handleOpenCheckout(FRAMES[0], 1, "bluecromic")}
                className="editorial-link text-[13px] font-semibold tracking-[0.1em] text-paper uppercase"
              >
                Checkout Sekarang
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* 8. FULL-BLEED BORDERLESS NEW ARRIVALS SPLIT (60% / 40% EXACT SATURDAYS RHYTHM) */}
        <section className="w-full border-b border-hairline bg-paper">
          <div className="flex items-center justify-between border-b border-hairline px-6 py-4 sm:px-10">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-primary-ink uppercase">
              New Arrivals
            </span>
            <a
              href="#eyeglasses"
              className="text-[11px] font-semibold tracking-[0.1em] text-mid-gray uppercase hover:text-primary-ink"
            >
              View All
            </a>
          </div>

          <div className="grid w-full grid-cols-1 lg:grid-cols-12">
            {/* Large 60% Left Packshot */}
            <Link
              href={`/produk/${newArrivalMain.id}`}
              className="group flex flex-col justify-between border-b border-hairline p-8 sm:p-14 lg:col-span-7 lg:border-r lg:border-b-0"
            >
              <div className="flex flex-1 items-center justify-center py-8">
                <img
                  src={newArrivalMain.imageUrl}
                  alt={newArrivalMain.name}
                  width={680}
                  height={400}
                  className="max-h-[300px] w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="mt-6 flex items-end justify-between">
                <div>
                  <h3 className="font-apple-display text-[18px] font-semibold tracking-[0.04em] text-primary-ink uppercase group-hover:underline">
                    {newArrivalMain.name}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-mid-gray">
                    Tersedia {newArrivalMain.fitLabel} •{" "}
                    {newArrivalMain.variants.length} warna
                  </p>
                </div>
                <span className="text-[15px] font-medium text-primary-ink">
                  {formatIDR(newArrivalMain.price)}
                </span>
              </div>
            </Link>

            {/* Stacked 40% Right Packshots */}
            <div className="grid grid-cols-1 divide-y divide-hairline lg:col-span-5">
              {[newArrivalSide1, newArrivalSide2].map((item) => (
                <Link
                  key={item.id}
                  href={`/produk/${item.id}`}
                  className="group flex flex-col justify-between p-8 sm:p-10"
                >
                  <div className="flex items-center justify-center py-4">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      width={400}
                      height={200}
                      className="max-h-[140px] w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <h3 className="font-apple-display text-[15px] font-semibold tracking-[0.04em] text-primary-ink uppercase group-hover:underline">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-[12px] text-mid-gray">
                        Tersedia {item.fitLabel} • {item.variants.length} warna
                      </p>
                    </div>
                    <span className="text-[14px] font-medium text-primary-ink">
                      {formatIDR(item.price)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 9. FULL-BLEED EDITORIAL STYLE GUIDE BANNER ("FIND THE BEST FRAME FOR YOUR FACE SHAPE") */}
        <section
          id="style-guide"
          className="relative min-h-[460px] w-full overflow-hidden bg-primary-ink sm:min-h-[540px]"
        >
          <img
            src="/images/hero-editorial.jpg"
            alt="Panduan memilih frame sesuai bentuk wajah"
            width={1600}
            height={900}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-primary-ink/85 via-primary-ink/35 to-transparent"
          />

          <div className="relative z-10 mx-auto flex min-h-[460px] max-w-[1440px] flex-col justify-end px-6 pb-12 text-paper sm:min-h-[540px] sm:px-12 sm:pb-16">
            <h2 className="font-apple-display text-[28px] font-semibold tracking-[0.04em] uppercase sm:text-[40px]">
              Find the best frame for your face shape
            </h2>
            <p className="mt-2 max-w-xl text-[14px] text-paper/85">
              Pilih bentuk wajah Anda untuk langsung menyaring koleksi frame
              paling proporsional di JH Optik.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {(["Bulat", "Oval", "Kotak", "Diamond"] as FaceShape[]).map(
                (shape) => (
                  <a
                    key={shape}
                    href="#eyeglasses"
                    onClick={() => setActiveFaceShape(shape)}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-paper/70 bg-primary-ink/40 px-5 py-1.5 text-[12px] font-semibold tracking-[0.06em] text-paper uppercase backdrop-blur-sm transition-colors hover:bg-paper hover:text-primary-ink"
                  >
                    Wajah {shape}
                  </a>
                )
              )}
            </div>
          </div>
        </section>

        {/* 10. FULL-BLEED 50/50 "DETAILS MATTER" SPLIT */}
        <section className="w-full border-b border-hairline bg-paper">
          <div className="grid w-full grid-cols-1 lg:grid-cols-2">
            <div className="relative min-h-[400px] w-full overflow-hidden bg-canvas lg:min-h-[560px]">
              <img
                src="/images/boutique-editorial.jpg"
                alt="Detail material dan standar optometri JH Optik"
                width={960}
                height={720}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-center px-6 py-16 sm:px-14 lg:px-20">
              <div className="flex items-center gap-3">
                <img
                  src="/logo-jh-optik.png"
                  alt="Logo resmi JH Moriska JH Optik"
                  width={44}
                  height={44}
                  className="h-11 w-11 object-contain"
                />
                <span className="text-[11px] font-semibold tracking-[0.12em] text-mid-gray uppercase">
                  JH Moriska • Kacamata &amp; Softlens Center
                </span>
              </div>

              <h2 className="font-apple-display mt-6 text-[28px] font-semibold tracking-[0.04em] text-primary-ink uppercase sm:text-[34px]">
                Details Matter
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-[1.65] text-deep-gray">
                Setiap frame JH Optik dirancang dengan bantalan hidung Asian Fit
                dan engsel presisi. Dipadukan pemeriksaan refraksi komputerisasi
                gratis oleh Refraksionis Optisien di MIM Bandung dan JATOS,
                kualitas optometri kini hadir dengan harga yang jujur sejak
                awal.
              </p>

              <div className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-hairline pt-6 text-[12px]">
                <div>
                  <span className="block font-semibold text-primary-ink uppercase">
                    Gratis
                  </span>
                  <span className="text-mid-gray">Cek Mata Klinis</span>
                </div>
                <div>
                  <span className="block font-semibold text-primary-ink uppercase">
                    30 Menit
                  </span>
                  <span className="text-mid-gray">Single Vision</span>
                </div>
                <div>
                  <span className="block font-semibold text-primary-ink uppercase">
                    Seumur Hidup
                  </span>
                  <span className="text-mid-gray">Garansi Servis</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11. INTERACTIVE LENS GUIDE */}
        <LensSimulator />

        {/* 12. FULL-BLEED 4-COLUMN EDGE-TO-EDGE "STYLE POWERED BY YOU" SHOPPABLE STRIP */}
        <section className="w-full border-t border-hairline bg-paper pt-14">
          <div className="mx-auto mb-6 flex max-w-[1440px] items-end justify-between px-6 sm:px-10">
            <div>
              <h2 className="font-apple-display text-[18px] font-bold tracking-[0.08em] text-primary-ink uppercase sm:text-[22px]">
                Style Powered By You
              </h2>
            </div>
            <span className="text-[12px] text-mid-gray">
              Klik foto untuk Try-On atau buka halaman produk
            </span>
          </div>

          <div className="grid w-full grid-cols-2 lg:grid-cols-4">
            {SHOPPABLE_LOOKS.map((look) => {
              const matchedFrame =
                FRAMES.find((f) => f.id === look.frameId) ?? FRAMES[0];
              const isOpen = activeLookId === look.id;

              return (
                <div
                  key={look.id}
                  className="group relative aspect-[3/4] w-full overflow-hidden bg-primary-ink"
                >
                  <img
                    src={look.image}
                    alt={look.title}
                    width={600}
                    height={800}
                    className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
                      look.objectPos ?? "object-center"
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-primary-ink/70 via-transparent to-transparent"
                  />

                  <button
                    type="button"
                    onClick={() => setActiveLookId(isOpen ? null : look.id)}
                    className="absolute right-0 bottom-0 left-0 flex items-center justify-between p-4 text-left text-paper transition-opacity"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold tracking-[0.04em]">
                        {look.handle}
                      </p>
                      <p className="truncate text-[11px] text-paper/80">
                        {matchedFrame.name} • {formatIDR(matchedFrame.price)}
                      </p>
                    </div>
                    <ShoppingBag
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute inset-0 flex flex-col justify-between bg-primary-ink/90 p-5 text-paper">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] tracking-[0.1em] text-paper/70 uppercase">
                            Shop This Look
                          </span>
                          <h3 className="font-apple-display mt-1 text-[18px] font-semibold uppercase">
                            {matchedFrame.name}
                          </h3>
                          <p className="mt-0.5 text-[12px] text-paper/80">
                            {look.caption}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveLookId(null)}
                          aria-label="Tutup"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-paper/15 text-paper hover:bg-paper/25"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="bg-paper p-3.5 text-primary-ink">
                        <img
                          src={matchedFrame.imageUrl}
                          alt={matchedFrame.name}
                          width={220}
                          height={100}
                          className="mx-auto h-16 w-full object-contain"
                        />
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenTryOn(matchedFrame, "camera")
                            }
                            className="min-h-[36px] rounded-full bg-primary-ink px-2 py-1.5 text-[11px] font-medium text-paper"
                          >
                            Try-On
                          </button>
                          <Link
                            href={`/produk/${matchedFrame.id}`}
                            className="flex min-h-[36px] items-center justify-center rounded-full border border-primary-ink px-2 py-1.5 text-[11px] font-medium text-primary-ink"
                          >
                            Detail
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 13. STORE LOCATOR (MIM BANDUNG & JATOS) */}
        <section id="cabang" className="w-full bg-canvas py-20">
          <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-mid-gray uppercase">
              Store Locations
            </p>
            <h2 className="font-apple-display mt-1 text-[28px] font-semibold tracking-[0.02em] text-primary-ink uppercase sm:text-[34px]">
              Gerai JH Optik Bandung &amp; Jatinangor
            </h2>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {BRANCHES.map((branch) => (
                <div
                  key={branch.id}
                  className="flex flex-col justify-between bg-paper p-8"
                >
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.08em] text-mid-gray uppercase">
                      {branch.shortName}
                    </p>
                    <h3 className="font-apple-display mt-2 text-[22px] font-semibold text-primary-ink">
                      {branch.name}
                    </h3>

                    <div className="mt-4 space-y-2 text-[14px] text-deep-gray">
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
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-5">
                    <a
                      href={buildWhatsAppUrl({
                        branchId: branch.id,
                        intent: "booking",
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-primary-ink px-5 py-2 text-[13px] font-medium text-paper hover:opacity-90"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Booking Cek Mata WA
                    </a>
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link text-[12px] font-semibold tracking-[0.08em] text-primary-ink uppercase"
                    >
                      Google Maps
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-hairline bg-paper py-12 text-[12px] text-mid-gray">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10">
          <div className="flex flex-col justify-between gap-8 border-b border-hairline pb-8 md:flex-row">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-jh-optik.png"
                  alt="Logo JH Optik"
                  width={34}
                  height={34}
                  className="h-8 w-8 object-contain"
                />
                <span className="font-apple-display text-[15px] font-bold tracking-[0.06em] text-primary-ink uppercase">
                  JH OPTIK (JH MORISKA)
                </span>
              </div>
              <p className="mt-3 leading-relaxed">
                Kacamata dan Softlens Center. Pemeriksaan mata profesional,
                frame Asian Fit, dan harga paket transparan di Bandung dan
                Jatinangor.
              </p>
            </div>

            <div className="flex flex-wrap gap-12">
              <div>
                <p className="font-semibold tracking-[0.08em] text-primary-ink uppercase">
                  Store &amp; Service
                </p>
                <ul className="mt-3 space-y-2">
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
                    <a href="#cabang" className="hover:text-primary-ink">
                      Store Locations
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-semibold tracking-[0.08em] text-primary-ink uppercase">
                  Jam Operasional
                </p>
                <ul className="mt-3 space-y-2">
                  <li>MIM Bandung (Lantai GF Blok A-18)</li>
                  <li>JATOS Sumedang (Lantai LG Blok B-09)</li>
                  <li>Setiap Hari, 10.00 - 21.00 WIB</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-2 sm:flex-row">
            <span>© 2026 JH Optik (JH Moriska). All rights reserved.</span>
            <span className="font-semibold tracking-[0.06em] text-primary-ink uppercase">
              COPYRIGHT BY RANNN
            </span>
          </div>
        </div>
      </footer>

      {/* FLOATING QUICK COMPARE TRAY */}
      {comparedFrames.length > 0 && (
        <div className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-[640px] items-center justify-between gap-3 rounded-full border border-primary-ink bg-paper px-5 py-3">
          <div className="flex items-center gap-2.5 text-[13px] text-primary-ink">
            <SlidersHorizontal
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span className="font-medium">
              {comparedFrames.length} frame dipilih
            </span>
          </div>
          <div className="flex items-center gap-3">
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
              Bandingkan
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
