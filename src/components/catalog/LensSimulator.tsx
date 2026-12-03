"use client";

import React, { useState } from "react";
import { Sun, Monitor, Shield, Eye } from "lucide-react";
import { LENS_OPTIONS, formatIDR, type LensTypeId } from "@/data/frames";

export default function LensSimulator() {
  const [selectedId, setSelectedId] = useState<LensTypeId>("bluecromic");
  const [uvIntensity, setUvIntensity] = useState(72); // 0 = Indoor, 100 = Terik Matahari

  const selectedLens =
    LENS_OPTIONS.find((l) => l.id === selectedId) ?? LENS_OPTIONS[3];

  const isAdaptive =
    selectedId === "photochromic" || selectedId === "bluecromic";
  const isBlueBlock =
    selectedId === "blueray" ||
    selectedId === "bluecromic" ||
    selectedId === "progressive";

  // Calculate dynamic tint opacity based on UV slider
  const simulatedDarkness = isAdaptive ? (uvIntensity / 100) * 0.72 : 0.08;
  const blueFilterWarmth = isBlueBlock ? 0.14 : 0;

  return (
    <section id="panduan-lensa" className="bg-bone py-20">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Centered Swiss Section Headline Block */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-label text-[12px] text-graphite-tag">
            EDUKASI OPTIK TRANSPARAN
          </p>
          <h2 className="font-display mt-2 text-[32px] leading-[1.25] text-carbon-ink sm:text-[42px]">
            PANDUAN LENSA INTERAKTIF
          </h2>
          <p className="mt-3 text-[16px] text-slate-veil">
            Bandingkan manfaat lensa Standar, Blueray, Photochromic, hingga
            Bluecromic secara langsung sebelum Anda berkunjung ke gerai JH Optik.
          </p>
        </div>

        {/* Lens Selector Tab Bar (DESIGN.md style) */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 border-b border-silver-mist pb-3">
          {LENS_OPTIONS.map((lens) => {
            const active = lens.id === selectedId;
            return (
              <button
                key={lens.id}
                type="button"
                onClick={() => setSelectedId(lens.id)}
                className={`font-label relative pb-2 text-[12px] transition-colors cursor-pointer ${
                  active
                    ? "text-carbon-ink after:absolute after:right-0 after:bottom-[-13px] after:left-0 after:h-[2px] after:bg-signal-teal"
                    : "text-graphite-tag hover:text-carbon-ink"
                }`}
              >
                {lens.shortName}
              </button>
            );
          })}
        </div>

        {/* Interactive Split Simulation Panel */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Visual Lens Simulator Box */}
          <div className="flex flex-col justify-between rounded-[3px] border border-carbon-ink bg-pure-white p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-[11px] text-graphite-tag">
                SIMULASI PANDANGAN REAL-TIME
              </span>
              <span className="font-label rounded-[3px] bg-bone px-2.5 py-1 text-[11px] text-carbon-ink">
                {uvIntensity > 45
                  ? `OUTDOOR UV ${uvIntensity}%`
                  : `INDOOR / LAYAR (${uvIntensity}% UV)`}
              </span>
            </div>

            {/* Simulated Dual-Lens Viewport */}
            <div className="relative my-6 flex h-[240px] w-full items-center justify-center overflow-hidden rounded-[3px] border border-silver-mist bg-carbon-ink">
              {/* Background Architectural Horizon representing Bright Sunlight + Digital Screen */}
              <div
                className="absolute inset-0 transition-all duration-300"
                style={{
                  background: `linear-gradient(135deg, rgba(255,255,255,${
                    0.15 + (uvIntensity / 100) * 0.75
                  }) 0%, rgba(29,216,225,${
                    0.18 + (1 - uvIntensity / 100) * 0.32
                  }) 55%, rgba(10,13,15,0.85) 100%)`,
                }}
              />

              {/* Crisp Swiss Calibration Grid behind lens */}
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />

              {/* Simulated Eyewear Lens Cutout */}
              <div className="relative z-10 flex items-center gap-2.5 sm:gap-4 px-3">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="relative flex h-[108px] w-[124px] sm:h-[126px] sm:w-[168px] items-center justify-center rounded-[14px] sm:rounded-[18px] border-[3px] sm:border-[4px] border-carbon-ink transition-all duration-300"
                    style={{
                      backgroundColor: isAdaptive
                        ? `rgba(14, 20, 24, ${simulatedDarkness})`
                        : `rgba(29, 216, 225, ${0.12 + blueFilterWarmth})`,
                    }}
                  >
                    {/* Subtle Specular Diagonal Glare */}
                    <div
                      className="pointer-events-none absolute inset-0 rounded-[11px] sm:rounded-[14px]"
                      style={{
                        background:
                          "linear-gradient(125deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.04) 45%, transparent 60%)",
                      }}
                    />
                    <div className="relative z-10 text-center px-1">
                      <span className="font-label block text-[9px] sm:text-[10px] text-pure-white drop-shadow-sm">
                        {idx === 0 ? "FILTER SINAR BIRU" : "PROTEKSI UV"}
                      </span>
                      <span className="font-display text-[17px] sm:text-[20px] text-signal-teal">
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
            <div className="rounded-[3px] border border-silver-mist bg-bone p-3.5 sm:p-4">
              <div className="mb-2 flex items-center justify-between gap-2 text-[11px] sm:text-[12px]">
                <span className="font-label flex items-center gap-1 text-carbon-ink">
                  <Monitor className="h-3.5 w-3.5 shrink-0" />
                  <span>INDOOR</span>
                </span>
                <span className="font-label hidden text-graphite-tag sm:inline">
                  GESER INTENSITAS MATAHARI (UV)
                </span>
                <span className="font-label flex items-center gap-1 text-carbon-ink">
                  <span>OUTDOOR UV</span>
                  <Sun className="h-3.5 w-3.5 shrink-0" />
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={uvIntensity}
                onChange={(e) => setUvIntensity(parseInt(e.target.value, 10))}
                className="swiss-range w-full"
                aria-label="Simulasi Intensitas Sinar UV"
              />
              {!isAdaptive && uvIntensity > 50 && (
                <p className="mt-2 text-[12px] text-graphite-tag">
                  Catatan: Lensa <strong>{selectedLens.shortName}</strong> tetap
                  bening di luar ruangan. Pilih{" "}
                  <strong>Photochromic</strong> atau{" "}
                  <strong>Bluecromic</strong> untuk melihat transisi gelap
                  otomatis.
                </p>
              )}
            </div>
          </div>

          {/* Right: Specification & Pricing Breakdown */}
          <div className="flex flex-col justify-between rounded-[3px] border border-carbon-ink bg-pure-white p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-label text-[11px] text-graphite-tag">
                  DETAIL SPESIFIKASI LENSA
                </span>
                <span className="font-label rounded-[3px] bg-signal-teal px-2.5 py-1 text-[11px] text-carbon-ink">
                  {selectedLens.extraPrice === 0
                    ? "SUDAH TERMASUK"
                    : `UPGRADE +${formatIDR(selectedLens.extraPrice)}`}
                </span>
              </div>

              <h3 className="font-display mt-3 text-[24px] leading-snug text-carbon-ink">
                {selectedLens.name}
              </h3>
              <p className="mt-1 text-[14px] font-medium text-slate-veil">
                {selectedLens.tagline}
              </p>
              <p className="mt-3 text-[14px] leading-relaxed text-slate-veil">
                {selectedLens.description}
              </p>

              {/* Structured Metrics */}
              <div className="mt-6 space-y-3 border-t border-silver-mist pt-5">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="flex items-center gap-2 text-slate-veil">
                    <Shield className="h-4 w-4 text-carbon-ink" />
                    Perlindungan UV
                  </span>
                  <span className="font-medium text-carbon-ink">
                    {selectedLens.uvProtection}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[14px]">
                  <span className="flex items-center gap-2 text-slate-veil">
                    <Monitor className="h-4 w-4 text-carbon-ink" />
                    Redam Sinar Biru
                  </span>
                  <span className="font-medium text-carbon-ink">
                    Hingga {selectedLens.blueLightBlock}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[14px]">
                  <span className="flex items-center gap-2 text-slate-veil">
                    <Eye className="h-4 w-4 text-carbon-ink" />
                    Paling Cocok Untuk
                  </span>
                  <span className="text-right font-medium text-carbon-ink">
                    {selectedLens.bestFor}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-[3px] border border-silver-mist bg-bone p-4 text-[13px] text-slate-veil">
              <strong className="font-medium text-carbon-ink">
                Transparansi JH Optik:
              </strong>{" "}
              Seluruh lensa tersedia untuk ukuran minus (Sph 0.00 s/d -6.00) dan
              silinder (Cyl s/d -2.00) dengan pemeriksaan refraksi gratis di
              cabang MIM Bandung & JATOS.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
