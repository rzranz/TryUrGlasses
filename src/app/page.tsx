"use client";

import React, { useMemo, useState } from "react";
import {
  Menu,
  X,
  Camera,
  Box,
  MapPin,
  Clock,
  MessageCircle,
  Eye,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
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
import Glasses3DViewer from "@/components/viewer/Glasses3DViewer";
import FrameCard from "@/components/catalog/FrameCard";
import ProductDetailModal from "@/components/catalog/ProductDetailModal";
import LensSimulator from "@/components/catalog/LensSimulator";
import VirtualTryOnModal from "@/components/try-on/VirtualTryOnModal";

const SHAPE_TABS: { id: "all" | FrameShape; label: string }[] = [
  { id: "all", label: "SEMUA" },
  { id: "round", label: "ROUND" },
  { id: "square", label: "SQUARE" },
  { id: "cat-eye", label: "CAT-EYE" },
  { id: "aviator", label: "AVIATOR" },
  { id: "geometric", label: "GEOMETRIC" },
  { id: "clip-on", label: "CLIP-ON" },
  { id: "browline", label: "BROWLINE" },
  { id: "oval", label: "OVAL" },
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
  { id: "pelajar", label: "Paket Pelajar (<350rb)" },
  { id: "daily", label: "Daily Work (350–450rb)" },
  { id: "executive", label: "Executive / Progressive" },
];

export default function HomePage() {
  // Navigation Drawer
  const [menuOpen, setMenuOpen] = useState(false);

  // Featured Interactive 3D Showcase State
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
    <div className="min-h-screen bg-pure-white text-carbon-ink">
      {/* 1. MINIMAL SWISS NAVIGATION HEADER (DESIGN.md) */}
      <header className="sticky top-0 z-40 border-b border-silver-mist bg-pure-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 sm:px-8">
          {/* Left: Hamburger Menu */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Buka menu navigasi"
              className="flex h-9 w-9 items-center justify-center rounded-[3px] text-carbon-ink hover:bg-bone cursor-pointer"
            >
              {menuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <nav className="hidden items-center gap-6 md:flex">
              <a
                href="#katalog"
                className="font-label text-[12px] text-carbon-ink hover:text-signal-teal transition-colors"
              >
                KATALOG
              </a>
              <a
                href="#studio-3d"
                className="font-label text-[12px] text-carbon-ink hover:text-signal-teal transition-colors"
              >
                3D SHOWROOM
              </a>
              <a
                href="#panduan-lensa"
                className="font-label text-[12px] text-carbon-ink hover:text-signal-teal transition-colors"
              >
                LENSA
              </a>
              <a
                href="#cabang"
                className="font-label text-[12px] text-carbon-ink hover:text-signal-teal transition-colors"
              >
                CABANG
              </a>
            </nav>
          </div>

          {/* Center: Wordmark */}
          <a
            href="#"
            className="font-display text-[20px] tracking-[0.14em] text-carbon-ink"
          >
            JH OPTIK
          </a>

          {/* Right: Direct Try-On Trigger */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenTryOn(featuredFrame, "camera")}
              className="font-label flex items-center gap-1.5 rounded-[3px] border border-carbon-ink bg-pure-white px-3.5 py-2 text-[11px] text-carbon-ink transition-colors hover:border-signal-teal hover:bg-signal-teal cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">TRY-ON AR</span>
            </button>
          </div>
        </div>

        {/* Slide-down Mobile / Quick Navigation Drawer */}
        {menuOpen && (
          <div className="border-t border-carbon-ink bg-pure-white px-5 py-6 sm:px-8">
            <div className="mx-auto flex max-w-[1200px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:gap-8">
                <a
                  href="#studio-3d"
                  onClick={() => setMenuOpen(false)}
                  className="font-label text-[13px] text-carbon-ink hover:text-signal-teal"
                >
                  3D INTERAKTIF SHOWROOM
                </a>
                <a
                  href="#katalog"
                  onClick={() => setMenuOpen(false)}
                  className="font-label text-[13px] text-carbon-ink hover:text-signal-teal"
                >
                  KURASI KATALOG FRAME
                </a>
                <a
                  href="#panduan-lensa"
                  onClick={() => setMenuOpen(false)}
                  className="font-label text-[13px] text-carbon-ink hover:text-signal-teal"
                >
                  SIMULASI LENSA
                </a>
                <a
                  href="#layanan"
                  onClick={() => setMenuOpen(false)}
                  className="font-label text-[13px] text-carbon-ink hover:text-signal-teal"
                >
                  CEK MATA & GARANSI
                </a>
                <a
                  href="#cabang"
                  onClick={() => setMenuOpen(false)}
                  className="font-label text-[13px] text-carbon-ink hover:text-signal-teal"
                >
                  CABANG MIM & JATOS
                </a>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleOpenTryOn(featuredFrame, "studio");
                }}
                className="font-label self-start rounded-[3px] bg-signal-teal px-4 py-2 text-[12px] text-carbon-ink cursor-pointer"
              >
                BUKA VIRTUAL TRY-ON STUDIO
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. FULL-BLEED DARK HERO SECTION (DESIGN.md: Carbon Ink + Organic Signal Teal Blobs) */}
      <section className="relative overflow-hidden bg-carbon-ink text-pure-white">
        {/* Organic Signal Teal Blobs (Low Opacity, Editorial) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 800"
          className="pointer-events-none absolute -top-32 -right-32 h-[560px] w-[560px] opacity-25"
        >
          <path
            fill="#1dd8e1"
            d="M428.5,82.5C551.8,113.4,655.3,205.8,691.4,327.6C727.5,449.4,696.2,600.6,599.2,676.9C502.2,753.2,339.5,754.6,218.8,684.8C98.1,615,19.4,474,45.6,348.7C71.8,223.4,202.9,113.8,317.6,79.9C355.5,68.7,392.4,73.4,428.5,82.5Z"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none absolute -bottom-40 -left-24 h-[380px] w-[380px] opacity-15"
        >
          <path
            fill="#1dd8e1"
            d="M324.2,64.8C419.6,92.1,506.3,167.2,528.4,264.9C550.5,362.6,508,482.9,418.7,534.2C329.4,585.5,193.3,567.8,115.6,488.3C37.9,408.8,18.6,267.5,67.8,171.2C117,74.9,228.8,37.5,324.2,64.8Z"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-[1200px] px-4 py-12 sm:px-8 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copywriting */}
            <div className="lg:col-span-6">
              <p className="font-label text-[11px] sm:text-[12px] text-signal-teal">
                JH OPTIK • MIM BANDUNG & JATINANGOR TOWN SQUARE
              </p>
              <h1 className="font-display mt-3.5 text-[30px] leading-[1.18] text-pure-white sm:text-[46px] lg:text-[56px]">
                PENGENALAN FRAME PRESISI & VIRTUAL TRY-ON
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-[1.6] text-silver-mist sm:mt-5 sm:text-[16px]">
                Solusi penglihatan akurat dengan pilihan frame stylish, harga
                paket jujur mulai Rp 275.000 termasuk lensa, serta pemeriksaan
                mata profesional. Coba kecocokan frame langsung di wajah Anda
                lewat AR & 3D interaktif.
              </p>

              {/* Hero CTAs (DESIGN.md: Filled Signal Teal + Ghost White) */}
              <div className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                <button
                  type="button"
                  onClick={() => handleOpenTryOn(featuredFrame, "camera")}
                  className="flex items-center justify-center gap-2 rounded-[3px] bg-signal-teal px-6 py-3.5 text-[14px] font-medium text-carbon-ink transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  Coba Virtual Try-On Sekarang
                </button>
                <a
                  href="#katalog"
                  className="font-label rounded-[3px] border border-pure-white px-6 py-3.5 text-center text-[12px] text-pure-white transition-colors hover:border-signal-teal hover:text-signal-teal"
                >
                  LIHAT KATALOG FRAME
                </a>
              </div>

              {/* Trust Strip */}
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-slate-veil pt-5 sm:mt-10 sm:gap-4 sm:pt-6">
                <div>
                  <span className="font-display block text-[18px] sm:text-[22px] text-pure-white">
                    GRATIS
                  </span>
                  <span className="text-[11px] sm:text-[12px] text-silver-mist">
                    Cek Mata Komputerisasi
                  </span>
                </div>
                <div>
                  <span className="font-display block text-[18px] sm:text-[22px] text-signal-teal">
                    30 MNT
                  </span>
                  <span className="text-[11px] sm:text-[12px] text-silver-mist">
                    Single Vision Siap Pakai
                  </span>
                </div>
                <div>
                  <span className="font-display block text-[18px] sm:text-[22px] text-pure-white">
                    275RB
                  </span>
                  <span className="text-[11px] sm:text-[12px] text-silver-mist">
                    Paket Frame + Lensa
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Live Interactive 3D Hero Stage */}
            <div className="lg:col-span-6">
              <Glasses3DViewer
                frame={featuredFrame}
                variant={featuredVariant}
                lensType="bluecromic"
                heightClass="h-[300px] sm:h-[380px] lg:h-[410px]"
                darkBg={true}
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-silver-mist">
                <span>
                  Sedang tampil:{" "}
                  <strong className="font-medium text-pure-white">
                    {featuredFrame.name}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenTryOn(featuredFrame, "studio")}
                  className="font-label text-[11px] text-signal-teal hover:underline cursor-pointer"
                >
                  COBA DI MODEL DEMO →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. RUNNING TEXT MARQUEE RIGHT BELOW HERO SECTION (COPYRIGHT BY RANNN) */}
      <div
        className="w-full overflow-hidden border-y border-carbon-ink bg-bone py-3.5"
        aria-label="Copyright Running Text"
      >
        <div className="animate-marquee flex items-center whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {[
                "COPYRIGHT BY RANNN",
                "JH OPTIK VIRTUAL TRY-ON & 3D INTERACTIVE SHOWROOM",
                "COPYRIGHT BY RANNN",
                "METRO INDAH MALL BANDUNG & JATINANGOR TOWN SQUARE",
                "COPYRIGHT BY RANNN",
                "MEDIAPIPE AR FACE TRACKING • THREE.JS 360° VIEWER",
              ].map((text, idx) => (
                <span
                  key={`${dup}-${idx}`}
                  className="font-label mx-8 flex items-center gap-8 text-[12px] text-carbon-ink"
                >
                  <span
                    className={
                      text === "COPYRIGHT BY RANNN"
                        ? "rounded-[3px] bg-carbon-ink px-2.5 py-0.5 text-signal-teal"
                        : ""
                    }
                  >
                    {text}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-signal-teal" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 4. DEDICATED INTERACTIVE 3D SHOWROOM SECTION */}
      <section id="studio-3d" className="bg-pure-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-label text-[12px] text-graphite-tag">
              INSPEKSI DETAIL 360°
            </p>
            <h2 className="font-display mt-2 text-[26px] leading-[1.25] text-carbon-ink sm:text-[38px] lg:text-[42px]">
              3D INTERACTIVE SHOWROOM
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-slate-veil">
              Putar frame dari segala sudut, uji perubahan warna lensa
              Photochromic di bawah sinar UV, dan beralih langsung ke kamera AR
              Virtual Try-On.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-12">
            {/* 3D Canvas */}
            <div className="lg:col-span-8">
              <Glasses3DViewer
                frame={featuredFrame}
                variant={featuredVariant}
                lensType="bluecromic"
                heightClass="h-[300px] sm:h-[400px] lg:h-[460px]"
              />
            </div>

            {/* Selector Sidebar */}
            <div className="flex flex-col justify-between rounded-[3px] border border-carbon-ink bg-pure-white p-6 lg:col-span-4">
              <div>
                <span className="font-label text-[11px] text-graphite-tag">
                  PILIH MODEL 3D ({FRAMES.length} SILUET)
                </span>

                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {FRAMES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setFeaturedFrameIdx(idx);
                        setFeaturedVariantIdx(0);
                      }}
                      className={`rounded-[3px] border px-2.5 py-2 text-left text-[12px] transition-colors cursor-pointer ${
                        idx === featuredFrameIdx
                          ? "border-signal-teal bg-bone font-medium text-carbon-ink"
                          : "border-silver-mist bg-pure-white text-slate-veil hover:border-carbon-ink"
                      }`}
                    >
                      <span className="font-label block text-[10px] text-graphite-tag">
                        {item.sku}
                      </span>
                      {item.shapeLabel}
                    </button>
                  ))}
                </div>

                {/* Variant Swatches */}
                <div className="mt-5 border-t border-silver-mist pt-4">
                  <div className="mb-2 flex items-center justify-between text-[12px]">
                    <span className="font-label text-[11px] text-graphite-tag">
                      WARNA FRAME
                    </span>
                    <span className="font-medium text-carbon-ink">
                      {featuredVariant.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {featuredFrame.variants.map((v, vIdx) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setFeaturedVariantIdx(vIdx)}
                        className={`flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1.5 text-[12px] cursor-pointer ${
                          vIdx === featuredVariantIdx
                            ? "border-signal-teal bg-bone text-carbon-ink"
                            : "border-silver-mist bg-pure-white text-slate-veil"
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-[3px] border border-carbon-ink/30"
                          style={{ backgroundColor: v.frameHex }}
                        />
                        <span>{v.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Specs */}
                <div className="mt-5 rounded-[3px] bg-bone p-3.5 text-[13px]">
                  <div className="flex justify-between">
                    <span className="text-slate-veil">Dimensi</span>
                    <span className="font-medium text-carbon-ink">
                      {featuredFrame.dimensions.lensWidth}-
                      {featuredFrame.dimensions.bridge}-
                      {featuredFrame.dimensions.temple} mm
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span className="text-slate-veil">Berat Frame</span>
                    <span className="font-medium text-carbon-ink">
                      {featuredFrame.dimensions.weightGrams} gram
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span className="text-slate-veil">Mulai Paket</span>
                    <span className="font-medium text-carbon-ink">
                      {formatIDR(featuredFrame.price)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <button
                  type="button"
                  onClick={() => handleOpenTryOn(featuredFrame, "camera")}
                  className="flex w-full items-center justify-center gap-2 rounded-[3px] bg-signal-teal px-4 py-3 text-[13px] font-medium text-carbon-ink transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  Coba Frame Ini di Wajah (AR)
                </button>
                <button
                  type="button"
                  onClick={() => setDetailFrame(featuredFrame)}
                  className="flex w-full items-center justify-center gap-2 rounded-[3px] border border-carbon-ink bg-pure-white px-4 py-2.5 text-[13px] font-medium text-carbon-ink transition-colors hover:bg-bone cursor-pointer"
                >
                  Lihat Spesifikasi & Paket Lensa
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. KURASI KATALOG BERBASIS BENTUK WAJAH, SILUET & BUDGET */}
      <section
        id="katalog"
        className="border-t border-silver-mist bg-pure-white py-20"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-label text-[12px] text-graphite-tag">
              KURASI BENTUK WAJAH & BUDGET
            </p>
            <h2 className="font-display mt-2 text-[32px] leading-[1.25] text-carbon-ink sm:text-[42px]">
              KOLEKSI FRAME JH OPTIK
            </h2>
            <p className="mt-3 text-[16px] text-slate-veil">
              Setiap harga sudah termasuk frame pilihan dan lensa standar
              anti-refleksi. Saring berdasarkan bentuk wajah Anda untuk
              rekomendasi paling proporsional.
            </p>
          </div>

          {/* Collection Tab Bar (DESIGN.md: uppercase Cabin, 2px Signal Teal active underline) */}
          <div className="mt-10 flex items-center justify-start gap-6 overflow-x-auto border-b border-silver-mist pb-3 sm:justify-center">
            {SHAPE_TABS.map((tab) => {
              const active = activeShape === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveShape(tab.id)}
                  className={`font-label relative shrink-0 pb-2 text-[12px] transition-colors cursor-pointer ${
                    active
                      ? "text-carbon-ink after:absolute after:right-0 after:bottom-[-13px] after:left-0 after:h-[2px] after:bg-signal-teal"
                      : "text-graphite-tag hover:text-carbon-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Face Shape & Budget Filter Row */}
          <div className="mt-6 flex flex-col gap-4 rounded-[3px] border border-silver-mist bg-bone p-4 md:flex-row md:items-center md:justify-between">
            {/* Face Shape Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label mr-1 text-[11px] text-graphite-tag">
                BENTUK WAJAH:
              </span>
              {FACE_SHAPES.map((fs) => {
                const active = activeFaceShape === fs;
                return (
                  <button
                    key={fs}
                    type="button"
                    onClick={() => setActiveFaceShape(fs)}
                    className={`font-label rounded-[3px] border px-3 py-1.5 text-[11px] transition-colors cursor-pointer ${
                      active
                        ? "border-signal-teal bg-signal-teal text-carbon-ink"
                        : "border-silver-mist bg-pure-white text-carbon-ink hover:border-carbon-ink"
                    }`}
                  >
                    {fs === "all" ? "SEMUA" : fs}
                  </button>
                );
              })}
            </div>

            {/* Budget Tier Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label mr-1 text-[11px] text-graphite-tag">
                PAKET:
              </span>
              {PACKAGE_TIERS.map((tier) => {
                const active = activeTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setActiveTier(tier.id)}
                    className={`rounded-[3px] border px-3 py-1.5 text-[12px] transition-colors cursor-pointer ${
                      active
                        ? "border-carbon-ink bg-carbon-ink text-pure-white"
                        : "border-silver-mist bg-pure-white text-slate-veil hover:border-carbon-ink"
                    }`}
                  >
                    {tier.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Grid (4-col desktop, 2-col tablet, 1-col mobile) */}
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
            <div className="mt-10 rounded-[3px] border border-silver-mist bg-bone p-10 text-center">
              <p className="font-display text-[20px] text-carbon-ink">
                TIDAK ADA FRAME YANG COCOK DENGAN FILTER INI
              </p>
              <p className="mt-2 text-[14px] text-slate-veil">
                Coba ubah kombinasi bentuk wajah atau kategori paket harga.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveShape("all");
                  setActiveFaceShape("all");
                  setActiveTier("all");
                }}
                className="font-label mt-4 rounded-[3px] bg-signal-teal px-5 py-2.5 text-[12px] text-carbon-ink cursor-pointer"
              >
                RESET SEMUA FILTER
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 6. PANDUAN LENSA INTERAKTIF */}
      <LensSimulator />

      {/* 7. LAYANAN PEMERIKSAAN MATA & GARANSI KLINIS */}
      <section id="layanan" className="bg-pure-white py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-label text-[12px] text-graphite-tag">
              KREDIBILITAS KLINIS & LAYANAN PURNA JUAL
            </p>
            <h2 className="font-display mt-2 text-[32px] leading-[1.25] text-carbon-ink sm:text-[42px]">
              STANDAR PEMERIKSAAN JH OPTIK
            </h2>
            <p className="mt-3 text-[16px] text-slate-veil">
              Lebih modern dan transparan dibandingkan optik mal konvensional,
              sekaligus jauh lebih akurat secara optometri dibanding toko online
              biasa.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Eye,
                eyebrow: "OPTOMETRI AKURAT",
                title: "Cek Mata Gratis",
                desc: "Pemeriksaan refraksi komputerisasi & subjektif oleh Refraksionis Optisien berpengalaman tanpa syarat pembelian.",
              },
              {
                icon: ShieldCheck,
                eyebrow: "GARANSI SERVIS",
                title: "Penyetelan Seumur Hidup",
                desc: "Gratis penyetelan frame miring, ganti nosepad standar, dan pembersihan lensa ultrasonic kapan saja di seluruh cabang.",
              },
              {
                icon: Sparkles,
                eyebrow: "HARGA JUJUR",
                title: "Paket Transparan",
                desc: "Tidak ada biaya tersembunyi. Tersedia Paket Pelajar, Daily Work, hingga Executive dengan rincian upgrade lensa terbuka.",
              },
              {
                icon: Box,
                eyebrow: "TEKNOLOGI LOKAL",
                title: "Coba Online, Pas di Toko",
                desc: "Simpan hasil Virtual Try-On & 3D dari rumah, lalu datang ke cabang MIM atau JATOS untuk fitting fisik & proses cepat 30 menit.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col justify-between rounded-[3px] border border-carbon-ink bg-pure-white p-6"
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-silver-mist bg-bone">
                      <Icon className="h-5 w-5 text-carbon-ink" />
                    </div>
                    <span className="font-label mt-5 block text-[11px] text-graphite-tag">
                      {item.eyebrow}
                    </span>
                    <h3 className="font-display mt-1 text-[20px] leading-snug text-carbon-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-slate-veil">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. STORE LOCATOR & KONTAK CABANG (MIM BANDUNG & JATOS) */}
      <section
        id="cabang"
        className="border-t border-silver-mist bg-bone py-20"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-label text-[12px] text-graphite-tag">
              KUNJUNGI GERAI FISIK KAMI
            </p>
            <h2 className="font-display mt-2 text-[32px] leading-[1.25] text-carbon-ink sm:text-[42px]">
              LOKASI CABANG JH OPTIK
            </h2>
            <p className="mt-3 text-[16px] text-slate-veil">
              Booking jadwal cek mata gratis via WhatsApp agar Anda langsung
              dilayani tanpa antre saat tiba di mal.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {BRANCHES.map((branch) => (
              <div
                key={branch.id}
                className="flex flex-col justify-between rounded-[3px] border border-carbon-ink bg-pure-white p-7"
              >
                <div>
                  <span className="font-label rounded-[3px] bg-bone px-2.5 py-1 text-[11px] text-carbon-ink">
                    {branch.shortName}
                  </span>
                  <h3 className="font-display mt-3 text-[23px] leading-snug text-carbon-ink">
                    {branch.name}
                  </h3>

                  <div className="mt-4 space-y-2.5 text-[14px] text-slate-veil">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-carbon-ink" />
                      <span>{branch.address}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 shrink-0 text-carbon-ink" />
                      <span>{branch.hours}</span>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-1.5 border-t border-silver-mist pt-4">
                    {branch.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-center gap-2 text-[13px] text-carbon-ink"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-signal-teal" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href={buildWhatsAppUrl({
                      branchId: branch.id,
                      intent: "booking",
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-[3px] bg-signal-teal px-4 py-3 text-[13px] font-medium text-carbon-ink transition-opacity hover:opacity-90"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Booking Cek Mata WA
                  </a>
                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-[3px] border border-carbon-ink bg-pure-white px-4 py-3 text-[13px] font-medium text-carbon-ink transition-colors hover:bg-bone"
                  >
                    <span>Buka Google Maps</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FOOTER (DESIGN.md: Footer Ash #efefef) */}
      <footer className="border-t border-silver-mist bg-footer-ash py-14 text-carbon-ink">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <span className="font-display text-[22px] tracking-[0.14em] text-carbon-ink">
                JH OPTIK
              </span>
              <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-slate-veil">
                Solusi penglihatan akurat dengan pilihan frame stylish, harga
                jujur, dan pemeriksaan mata profesional di Bandung & Jatinangor.
              </p>
            </div>
            <div className="md:col-span-3">
              <span className="font-label block text-[11px] text-graphite-tag">
                FITUR INTERAKTIF
              </span>
              <ul className="mt-3 space-y-2 text-[14px] text-slate-veil">
                <li>
                  <button
                    type="button"
                    onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
                    className="hover:text-carbon-ink cursor-pointer"
                  >
                    Virtual Try-On Kamera AR
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleOpenTryOn(FRAMES[0], "studio")}
                    className="hover:text-carbon-ink cursor-pointer"
                  >
                    Mode Studio Demo
                  </button>
                </li>
                <li>
                  <a href="#studio-3d" className="hover:text-carbon-ink">
                    3D Eyewear Viewer 360°
                  </a>
                </li>
                <li>
                  <a href="#panduan-lensa" className="hover:text-carbon-ink">
                    Simulasi Lensa Interaktif
                  </a>
                </li>
              </ul>
            </div>
            <div className="md:col-span-4">
              <span className="font-label block text-[11px] text-graphite-tag">
                CABANG OPERASIONAL
              </span>
              <ul className="mt-3 space-y-2 text-[14px] text-slate-veil">
                <li>Metro Indah Mall (MIM) — Lantai GF Blok A-18, Bandung</li>
                <li>
                  Jatinangor Town Square (JATOS) — Lantai LG Blok B-09, Sumedang
                </li>
                <li>Buka Setiap Hari: 10.00 – 21.00 WIB</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-silver-mist pt-6 text-[12px] text-graphite-tag sm:flex-row">
            <span>© 2026 JH OPTIK. Seluruh hak cipta dilindungi.</span>
            <span className="font-label text-[11px] text-carbon-ink">
              COPYRIGHT BY RANNN • PROTOTYPE READY FOR VERCEL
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
