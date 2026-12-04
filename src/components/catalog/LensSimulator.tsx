"use client";

import React, { useState } from "react";
import { LENS_OPTIONS, formatIDR, type LensTypeId } from "@/data/frames";

export default function LensSimulator() {
  const [selectedId, setSelectedId] = useState<LensTypeId>("bluecromic");
  const [uvIntensity, setUvIntensity] = useState(70);

  const selectedLens =
    LENS_OPTIONS.find((l) => l.id === selectedId) ?? LENS_OPTIONS[3];

  const isAdaptive =
    selectedId === "photochromic" || selectedId === "bluecromic";
  const isBlueBlock =
    selectedId === "blueray" ||
    selectedId === "bluecromic" ||
    selectedId === "progressive";

  const simulatedDarkness = isAdaptive ? (uvIntensity / 100) * 0.7 : 0.08;
  const blueFilterTint = isBlueBlock ? 0.14 : 0.04;

  return (
    <section id="panduan-lensa" className="bg-paper py-20 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="font-apple-display text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-primary-ink sm:text-[40px]">
              Panduan lensa sesuai kebutuhan harian Anda
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-mid-gray">
              Uji simulasi paparan sinar UV untuk membandingkan karakter lensa
              Standar, Blueray, Photochromic, Bluecromic, dan Progressive.
            </p>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {LENS_OPTIONS.map((lens) => {
              const active = lens.id === selectedId;
              return (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => setSelectedId(lens.id)}
                  className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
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
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Interactive Lens Preview */}
          <div className="flex flex-col justify-between rounded-[16px] bg-canvas p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-medium text-primary-ink">
                Simulasi Transisi Lensa
              </span>
              <span className="text-mid-gray">
                {uvIntensity > 45
                  ? `Cahaya Luar Ruangan (UV ${uvIntensity}%)`
                  : `Dalam Ruangan / Layar (UV ${uvIntensity}%)`}
              </span>
            </div>

            <div className="relative my-6 flex h-[220px] sm:h-[250px] w-full items-center justify-center overflow-hidden rounded-[12px] bg-primary-ink">
              <div
                className="absolute inset-0 transition-all duration-300"
                style={{
                  background: `linear-gradient(135deg, rgba(255,255,255,${
                    0.2 + (uvIntensity / 100) * 0.72
                  }) 0%, rgba(180,205,230,${
                    0.18 + (1 - uvIntensity / 100) * 0.25
                  }) 58%, rgba(29,29,31,0.88) 100%)`,
                }}
              />

              <div className="relative z-10 flex items-center gap-4 px-3 sm:gap-6">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="relative flex h-[106px] w-[124px] sm:h-[128px] sm:w-[164px] items-center justify-center rounded-[18px] border-[3px] border-paper/45 transition-all duration-300"
                    style={{
                      backgroundColor: isAdaptive
                        ? `rgba(18, 20, 24, ${simulatedDarkness})`
                        : `rgba(180, 210, 245, ${blueFilterTint})`,
                    }}
                  >
                    <div className="text-center">
                      <span className="block text-[11px] text-paper/85">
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

            <div className="rounded-[12px] bg-paper p-4">
              <div className="mb-2 flex items-center justify-between text-[12px] font-medium text-primary-ink">
                <span>Indoor (Layar)</span>
                <span className="hidden text-mid-gray sm:inline">
                  Geser intensitas sinar UV matahari
                </span>
                <span>Outdoor Terik</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={uvIntensity}
                onChange={(e) => setUvIntensity(parseInt(e.target.value, 10))}
                className="apple-range w-full"
                aria-label="Intensitas Sinar UV"
              />
              {!isAdaptive && uvIntensity > 50 && (
                <p className="mt-2.5 text-[12px] text-mid-gray">
                  Lensa {selectedLens.shortName} tetap bening di luar ruangan.
                  Pilih Photochromic atau Bluecromic untuk melihat transisi
                  gelap otomatis.
                </p>
              )}
            </div>
          </div>

          {/* Transparent Optical Spec Table */}
          <div className="flex flex-col justify-between rounded-[16px] border border-hairline bg-paper p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-mid-gray">
                  Spesifikasi Lensa
                </span>
                <span className="rounded-full bg-canvas px-3 py-1 text-[12px] font-medium text-primary-ink">
                  {selectedLens.extraPrice === 0
                    ? "Sudah termasuk paket"
                    : `Upgrade +${formatIDR(selectedLens.extraPrice)}`}
                </span>
              </div>

              <h3 className="font-apple-display mt-3 text-[24px] font-semibold leading-snug text-primary-ink">
                {selectedLens.name}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-mid-gray">
                {selectedLens.description}
              </p>

              <dl className="mt-6 space-y-3 border-t border-hairline pt-5 text-[14px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-mid-gray">Perlindungan UV</dt>
                  <dd className="font-medium text-primary-ink">
                    {selectedLens.uvProtection}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-mid-gray">Redam Sinar Biru</dt>
                  <dd className="font-medium text-primary-ink">
                    Hingga {selectedLens.blueLightBlock}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-mid-gray">Direkomendasikan untuk</dt>
                  <dd className="text-right font-medium text-primary-ink">
                    {selectedLens.bestFor}
                  </dd>
                </div>
              </dl>
            </div>

            <p className="mt-6 rounded-[12px] bg-canvas p-4 text-[13px] leading-relaxed text-mid-gray">
              Tersedia untuk ukuran minus (Sph 0.00 s/d -6.00) dan silinder
              (Cyl s/d -2.00) dengan pemeriksaan refraksi gratis di cabang MIM
              Bandung dan JATOS.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
