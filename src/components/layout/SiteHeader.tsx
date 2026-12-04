"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Camera,
  Package,
  Search,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { FRAMES, formatIDR, type EyewearFrame } from "@/data/frames";

interface SiteHeaderProps {
  onOpenTryOn?: (frame?: EyewearFrame) => void;
  onOpenOrderTracker?: () => void;
  orderBadgeText?: string | null;
}

const EYEGLASSES_MEGA = [
  {
    heading: "ALL FRAMES",
    links: [
      { label: "Semua Eyeglasses", href: "/katalog?category=eyeglasses" },
      { label: "Paket Pelajar (<350rb)", href: "/katalog?tier=pelajar" },
      { label: "Daily Work", href: "/katalog?tier=daily" },
      { label: "Executive Series", href: "/katalog?tier=executive" },
    ],
  },
  {
    heading: "BY LENS TYPE",
    links: [
      { label: "Lensa Standar", href: "/#panduan-lensa" },
      { label: "Blue Light (Blueray)", href: "/#panduan-lensa" },
      { label: "Photochromic UV", href: "/#panduan-lensa" },
      { label: "Bluecromic 2-in-1", href: "/#panduan-lensa" },
    ],
  },
  {
    heading: "BY SHAPE",
    links: [
      { label: "Round Frames", href: "/katalog?shape=round" },
      { label: "Square Frames", href: "/katalog?shape=square" },
      { label: "Cat-Eye Frames", href: "/katalog?shape=cat-eye" },
      { label: "Aviator Frames", href: "/katalog?shape=aviator" },
      { label: "Crystal Oval", href: "/katalog?shape=oval" },
      { label: "Geometric Titanium", href: "/katalog?shape=geometric" },
    ],
  },
  {
    heading: "BY MATERIAL",
    links: [
      { label: "Beta-Titanium", href: "/katalog?material=titanium" },
      { label: "Cellulose Acetate", href: "/katalog?material=acetate" },
      { label: "Stainless Steel", href: "/katalog?material=stainless" },
    ],
  },
  {
    heading: "BY SIZE",
    links: [
      { label: "Ramping (132 - 134 mm)", href: "/katalog?size=Ramping" },
      { label: "Medium (135 - 140 mm)", href: "/katalog?size=Medium" },
      { label: "Lebar (141 - 144 mm)", href: "/katalog?size=Lebar" },
    ],
  },
  {
    heading: "BY FACE SHAPE",
    links: [
      { label: "Wajah Bulat", href: "/katalog?face=Bulat" },
      { label: "Wajah Oval", href: "/katalog?face=Oval" },
      { label: "Wajah Kotak", href: "/katalog?face=Kotak" },
      { label: "Wajah Diamond", href: "/katalog?face=Diamond" },
    ],
  },
];

const SUNGLASSES_MEGA = [
  {
    heading: "SUNGLASSES",
    links: [
      { label: "Semua Sunglasses", href: "/katalog?category=sunglasses" },
      { label: "Solis Polarized UV400", href: "/produk/ro-07-solis-polarized" },
    ],
  },
  {
    heading: "LENSA ADAPTIF UV",
    links: [
      { label: "Photochromic (Gelap Otomatis)", href: "/#panduan-lensa" },
      { label: "Bluecromic Outdoor", href: "/#panduan-lensa" },
    ],
  },
  {
    heading: "BY FIT",
    links: [
      { label: "Medium Fit", href: "/katalog?size=Medium" },
      { label: "Lebar / Oversized", href: "/katalog?size=Lebar" },
    ],
  },
];

export default function SiteHeader({
  onOpenTryOn,
  onOpenOrderTracker,
  orderBadgeText,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<
    "eyeglasses" | "sunglasses" | null
  >(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setActiveMega(null);
    setSearchOpen(false);
    setMenuOpen(false);
  }, [pathname]);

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

  return (
    <div
      className="sticky top-0 z-40"
      onMouseLeave={() => setActiveMega(null)}
    >
      {/* Top Announcement Bar */}
      <div className="bg-primary-ink px-4 py-2 text-center text-[11px] tracking-[0.04em] text-paper uppercase">
        <span>
          Gratis cek mata komputerisasi • Garansi penyetelan seumur hidup •
          Gerai di Indonesia, Singapore, Malaysia &amp; Japan
        </span>
      </div>

      {/* Main Header Bar */}
      <header
        className={`relative transition-colors duration-300 ${
          scrolled || activeMega
            ? "border-b border-hairline bg-paper/95 backdrop-blur-md"
            : "border-b border-hairline/60 bg-paper"
        }`}
      >
        <div className="mx-auto flex h-[60px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo-rann-optik.png"
              alt="Logo Rann Optik"
              width={32}
              height={32}
              className="h-7 w-7 object-contain mix-blend-multiply sm:h-8 sm:w-8"
            />
            <span className="font-apple-display text-[15px] font-bold tracking-[0.1em] text-primary-ink uppercase">
              RANN OPTIK
            </span>
          </Link>

          {/* Primary Navigation with Hover Mega-Menu Triggers */}
          <nav
            aria-label="Navigasi utama"
            className="hidden h-full items-center gap-7 lg:flex"
          >
            <div
              className="flex h-full items-center"
              onMouseEnter={() => setActiveMega("eyeglasses")}
            >
              <Link
                href="/katalog?category=eyeglasses"
                className={`inline-flex h-full items-center gap-1 border-b-2 text-[12px] font-medium tracking-[0.06em] uppercase transition-colors ${
                  activeMega === "eyeglasses" || pathname === "/katalog"
                    ? "border-primary-ink text-primary-ink"
                    : "border-transparent text-deep-gray hover:text-primary-ink"
                }`}
              >
                Eyeglasses
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            <div
              className="flex h-full items-center"
              onMouseEnter={() => setActiveMega("sunglasses")}
            >
              <Link
                href="/katalog?category=sunglasses"
                className={`inline-flex h-full items-center gap-1 border-b-2 text-[12px] font-medium tracking-[0.06em] uppercase transition-colors ${
                  activeMega === "sunglasses"
                    ? "border-primary-ink text-primary-ink"
                    : "border-transparent text-deep-gray hover:text-primary-ink"
                }`}
              >
                Sunglasses
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            <Link
              href="/merch"
              onMouseEnter={() => setActiveMega(null)}
              className={`inline-flex h-full items-center border-b-2 text-[12px] font-medium tracking-[0.06em] uppercase transition-colors ${
                pathname === "/merch"
                  ? "border-primary-ink text-primary-ink"
                  : "border-transparent text-deep-gray hover:text-primary-ink"
              }`}
            >
              Merch &amp; Care
            </Link>

            <Link
              href="/stores"
              onMouseEnter={() => setActiveMega(null)}
              className={`inline-flex h-full items-center border-b-2 text-[12px] font-medium tracking-[0.06em] uppercase transition-colors ${
                pathname === "/stores"
                  ? "border-primary-ink text-primary-ink"
                  : "border-transparent text-deep-gray hover:text-primary-ink"
              }`}
            >
              Store Locations
            </Link>

            <Link
              href="/try-on"
              onMouseEnter={() => setActiveMega(null)}
              className={`inline-flex h-full items-center border-b-2 text-[12px] font-medium tracking-[0.06em] uppercase transition-colors ${
                pathname === "/try-on"
                  ? "border-primary-ink text-primary-ink"
                  : "border-transparent text-deep-gray hover:text-primary-ink"
              }`}
            >
              Try-On
            </Link>
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                setActiveMega(null);
                setSearchOpen((v) => !v);
              }}
              aria-label="Cari model kacamata"
              aria-expanded={searchOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full text-primary-ink transition-colors hover:bg-canvas"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            {onOpenOrderTracker && (
              <button
                type="button"
                onClick={onOpenOrderTracker}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-hairline px-3.5 py-1 text-[11px] font-semibold tracking-[0.04em] text-primary-ink uppercase transition-colors hover:border-primary-ink"
              >
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {orderBadgeText ?? "Pick-Up / Lacak"}
                </span>
              </button>
            )}

            {onOpenTryOn ? (
              <button
                type="button"
                onClick={() => onOpenTryOn(FRAMES[0])}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-primary-ink px-4 py-1 text-[11px] font-semibold tracking-[0.04em] text-paper uppercase transition-opacity hover:opacity-90"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try-On AR</span>
              </button>
            ) : (
              <Link
                href="/try-on"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-primary-ink px-4 py-1 text-[11px] font-semibold tracking-[0.04em] text-paper uppercase transition-opacity hover:opacity-90"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try-On AR</span>
              </Link>
            )}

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

        {/* FULL-WIDTH HOVER MEGA-MENU OVERLAY (ZERO LAYOUT SHIFT) */}
        {activeMega && (
          <div className="hidden lg:block absolute top-full right-0 left-0 z-50 border-t border-b border-hairline bg-paper/98 py-8 backdrop-blur-md">
            <div className="mx-auto max-w-[1280px] px-8">
              <div
                className={`grid gap-8 ${
                  activeMega === "eyeglasses" ? "grid-cols-6" : "grid-cols-3 max-w-2xl"
                }`}
              >
                {(activeMega === "eyeglasses"
                  ? EYEGLASSES_MEGA
                  : SUNGLASSES_MEGA
                ).map((col) => (
                  <div key={col.heading}>
                    <p className="text-[11px] font-bold tracking-[0.1em] text-primary-ink uppercase">
                      {col.heading}
                    </p>
                    <ul className="mt-3.5 space-y-2.5">
                      {col.links.map((item) => (
                        <li key={item.label}>
                          <Link
                            href={item.href}
                            onClick={() => setActiveMega(null)}
                            className="text-[13px] text-mid-gray transition-colors hover:text-primary-ink"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Instant Search Auto-Suggest Overlay (ZERO LAYOUT SHIFT) */}
        {searchOpen && (
          <div className="absolute top-full right-0 left-0 z-50 border-t border-b border-hairline bg-paper/98 px-4 py-5 backdrop-blur-md sm:px-8">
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
            <div className="flex flex-col gap-3.5 text-[14px] font-medium tracking-[0.05em] uppercase">
              <Link
                href="/katalog?category=eyeglasses"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Eyeglasses
              </Link>
              <Link
                href="/katalog?category=sunglasses"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Sunglasses
              </Link>
              <Link
                href="/merch"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Merch &amp; Care
              </Link>
              <Link
                href="/stores"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Store Locations
              </Link>
              <Link
                href="/try-on"
                onClick={() => setMenuOpen(false)}
                className="py-1 text-primary-ink"
              >
                Try-On Experience
              </Link>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
