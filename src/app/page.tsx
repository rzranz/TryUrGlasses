"use client";

import React, { useMemo, useState } from "react";
import {
  Menu,
  X,
  Camera,
  ChevronRight,
  MapPin,
  Clock,
  MessageCircle,
  Eye,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import {
  BRANCHES,
  FRAMES,
  buildWhatsAppUrl,
  formatIDR,
  type EyewearFrame,
  type FaceShape,
  type FrameShape,
  type PackageTier,
} from "@/data/frames";
import { frameSvgToDataUrl } from "@/lib/frameSvg";
import Glasses3DViewer from "@/components/viewer/Glasses3DViewer";
import FrameCard from "@/components/catalog/FrameCard";
import ProductDetailModal from "@/components/catalog/ProductDetailModal";
import LensSimulator from "@/components/catalog/LensSimulator";
import VirtualTryOnModal from "@/components/try-on/VirtualTryOnModal";

const SHAPE_TABS: { id: "all" | FrameShape; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "round", label: "Round" },
  { id: "square", label: "Square" },
  { id: "cat-eye", label: "Cat-Eye" },
  { id: "aviator", label: "Aviator" },
  { id: "geometric", label: "Geometric" },
  { id: "clip-on", label: "Clip-On" },
  { id: "browline", label: "Browline" },
  { id: "oval", label: "Oval" },
];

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

  // Hero & 3D Studio Featured State
  const [featuredFrameIdx, setFeaturedFrameIdx] = useState(0);
  const [featuredVariantIdx, setFeaturedVariantIdx] = useState(0);

  // Catalog Filters
  const [activeShape, setActiveShape] = useState<"all" | FrameShape>("all");
  const [activeFaceShape, setActiveFaceShape] = useState<"all" | FaceShape>(
    "all"
  );
  const [activeTier, setActiveTier] = useState<"all" | PackageTier>("all");

  // Modals
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const [tryOnFrame, setTryOnFrame] = useState<EyewearFrame>(FRAMES[0]);
  const [tryOnMode, setTryOnMode] = useState<"camera" | "studio" | "3d">(
    "camera"
  );
  const [detailFrame, setDetailFrame] = useState<EyewearFrame | null>(null);

  const featuredFrame = FRAMES[featuredFrameIdx] ?? FRAMES[0];
  const featuredVariant =
    featuredFrame.variants[featuredVariantIdx] ?? featuredFrame.variants[0];

  // Two flagship frames for Apple Color Variant Showcase
  const starlightFrame = FRAMES[0]; // Kama Round
  const skyFrame = FRAMES[1]; // Arka Square
  const starlightImg = useMemo(
    () =>
      frameSvgToDataUrl({
        shape: starlightFrame.shape,
        frameHex: starlightFrame.variants[2].frameHex,
        accentHex: starlightFrame.variants[2].accentHex,
        lensType: "standar",
        materialType: "metallic",
      }),
    [starlightFrame]
  );
  const skyImg = useMemo(
    () =>
      frameSvgToDataUrl({
        shape: skyFrame.shape,
        frameHex: skyFrame.variants[0].frameHex,
        accentHex: skyFrame.variants[0].accentHex,
        lensType: "blueray",
        materialType: "glossy",
      }),
    [skyFrame]
  );

  const filteredFrames = useMemo(() => {
    return FRAMES.filter((frame) => {
      if (activeShape !== "all" && frame.shape !== activeShape) return false;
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
  }, [activeShape, activeFaceShape, activeTier]);

  const handleOpenTryOn = (
    frame: EyewearFrame,
    mode: "camera" | "studio" | "3d" = "camera"
  ) => {
    setTryOnFrame(frame);
    setTryOnMode(mode);
    setTryOnOpen(true);
  };

  return (
    <div className="min-h-screen bg-paper text-primary-ink">
      {/* 1. APPLE PROMO RIBBON */}
      <div className="bg-canvas px-4 py-2.5 text-center text-[12px] text-primary-ink sm:text-[13px]">
        <span>
          Cek mata komputerisasi gratis di cabang MIM Bandung &amp; JATOS.{" "}
        </span>
        <a
          href={buildWhatsAppUrl({ branchId: "mim", intent: "booking" })}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center text-link-blue hover:underline"
        >
          Booking via WhatsApp
          <ChevronRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* 2. APPLE FROSTED GLOBAL NAVIGATION BAR */}
      <header className="sticky top-0 z-40 border-b border-hairline/50 bg-faded-surface/85 backdrop-blur-[20px]">
        <div className="mx-auto flex h-13 max-w-[1200px] items-center justify-between px-4 sm:px-8">
          {/* Brand Logo */}
          <a href="#" className="flex items-center gap-2.5">
            <img
              src="/logo-jh-optik.png"
              alt="JH Optik Logo"
              className="h-8 w-8 rounded-lg object-contain"
            />
            <span className="font-apple-display text-[16px] font-semibold tracking-[-0.02em] text-primary-ink">
              JH Optik
            </span>
          </a>

          {/* Center Nav Links */}
          <nav className="hidden items-center gap-7 md:flex">
            {[
              { href: "#tentang-jh", label: "Tentang JH" },
              { href: "#studio-3d", label: "3D Studio" },
              { href: "#katalog", label: "Koleksi" },
              { href: "#panduan-lensa", label: "Lensa" },
              { href: "#cabang", label: "Cabang" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[12px] font-normal text-deep-gray transition-colors hover:text-primary-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Pill CTA & Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenTryOn(featuredFrame, "camera")}
              className="inline-flex items-center gap-1.5 rounded-full bg-electric-blue px-3.5 py-1.5 text-[12px] font-medium text-paper transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Try-On AR</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Buka menu navigasi"
              className="flex h-9 w-9 items-center justify-center rounded-full text-primary-ink hover:bg-cool-wash md:hidden cursor-pointer"
            >
              {menuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {menuOpen && (
          <div className="border-t border-hairline/60 bg-faded-surface px-5 py-5 md:hidden">
            <div className="flex flex-col gap-3.5">
              {[
                { href: "#tentang-jh", label: "Tentang JH Optik" },
                { href: "#studio-3d", label: "3D Interactive Showroom" },
                { href: "#katalog", label: "Koleksi Frame" },
                { href: "#panduan-lensa", label: "Panduan Lensa" },
                { href: "#cabang", label: "Cabang MIM & JATOS" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-[17px] font-medium text-primary-ink"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleOpenTryOn(featuredFrame, "studio");
                }}
                className="mt-2 rounded-full bg-electric-blue px-5 py-3 text-center text-[15px] font-medium text-paper cursor-pointer"
              >
                Buka Virtual Try-On Studio
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 3. APPLE PRODUCT HERO — CATHEDRAL OF WHITE SPACE (#ffffff Paper) */}
      <section className="bg-paper pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            {/* Warm Ember "Baru" + Eyebrow */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-[13px] font-medium text-ember">
                Baru • Virtual Try-On AR &amp; 3D
              </span>
              <p className="text-[17px] font-medium text-primary-ink">
                JH Optik — Kacamata &amp; Softlens Center
              </p>
            </div>

            {/* Oversized Apple Display Headline */}
            <h1 className="font-apple-display mt-3 text-[44px] font-bold leading-[1.05] tracking-[-0.03em] text-primary-ink sm:text-[68px] lg:text-[84px]">
              Presisi di setiap pandangan.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-[1.47] text-mid-gray sm:text-[21px]">
              Solusi penglihatan akurat dengan pilihan frame stylish, harga
              paket jujur, dan pemeriksaan mata profesional yang mudah
              dijangkau.
            </p>

            {/* Primary Electric Blue Pill + Arrow Text Link */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={() => handleOpenTryOn(featuredFrame, "camera")}
                className="inline-flex items-center gap-2 rounded-full bg-electric-blue px-6 py-3 text-[17px] font-normal text-paper transition-opacity hover:opacity-90 cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                Coba Virtual Try-On
              </button>
              <a
                href="#katalog"
                className="inline-flex items-center gap-0.5 text-[17px] text-link-blue hover:underline"
              >
                Lihat koleksi frame
                <ChevronRight className="h-4 w-4" />
              </a>
            </div>

            <p className="mt-4 text-[14px] text-mid-gray sm:text-[15px]">
              Mulai {formatIDR(275000)} sudah termasuk lensa anti-refleksi.
            </p>
          </div>

          {/* Lower 60% Interactive 3D Hero Stage (28px Borderless) */}
          <div className="mt-10 sm:mt-14">
            <Glasses3DViewer
              frame={featuredFrame}
              variant={featuredVariant}
              lensType="bluecromic"
              heightClass="h-[320px] sm:h-[440px] lg:h-[500px]"
              darkBg={false}
            />

            {/* Minimal Apple Dot/Finish Switcher below Hero Visual */}
            <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <div className="flex items-center gap-2.5">
                {FRAMES.slice(0, 4).map((f, idx) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setFeaturedFrameIdx(idx);
                      setFeaturedVariantIdx(0);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                      featuredFrameIdx === idx
                        ? "bg-primary-ink text-paper"
                        : "bg-canvas text-deep-gray hover:bg-cool-wash"
                    }`}
                  >
                    {f.shapeLabel}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleOpenTryOn(featuredFrame, "studio")}
                className="inline-flex items-center gap-0.5 text-[14px] text-link-blue hover:underline cursor-pointer"
              >
                Coba {featuredFrame.name} di Model Demo
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. RUNNING TEXT MARQUEE RIGHT BELOW HERO (COPYRIGHT BY RANNN) */}
      <div
        className="w-full overflow-hidden border-y border-hairline/60 bg-canvas py-3.5"
        aria-label="Copyright Running Text"
      >
        <div className="animate-marquee flex items-center whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {[
                "COPYRIGHT BY RANNN",
                "JH OPTIK — KACAMATA DAN SOFTLENS CENTER",
                "COPYRIGHT BY RANNN",
                "METRO INDAH MALL BANDUNG & JATINANGOR TOWN SQUARE",
                "COPYRIGHT BY RANNN",
                "VIRTUAL TRY-ON AR & 3D INTERACTIVE SHOWROOM",
              ].map((text, idx) => (
                <span
                  key={`${dup}-${idx}`}
                  className="mx-7 flex items-center gap-7 text-[12px] font-medium tracking-[0.04em] text-deep-gray"
                >
                  <span
                    className={
                      text === "COPYRIGHT BY RANNN"
                        ? "rounded-full bg-primary-ink px-3.5 py-1 text-[11px] font-semibold text-paper"
                        : ""
                    }
                  >
                    {text}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-electric-blue" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 5. PENGENALAN JH OPTIK — APPLE FEATURE SHOWCASE BAND (#f5f5f7 Canvas) */}
      <section id="tentang-jh" className="bg-canvas py-20 sm:py-28">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          {/* Left-Aligned Section Header */}
          <div className="max-w-2xl">
            <h2 className="font-apple-display text-[32px] font-semibold leading-[1.12] tracking-[-0.02em] text-primary-ink sm:text-[48px]">
              Kenal lebih dekat dengan JH Optik.
            </h2>
            <p className="mt-4 text-[17px] leading-[1.47] text-mid-gray sm:text-[21px]">
              Lebih modern dan transparan dibandingkan optik mal konvensional.
              Jauh lebih kredibel secara optometri dibanding penjual kacamata
              online biasa.
            </p>
          </div>

          {/* Main Brand Identity Hero Card (28px White Surface, Zero Shadow) */}
          <div className="mt-12 grid grid-cols-1 items-center gap-8 rounded-[28px] bg-paper p-7 sm:p-12 lg:grid-cols-12">
            {/* Official JH Optik Logo Presentation */}
            <div className="flex flex-col items-center justify-center rounded-[24px] bg-canvas p-8 sm:p-10 lg:col-span-5">
              <img
                src="/logo-jh-optik.png"
                alt="JH Moriska — JH Optik Kacamata dan Softlens Center"
                className="h-40 w-40 object-contain sm:h-48 sm:w-48"
              />
              <span className="mt-4 text-[13px] font-medium text-mid-gray">
                JH Moriska • Kacamata &amp; Softlens Center
              </span>
            </div>

            {/* Brand Story & Clinical Pillars */}
            <div className="lg:col-span-7">
              <span className="text-[13px] font-medium text-ember">
                Standar Optometri &amp; Harga Jujur
              </span>
              <h3 className="font-apple-display mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.015em] text-primary-ink sm:text-[38px]">
                Pemeriksaan mata profesional, kini terasa hangat dan transparan.
              </h3>
              <p className="mt-4 text-[16px] leading-[1.55] text-mid-gray sm:text-[17px]">
                Hadir di Metro Indah Mall (MIM) Bandung dan Jatinangor Town
                Square (JATOS), JH Optik melayani pelajar, mahasiswa, pekerja
                kantoran, hingga keluarga dengan paket frame + lensa yang jelas
                sejak awal — tanpa biaya tersembunyi.
              </p>

              {/* 3 Clinical Value Metrics */}
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-[20px] bg-canvas p-4">
                  <Eye className="h-5 w-5 text-primary-ink" />
                  <p className="font-apple-display mt-3 text-[18px] font-semibold text-primary-ink">
                    Cek Mata Gratis
                  </p>
                  <p className="mt-1 text-[13px] text-mid-gray">
                    Refraksi komputerisasi akurat oleh optisien berpengalaman.
                  </p>
                </div>
                <div className="rounded-[20px] bg-canvas p-4">
                  <Sparkles className="h-5 w-5 text-primary-ink" />
                  <p className="font-apple-display mt-3 text-[18px] font-semibold text-primary-ink">
                    30 Menit Selesai
                  </p>
                  <p className="mt-1 text-[13px] text-mid-gray">
                    Lensa Single Vision siap pakai langsung di hari yang sama.
                  </p>
                </div>
                <div className="rounded-[20px] bg-canvas p-4">
                  <ShieldCheck className="h-5 w-5 text-primary-ink" />
                  <p className="font-apple-display mt-3 text-[18px] font-semibold text-primary-ink">
                    Garansi Servis
                  </p>
                  <p className="mt-1 text-[13px] text-mid-gray">
                    Penyetelan frame &amp; cuci ultrasonic gratis seumur hidup.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Apple 2-Column Color Finish Variant Showcase (Starlight & Sky Pastel Cards) */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <button
              type="button"
              onClick={() => handleOpenTryOn(starlightFrame, "camera")}
              className="group flex flex-col items-center justify-between rounded-[28px] bg-starlight p-8 text-center transition-transform duration-300 hover:scale-[1.01] sm:p-10 cursor-pointer"
            >
              <div>
                <span className="text-[12px] font-medium text-deep-gray">
                  Beta-Titanium • 11 Gram
                </span>
                <h3 className="font-apple-display mt-1 text-[28px] font-semibold tracking-[-0.02em] text-primary-ink">
                  {starlightFrame.name}
                </h3>
                <p className="mt-1 text-[15px] text-deep-gray">
                  Mulai {formatIDR(starlightFrame.price)} • Coba Virtual AR ›
                </p>
              </div>
              <img
                src={starlightImg}
                alt={starlightFrame.name}
                className="my-8 max-h-[140px] w-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
            </button>

            <button
              type="button"
              onClick={() => handleOpenTryOn(skyFrame, "camera")}
              className="group flex flex-col items-center justify-between rounded-[28px] bg-sky p-8 text-center transition-transform duration-300 hover:scale-[1.01] sm:p-10 cursor-pointer"
            >
              <div>
                <span className="text-[12px] font-medium text-deep-gray">
                  Cellulose Acetate • Engsel Pegas
                </span>
                <h3 className="font-apple-display mt-1 text-[28px] font-semibold tracking-[-0.02em] text-primary-ink">
                  {skyFrame.name}
                </h3>
                <p className="mt-1 text-[15px] text-deep-gray">
                  Mulai {formatIDR(skyFrame.price)} • Coba Virtual AR ›
                </p>
              </div>
              <img
                src={skyImg}
                alt={skyFrame.name}
                className="my-8 max-h-[140px] w-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          </div>
        </div>
      </section>

      {/* 6. 3D INTERACTIVE SHOWROOM BAND (#ffffff Paper) */}
      <section id="studio-3d" className="bg-paper py-20 sm:py-28">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="font-apple-display text-[32px] font-semibold leading-[1.12] tracking-[-0.02em] text-primary-ink sm:text-[48px]">
              Inspeksi setiap detail. 360 derajat.
            </h2>
            <p className="mt-4 text-[17px] leading-[1.47] text-mid-gray sm:text-[21px]">
              Putar frame dari segala sisi, uji transisi lensa Photochromic di
              bawah sinar UV, lalu coba langsung di wajah Anda.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Glasses3DViewer
                frame={featuredFrame}
                variant={featuredVariant}
                lensType="bluecromic"
                heightClass="h-[320px] sm:h-[420px] lg:h-[480px]"
              />
            </div>

            <div className="flex flex-col justify-between rounded-[28px] bg-canvas p-6 sm:p-7 lg:col-span-4">
              <div>
                <span className="text-[12px] font-medium text-mid-gray">
                  Pilih Siluet ({FRAMES.length} Model)
                </span>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {FRAMES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setFeaturedFrameIdx(idx);
                        setFeaturedVariantIdx(0);
                      }}
                      className={`rounded-[16px] px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors cursor-pointer ${
                        idx === featuredFrameIdx
                          ? "bg-primary-ink text-paper"
                          : "bg-paper text-primary-ink hover:bg-cool-wash"
                      }`}
                    >
                      {item.shapeLabel}
                    </button>
                  ))}
                </div>

                {/* Color Finish Swatches */}
                <div className="mt-6">
                  <div className="mb-2.5 flex items-center justify-between text-[13px]">
                    <span className="text-mid-gray">Finish</span>
                    <span className="font-medium text-primary-ink">
                      {featuredVariant.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {featuredFrame.variants.map((v, vIdx) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setFeaturedVariantIdx(vIdx)}
                        className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                          vIdx === featuredVariantIdx
                            ? "bg-primary-ink text-paper"
                            : "bg-paper text-primary-ink hover:bg-cool-wash"
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-paper/50"
                          style={{ backgroundColor: v.frameHex }}
                        />
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Specs Summary */}
                <div className="mt-6 rounded-[20px] bg-paper p-4 text-[13px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-mid-gray">Dimensi</span>
                    <span className="font-medium text-primary-ink">
                      {featuredFrame.dimensions.lensWidth}-
                      {featuredFrame.dimensions.bridge}-
                      {featuredFrame.dimensions.temple} mm
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mid-gray">Berat</span>
                    <span className="font-medium text-primary-ink">
                      {featuredFrame.dimensions.weightGrams} gram
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mid-gray">Harga Paket</span>
                    <span className="font-medium text-primary-ink">
                      Mulai {formatIDR(featuredFrame.price)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => handleOpenTryOn(featuredFrame, "camera")}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-electric-blue px-5 py-3 text-[15px] font-medium text-paper transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  Coba di Wajah Anda (AR)
                </button>
                <button
                  type="button"
                  onClick={() => setDetailFrame(featuredFrame)}
                  className="inline-flex items-center justify-center gap-0.5 text-[14px] text-link-blue hover:underline cursor-pointer"
                >
                  Lihat spesifikasi &amp; paket lensa
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. KURASI KATALOG BERBASIS BENTUK WAJAH & BUDGET (#f5f5f7 Canvas) */}
      <section id="katalog" className="bg-canvas py-20 sm:py-28">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="font-apple-display text-[32px] font-semibold leading-[1.12] tracking-[-0.02em] text-primary-ink sm:text-[48px]">
              Temukan frame yang dirancang untuk bentuk wajah Anda.
            </h2>
            <p className="mt-4 text-[17px] leading-[1.47] text-mid-gray sm:text-[21px]">
              Setiap harga sudah termasuk frame pilihan dan lensa standar
              anti-refleksi. Saring sesuai bentuk wajah atau budget paket Anda.
            </p>
          </div>

          {/* Silhouette Pill Bar */}
          <div className="no-scrollbar mt-10 flex items-center gap-2 overflow-x-auto pb-1">
            {SHAPE_TABS.map((tab) => {
              const active = activeShape === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveShape(tab.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-primary-ink text-paper"
                      : "bg-paper text-deep-gray hover:bg-cool-wash"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Face Shape & Budget Filter Card */}
          <div className="mt-4 flex flex-col gap-4 rounded-[24px] bg-paper p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[12px] font-medium text-mid-gray">
                Bentuk Wajah:
              </span>
              {FACE_SHAPES.map((fs) => {
                const active = activeFaceShape === fs;
                return (
                  <button
                    key={fs}
                    type="button"
                    onClick={() => setActiveFaceShape(fs)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-electric-blue text-paper"
                        : "bg-canvas text-primary-ink hover:bg-cool-wash"
                    }`}
                  >
                    {fs === "all" ? "Semua" : fs}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[12px] font-medium text-mid-gray">
                Paket:
              </span>
              {PACKAGE_TIERS.map((tier) => {
                const active = activeTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setActiveTier(tier.id)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-primary-ink text-paper"
                        : "bg-canvas text-deep-gray hover:bg-cool-wash"
                    }`}
                  >
                    {tier.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Grid */}
          {filteredFrames.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredFrames.map((frame) => (
                <FrameCard
                  key={frame.id}
                  frame={frame}
                  onTryOn={handleOpenTryOn}
                  onSelectDetail={(f) => setDetailFrame(f)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-[28px] bg-paper p-12 text-center">
              <p className="font-apple-display text-[22px] font-semibold text-primary-ink">
                Tidak ada frame yang cocok dengan filter ini.
              </p>
              <p className="mt-2 text-[15px] text-mid-gray">
                Coba ubah kombinasi bentuk wajah atau kategori paket harga.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveShape("all");
                  setActiveFaceShape("all");
                  setActiveTier("all");
                }}
                className="mt-5 rounded-full bg-electric-blue px-6 py-2.5 text-[14px] font-medium text-paper cursor-pointer"
              >
                Reset semua filter
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 8. PANDUAN LENSA INTERAKTIF (#ffffff Paper) */}
      <LensSimulator />

      {/* 9. STORE LOCATOR — CABANG MIM BANDUNG & JATOS (#f5f5f7 Canvas) */}
      <section id="cabang" className="bg-canvas py-20 sm:py-28">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="font-apple-display text-[32px] font-semibold leading-[1.12] tracking-[-0.02em] text-primary-ink sm:text-[48px]">
              Kunjungi gerai JH Optik terdekat.
            </h2>
            <p className="mt-4 text-[17px] leading-[1.47] text-mid-gray sm:text-[21px]">
              Booking jadwal cek mata gratis via WhatsApp agar Anda langsung
              dilayani tanpa antre saat tiba di mal.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {BRANCHES.map((branch) => (
              <div
                key={branch.id}
                className="flex flex-col justify-between rounded-[28px] bg-paper p-7 sm:p-9"
              >
                <div>
                  <span className="text-[13px] font-medium text-ember">
                    {branch.shortName}
                  </span>
                  <h3 className="font-apple-display mt-2 text-[24px] font-semibold leading-snug tracking-[-0.015em] text-primary-ink">
                    {branch.name}
                  </h3>

                  <div className="mt-4 space-y-2.5 text-[15px] text-mid-gray">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
                      <span>{branch.address}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 shrink-0 text-primary-ink" />
                      <span>{branch.hours}</span>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2 border-t border-hairline/70 pt-5">
                    {branch.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-center gap-2 text-[14px] text-primary-ink"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-electric-blue" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={buildWhatsAppUrl({
                      branchId: branch.id,
                      intent: "booking",
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-electric-blue px-5 py-2.5 text-[14px] font-medium text-paper transition-opacity hover:opacity-90"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Booking Cek Mata WA
                  </a>
                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[14px] text-link-blue hover:underline"
                  >
                    Buka Google Maps
                    <ChevronRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. APPLE FOOTER LEGAL BLOCK (#f5f5f7 Canvas) */}
      <footer className="border-t border-hairline bg-canvas py-12 text-[12px] leading-[1.45] text-mid-gray">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-hairline pb-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-jh-optik.png"
                  alt="JH Optik Logo"
                  className="h-9 w-9 rounded-lg object-contain"
                />
                <div>
                  <span className="font-apple-display block text-[15px] font-semibold text-primary-ink">
                    JH Optik (JH Moriska)
                  </span>
                  <span className="text-[11px] text-mid-gray">
                    Kacamata dan Softlens Center
                  </span>
                </div>
              </div>
              <p className="mt-3 max-w-sm text-[12px] text-mid-gray">
                Solusi penglihatan akurat dengan pilihan frame stylish, harga
                jujur, dan pemeriksaan mata profesional di Bandung &amp;
                Jatinangor.
              </p>
            </div>

            <div className="md:col-span-3">
              <span className="block font-semibold text-primary-ink">
                Fitur Interaktif
              </span>
              <ul className="mt-2.5 space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
                    className="text-link-blue hover:underline cursor-pointer"
                  >
                    Virtual Try-On Kamera AR
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleOpenTryOn(FRAMES[0], "studio")}
                    className="text-link-blue hover:underline cursor-pointer"
                  >
                    Mode Studio Demo
                  </button>
                </li>
                <li>
                  <a href="#studio-3d" className="hover:text-primary-ink">
                    3D Eyewear Viewer 360°
                  </a>
                </li>
                <li>
                  <a href="#panduan-lensa" className="hover:text-primary-ink">
                    Simulasi Lensa Interaktif
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <span className="block font-semibold text-primary-ink">
                Cabang Operasional
              </span>
              <ul className="mt-2.5 space-y-2">
                <li>Metro Indah Mall (MIM) — Lantai GF Blok A-18, Bandung</li>
                <li>
                  Jatinangor Town Square (JATOS) — Lantai LG Blok B-09, Sumedang
                </li>
                <li>Buka Setiap Hari: 10.00 – 21.00 WIB</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-2 sm:flex-row">
            <span>
              Copyright © 2026 JH OPTIK (JH Moriska). Seluruh hak cipta
              dilindungi.
            </span>
            <span className="font-medium text-primary-ink">
              COPYRIGHT BY RANNN • Prototype Ready for Vercel
            </span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <VirtualTryOnModal
        isOpen={tryOnOpen}
        initialFrame={tryOnFrame}
        initialMode={tryOnMode}
        onClose={() => setTryOnOpen(false)}
      />

      <ProductDetailModal
        frame={detailFrame}
        onClose={() => setDetailFrame(null)}
        onOpenTryOn={handleOpenTryOn}
      />
    </div>
  );
}
