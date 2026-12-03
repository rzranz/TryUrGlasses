"use client";

import React, { useState } from "react";
import { Sun, Monitor, Shield, Eye } from "lucide-react";
import { LENS_OPTIONS, formatIDR, type LensTypeId } from "@/data/frames";

export default function LensSimulator() {
  const [selectedId, setSelectedId] = useState<LensTypeId>("bluecromic");
  const [uvIntensity, setUvIntensity] = useState(72);

  const selectedLens =
    LENS_OPTIONS.find((l) => l.id === selectedId) ?? LENS_OPTIONS[3];

  const isAdaptive =
    selectedId === "photochromic" || selectedId === "bluecromic";
  const isBlueBlock =
    selectedId === "blueray" ||
    selectedId === "bluecromic" ||
    selectedId === "progressive";

  const simulatedDarkness = isAdaptive ? (uvIntensity / 100) * 0.72 : 0.08;
  const blueFilterWarmth = isBlueBlock ? 0.14 : 0;

  return (
    <section id="panduan-lensa" className="bg-paper py-20 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Left-Aligned Apple Section Header */}
        <div className="max-w-2xl">
          <h2 className="font-apple-display text-[32px] font-semibold leading-[1.12] tracking-[-0.02em] text-primary-ink sm:text-[48px]">
            Pilih lensa yang bekerja mengikuti ritme hari Anda.
          </h2>
          <p className="mt-4 text-[17px] leading-[1.47] text-mid-gray sm:text-[21px]">
            Geser intensitas sinar UV di bawah ini untuk melihat langsung
            perbedaan lensa Standar, Blueray, Photochromic, dan Bluecromic.
          </p>
        </div>

        {/* Apple Pill Segmented Selector */}
        <div className="no-scrollbar mt-10 flex items-center gap-2 overflow-x-auto pb-1">
          {LENS_OPTIONS.map((lens) => {
            const active = lens.id === selectedId;
            return (
              <button
                key={lens.id}
                type="button"
                onClick={() => setSelectedId(lens.id)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-[14px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-primary-ink text-paper"
                    : "bg-canvas text-deep-gray hover:bg-cool-wash"
                }`}
              >
                {lens.shortName}
              </button>
            );
          })}
        </div>

        {/* Borderless 28px-Radius Interactive Split Panel */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Visual Lens Simulator */}
          <div className="flex flex-col justify-between rounded-[28px] bg-canvas p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-mid-gray">
                Simulasi Pandangan Real-Time
              </span>
              <span className="rounded-full bg-paper px-3.5 py-1 text-[12px] font-medium text-primary-ink">
                {uvIntensity > 45
                  ? `Outdoor UV ${uvIntensity}%`
                  : `Indoor / Layar (${uvIntensity}% UV)`}
              </span>
            </div>

            {/* Simulated Dual-Lens Viewport */}
            <div className="relative my-6 flex h-[230px] sm:h-[260px] w-full items-center justify-center overflow-hidden rounded-[22px] bg-primary-ink">
              <div
                className="absolute inset-0 transition-all duration-300"
                style={{
                  background: `linear-gradient(140deg, rgba(255,255,255,${
                    0.18 + (uvIntensity / 100) * 0.72
                  }) 0%, rgba(0,113,227,${
                    0.16 + (1 - uvIntensity / 100) * 0.3
                  }) 58%, rgba(29,29,31,0.9) 100%)`,
                }}
              />

              <div className="relative z-10 flex items-center gap-3 sm:gap-5 px-3">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="relative flex h-[108px] w-[126px] sm:h-[132px] sm:w-[172px] items-center justify-center rounded-[22px] border-[3px] border-paper/40 transition-all duration-300"
                    style={{
                      backgroundColor: isAdaptive
                        ? `rgba(20, 22, 26, ${simulatedDarkness})`
                        : `rgba(0, 113, 227, ${0.12 + blueFilterWarmth})`,
                    }}
                  >
                    <div
                      className="pointer-events-none absolute inset-0 rounded-[18px]"
                      style={{
                        background:
                          "linear-gradient(125deg, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0.04) 45%, transparent 60%)",
                      }}
                    />
                    <div className="relative z-10 px-2 text-center">
                      <span className="block text-[10px] font-medium text-paper/80">
                        {idx === 0 ? "Filter Sinar Biru" : "Proteksi UV"}
                      </span>
                      <span className="font-apple-display mt-0.5 block text-[18px] font-semibold text-paper sm:text-[22px]">
                        {idx === 0
                          ? selectedLens.blueLightBlock
                          : selectedLens.uvProtection}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive UV Slider */}
            <div className="rounded-[20px] bg-paper p-4 sm:p-5">
              <div className="mb-2.5 flex items-center justify-between gap-2 text-[12px] font-medium text-primary-ink">
                <span className="flex items-center gap-1.5">
                  <Monitor className="h-3.5 w-3.5 text-mid-gray" />
                  Indoor
                </span>
                <span className="hidden text-mid-gray sm:inline">
                  Geser intensitas cahaya matahari (UV)
                </span>
                <span className="flex items-center gap-1.5">
                  Outdoor UV
                  <Sun className="h-3.5 w-3.5 text-ember" />
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={uvIntensity}
                onChange={(e) => setUvIntensity(parseInt(e.target.value, 10))}
                className="apple-range w-full"
                aria-label="Simulasi Intensitas Sinar UV"
              />
              {!isAdaptive && uvIntensity > 50 && (
                <p className="mt-2.5 text-[12px] text-mid-gray">
                  Lensa <strong className="text-primary-ink">{selectedLens.shortName}</strong> tetap
                  bening di luar ruangan. Pilih <strong className="text-primary-ink">Photochromic</strong> atau{" "}
                  <strong className="text-primary-ink">Bluecromic</strong> untuk melihat transisi gelap otomatis.
                </p>
              )}
            </div>
          </div>

          {/* Right: Specification & Transparent Pricing */}
          <div className="flex flex-col justify-between rounded-[28px] bg-canvas p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-ember">
                  Spesifikasi Lensa
                </span>
                <span className="rounded-full bg-paper px-3.5 py-1 text-[12px] font-medium text-primary-ink">
                  {selectedLens.extraPrice === 0
                    ? "Sudah termasuk paket"
                    : `Upgrade +${formatIDR(selectedLens.extraPrice)}`}
                </span>
              </div>

              <h3 className="font-apple-display mt-3 text-[26px] font-semibold leading-snug tracking-[-0.015em] text-primary-ink">
                {selectedLens.name}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-mid-gray">
                {selectedLens.description}
              </p>

              <div className="mt-6 space-y-3.5 border-t border-hairline/70 pt-5 text-[14px]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-mid-gray">
                    <Shield className="h-4 w-4 text-primary-ink" />
                    Perlindungan UV
                  </span>
                  <span className="font-medium text-primary-ink">
                    {selectedLens.uvProtection}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-mid-gray">
                    <Monitor className="h-4 w-4 text-primary-ink" />
                    Redam Sinar Biru
                  </span>
                  <span className="font-medium text-primary-ink">
                    Hingga {selectedLens.blueLightBlock}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-mid-gray">
                    <Eye className="h-4 w-4 text-primary-ink" />
                    Paling Cocok
                  </span>
                  <span className="text-right font-medium text-primary-ink">
                    {selectedLens.bestFor}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-[20px] bg-paper p-4 text-[13px] leading-relaxed text-mid-gray">
              <strong className="font-medium text-primary-ink">
                Transparansi JH Optik:
              </strong>{" "}
              Tersedia untuk ukuran minus (Sph 0.00 s/d -6.00) dan silinder
              (Cyl s/d -2.00) dengan pemeriksaan refraksi komputerisasi gratis
              di MIM Bandung & JATOS.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
