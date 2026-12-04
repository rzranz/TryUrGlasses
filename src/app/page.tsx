"use client";

import React, { useMemo, useState } from "react";
import { Menu, X, Camera, MapPin, Clock, MessageCircle } from "lucide-react";
import {
  BRANCHES,
  FRAMES,
  buildWhatsAppUrl,
  formatIDR,
  type EyewearFrame,
  type FaceShape,
  type PackageTier,
} from "@/data/frames";
import FrameCard from "@/components/catalog/FrameCard";
import ProductDetailModal from "@/components/catalog/ProductDetailModal";
import LensSimulator from "@/components/catalog/LensSimulator";
import VirtualTryOnModal from "@/components/try-on/VirtualTryOnModal";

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

  // Modals
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const [tryOnFrame, setTryOnFrame] = useState<EyewearFrame>(FRAMES[0]);
  const [tryOnMode, setTryOnMode] = useState<"camera" | "3d">("camera");
  const [detailFrame, setDetailFrame] = useState<EyewearFrame | null>(null);

  const filteredFrames = useMemo(() => {
    return FRAMES.filter((frame) => {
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

  const handleOpenTryOn = (
    frame: EyewearFrame,
    mode: "camera" | "3d" = "camera"
  ) => {
    setTryOnFrame(frame);
    setTryOnMode(mode);
    setTryOnOpen(true);
  };

  return (
    <div className="min-h-screen bg-paper text-primary-ink">
      {/* Top Announcement Bar */}
      <div className="bg-primary-ink px-4 py-2 text-center text-[12px] text-paper">
        <span>
          Pemeriksaan mata komputerisasi gratis di cabang MIM Bandung dan JATOS.{" "}
        </span>
        <a
          href={buildWhatsAppUrl({ branchId: "mim", intent: "booking" })}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 hover:opacity-85"
        >
          Booking jadwal via WhatsApp
        </a>
      </div>

      {/* Editorial Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-paper">
        <div className="mx-auto flex h-[64px] max-w-[1200px] items-center justify-between px-4 sm:px-8">
          <a href="#" className="flex items-center gap-2.5">
            <img
              src="/logo-jh-optik.png"
              alt="Logo JH Optik"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
            <div className="leading-tight">
              <span className="font-apple-display block text-[16px] font-semibold tracking-[-0.01em] text-primary-ink">
                JH Optik
              </span>
              <span className="hidden text-[11px] text-mid-gray sm:block">
                Kacamata &amp; Softlens Center
              </span>
            </div>
          </a>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-8 md:flex">
            <a
              href="#katalog"
              className="text-[14px] text-deep-gray transition-colors hover:text-primary-ink"
            >
              Koleksi
            </a>
            <a
              href="#tentang-jh"
              className="text-[14px] text-deep-gray transition-colors hover:text-primary-ink"
            >
              Tentang JH Optik
            </a>
            <a
              href="#panduan-lensa"
              className="text-[14px] text-deep-gray transition-colors hover:text-primary-ink"
            >
              Panduan Lensa
            </a>
            <a
              href="#cabang"
              className="text-[14px] text-deep-gray transition-colors hover:text-primary-ink"
            >
              Gerai
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-primary-ink px-4 py-2 text-[13px] font-medium text-paper transition-opacity hover:opacity-90"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Coba Virtual</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-full text-primary-ink hover:bg-canvas md:hidden"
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
            className="border-t border-hairline bg-paper px-5 py-5 md:hidden"
          >
            <div className="flex flex-col gap-3">
              <a
                href="#katalog"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[16px] font-medium text-primary-ink"
              >
                Koleksi Frame
              </a>
              <a
                href="#tentang-jh"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[16px] font-medium text-primary-ink"
              >
                Tentang JH Optik
              </a>
              <a
                href="#panduan-lensa"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[16px] font-medium text-primary-ink"
              >
                Panduan Lensa
              </a>
              <a
                href="#cabang"
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-[16px] font-medium text-primary-ink"
              >
                Gerai MIM &amp; JATOS
              </a>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* 1. SATURDAYS-INSPIRED EDITORIAL CAMPAIGN HERO */}
        <section className="relative overflow-hidden bg-canvas">
          <div className="relative mx-auto max-w-[1440px]">
            <div className="relative min-h-[520px] w-full sm:min-h-[600px] lg:min-h-[660px]">
              {/* Real Editorial Campaign Photography */}
              <img
                src="/images/hero-editorial.jpg"
                alt="Koleksi kacamata JH Optik dipakai dalam pencahayaan studio natural"
                width={1600}
                height={900}
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover object-[72%_center] sm:object-right"
              />

              {/* Subtle Left Contrast Scrim ensuring WCAG AA legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-paper/95 via-paper/80 to-transparent sm:via-paper/65 lg:w-[66%]"
              />

              {/* Editorial Copywriting Overlay */}
              <div className="relative z-10 mx-auto flex min-h-[520px] max-w-[1200px] items-center px-5 py-14 sm:min-h-[600px] sm:px-8 lg:min-h-[660px]">
                <div className="max-w-xl">
                  <p className="text-[13px] font-medium tracking-[0.04em] text-deep-gray uppercase">
                    JH Optik • Bandung &amp; Jatinangor
                  </p>
                  <h1 className="font-apple-display mt-3 text-[38px] font-semibold leading-[1.08] tracking-[-0.03em] text-primary-ink sm:text-[54px] lg:text-[64px]">
                    Kacamata presisi untuk setiap bentuk wajah.
                  </h1>
                  <p className="mt-5 max-w-md text-[16px] leading-[1.55] text-deep-gray sm:text-[18px]">
                    Frame ringan berdesain Asian Fit dengan harga paket jujur
                    mulai {formatIDR(295000)} sudah termasuk lensa anti-refleksi
                    dan cek mata gratis di gerai.
                  </p>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => handleOpenTryOn(FRAMES[0], "camera")}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary-ink px-7 py-3 text-[15px] font-medium text-paper transition-opacity hover:opacity-90"
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      Coba Virtual Try-On
                    </button>
                    <a
                      href="#katalog"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-primary-ink bg-paper/80 px-7 py-3 text-[15px] font-medium text-primary-ink transition-colors hover:bg-paper"
                    >
                      Lihat Koleksi Frame
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. RUNNING TEXT MARQUEE BELOW HERO (COPYRIGHT BY RANNN) */}
        <div
          className="w-full overflow-hidden border-y border-hairline bg-paper py-3.5"
          aria-label="Informasi Hak Cipta Prototype"
        >
          <div className="animate-marquee flex items-center whitespace-nowrap">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center">
                {[
                  "COPYRIGHT BY RANNN",
                  "JH OPTIK (JH MORISKA) KACAMATA DAN SOFTLENS CENTER",
                  "COPYRIGHT BY RANNN",
                  "METRO INDAH MALL BANDUNG & JATINANGOR TOWN SQUARE",
                  "COPYRIGHT BY RANNN",
                  "VIRTUAL TRY-ON KALIBRASI MILIMETER ASLI",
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

        {/* 3. CURATED EYEWEAR CATALOG (REAL STUDIO PACKSHOTS) */}
        <section id="katalog" className="bg-paper py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <h2 className="font-apple-display text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-primary-ink sm:text-[40px]">
                  Koleksi Frame Pilihan
                </h2>
                <p className="mt-3 text-[16px] leading-relaxed text-mid-gray">
                  Setiap model memiliki ukuran milimeter tetap yang langsung
                  menyesuaikan proporsi wajah Anda saat dicoba di Virtual
                  Try-On. Klik Detail &amp; 3D untuk inspeksi 360 derajat.
                </p>
              </div>

              {/* Clean Filter Controls */}
              <div className="flex flex-col gap-3 sm:items-end">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[12px] text-mid-gray">
                    Bentuk Wajah:
                  </span>
                  {FACE_SHAPES.map((fs) => (
                    <button
                      key={fs}
                      type="button"
                      onClick={() => setActiveFaceShape(fs)}
                      className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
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
                      className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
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

            {filteredFrames.length > 0 ? (
              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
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
              <div className="mt-10 rounded-[16px] bg-canvas p-12 text-center">
                <p className="font-apple-display text-[20px] font-semibold text-primary-ink">
                  Belum ada frame untuk kombinasi filter ini
                </p>
                <p className="mt-2 text-[14px] text-mid-gray">
                  Coba ubah pilihan bentuk wajah atau paket harga.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFaceShape("all");
                    setActiveTier("all");
                  }}
                  className="mt-5 min-h-[44px] rounded-full bg-primary-ink px-6 py-2.5 text-[14px] font-medium text-paper"
                >
                  Tampilkan Semua Frame
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 4. EDITORIAL BRAND STORY (ASYMMETRIC SPLIT WITH BOUTIQUE PHOTO + JH LOGO) */}
        <section id="tentang-jh" className="bg-canvas py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Left: Real Architectural Optical Boutique Photography */}
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[16px] bg-paper">
                  <img
                    src="/images/boutique-editorial.jpg"
                    alt="Interior gerai optik modern JH Optik dengan pencahayaan natural"
                    width={960}
                    height={720}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>

              {/* Right: JH Optik Brand Positioning & Clinical Standards */}
              <div className="lg:col-span-6">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo-jh-optik.png"
                    alt="Logo resmi JH Moriska JH Optik"
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-[8px] bg-paper p-1 object-contain"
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

                <h2 className="font-apple-display mt-6 text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-primary-ink sm:text-[40px]">
                  Kredibilitas pemeriksaan optometri, dengan harga yang terbuka
                  sejak awal.
                </h2>

                <p className="mt-4 text-[16px] leading-[1.6] text-deep-gray">
                  JH Optik mengisi ruang di antara optik mal konvensional dan
                  toko kacamata online: lebih modern, ramah, dan transparan
                  soal biaya, namun tetap mengutamakan ketepatan ukuran minus,
                  silinder, dan kenyamanan fitting fisik di gerai.
                </p>

                <dl className="mt-8 divide-y divide-hairline border-t border-hairline">
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-[14px] font-semibold text-primary-ink">
                      Cek Mata Gratis
                    </dt>
                    <dd className="text-[14px] text-mid-gray sm:col-span-2">
                      Pemeriksaan refraksi komputerisasi dan subjektif oleh
                      Refraksionis Optisien di MIM Bandung dan JATOS.
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-[14px] font-semibold text-primary-ink">
                      Pengerjaan 30 Menit
                    </dt>
                    <dd className="text-[14px] text-mid-gray sm:col-span-2">
                      Untuk lensa Single Vision stok tersedia, kacamata dapat
                      langsung dipakai di hari kunjungan yang sama.
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                    <dt className="text-[14px] font-semibold text-primary-ink">
                      Garansi Servis
                    </dt>
                    <dd className="text-[14px] text-mid-gray sm:col-span-2">
                      Gratis penyetelan frame miring, pembersihan lensa
                      ultrasonic, dan penggantian nosepad standar kapan saja.
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE LENS GUIDE */}
        <LensSimulator />

        {/* 6. STORE LOCATOR (MIM BANDUNG & JATOS) */}
        <section id="cabang" className="border-t border-hairline bg-canvas py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="max-w-xl">
              <h2 className="font-apple-display text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-primary-ink sm:text-[40px]">
                Kunjungi Gerai JH Optik
              </h2>
              <p className="mt-3 text-[16px] leading-relaxed text-mid-gray">
                Konfirmasi ketersediaan frame atau jadwalkan cek mata gratis via
                WhatsApp sebelum datang ke mal.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {BRANCHES.map((branch) => (
                <div
                  key={branch.id}
                  className="flex flex-col justify-between rounded-[16px] bg-paper p-7 sm:p-8"
                >
                  <div>
                    <p className="text-[12px] font-medium tracking-[0.04em] text-mid-gray uppercase">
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
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary-ink px-5 py-2.5 text-[14px] font-medium text-paper transition-opacity hover:opacity-90"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Booking Cek Mata WA
                    </a>
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-paper px-5 py-2.5 text-[14px] font-medium text-primary-ink transition-colors hover:border-primary-ink"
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
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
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
                <p className="font-semibold text-primary-ink">Navigasi</p>
                <ul className="mt-2.5 space-y-2">
                  <li>
                    <a href="#katalog" className="hover:text-primary-ink">
                      Koleksi Frame
                    </a>
                  </li>
                  <li>
                    <a href="#tentang-jh" className="hover:text-primary-ink">
                      Tentang JH Optik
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
