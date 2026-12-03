"use client";

import React, { useMemo, useState } from "react";
import { X, Camera, MessageCircle, Star, Ruler, ShieldCheck } from "lucide-react";
import {
  BRANCHES,
  LENS_OPTIONS,
  buildWhatsAppUrl,
  formatIDR,
  type EyewearFrame,
  type LensTypeId,
} from "@/data/frames";
import { frameSvgToDataUrl } from "@/lib/frameSvg";
import Glasses3DViewer from "@/components/viewer/Glasses3DViewer";

interface ProductDetailModalProps {
  frame: EyewearFrame | null;
  onClose: () => void;
  onOpenTryOn: (frame: EyewearFrame, mode: "camera" | "studio" | "3d") => void;
}

export default function ProductDetailModal({
  frame,
  onClose,
  onOpenTryOn,
}: ProductDetailModalProps) {
  const [variantIdx, setVariantIdx] = useState(0);
  const [lensType, setLensType] = useState<LensTypeId>("bluecromic");
  const [viewMode, setViewMode] = useState<"3d" | "flat">("3d");
  const [branchId, setBranchId] = useState<"mim" | "jatos">("mim");

  const activeVariant = frame
    ? frame.variants[variantIdx] ?? frame.variants[0]
    : null;

  const flatPreviewUrl = useMemo(() => {
    if (!frame || !activeVariant) return "";
    return frameSvgToDataUrl({
      shape: frame.shape,
      frameHex: activeVariant.frameHex,
      accentHex: activeVariant.accentHex,
      lensType,
      materialType: activeVariant.materialType,
    });
  }, [frame, activeVariant, lensType]);

  if (!frame || !activeVariant) return null;

  const activeLens =
    LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];
  const totalPrice = frame.price + activeLens.extraPrice;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-carbon-ink/80 p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${frame.name}`}
    >
      <div className="relative h-[100dvh] w-full max-w-[1060px] overflow-y-auto rounded-none border-carbon-ink bg-pure-white sm:h-auto sm:max-h-[92vh] sm:rounded-[3px] sm:border">
        {/* Top Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-silver-mist bg-pure-white px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="font-label text-[12px] text-graphite-tag">
              {frame.sku} • {frame.shapeLabel}
            </span>
            <span className="font-label rounded-[3px] bg-bone px-2.5 py-0.5 text-[11px] text-carbon-ink">
              {frame.packageLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail produk"
            className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-carbon-ink text-carbon-ink hover:bg-carbon-ink hover:text-pure-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2-Column Split (55% Visual / 45% Purchase Controls) */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Column */}
          <div className="border-b border-silver-mist bg-bone p-6 lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className={`font-label rounded-[3px] border px-3 py-1 text-[11px] cursor-pointer ${
                    viewMode === "3d"
                      ? "border-signal-teal bg-signal-teal text-carbon-ink"
                      : "border-silver-mist bg-pure-white text-carbon-ink"
                  }`}
                >
                  VIEWER 3D 360°
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("flat")}
                  className={`font-label rounded-[3px] border px-3 py-1 text-[11px] cursor-pointer ${
                    viewMode === "flat"
                      ? "border-signal-teal bg-signal-teal text-carbon-ink"
                      : "border-silver-mist bg-pure-white text-carbon-ink"
                  }`}
                >
                  TAMPAK DEPAN
                </button>
              </div>
              <span className="font-label text-[11px] text-graphite-tag">
                BERAT {frame.dimensions.weightGrams} GRAM
              </span>
            </div>

            {viewMode === "3d" ? (
              <Glasses3DViewer
                frame={frame}
                variant={activeVariant}
                lensType={lensType}
                heightClass="h-[290px] sm:h-[380px] lg:h-[420px]"
              />
            ) : (
              <div className="flex h-[290px] sm:h-[380px] lg:h-[420px] items-center justify-center rounded-[3px] border border-silver-mist bg-pure-white p-6 sm:p-10">
                <img
                  src={flatPreviewUrl}
                  alt={frame.name}
                  className="max-h-[220px] w-full object-contain"
                />
              </div>
            )}

            {/* Optical Specifications Strip */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-[3px] border border-silver-mist bg-pure-white p-3 text-center">
                <span className="font-label block text-[10px] text-graphite-tag">
                  LEBAR LENSA
                </span>
                <span className="mt-0.5 block text-[15px] font-medium text-carbon-ink">
                  {frame.dimensions.lensWidth} mm
                </span>
              </div>
              <div className="rounded-[3px] border border-silver-mist bg-pure-white p-3 text-center">
                <span className="font-label block text-[10px] text-graphite-tag">
                  NOSE BRIDGE
                </span>
                <span className="mt-0.5 block text-[15px] font-medium text-carbon-ink">
                  {frame.dimensions.bridge} mm
                </span>
              </div>
              <div className="rounded-[3px] border border-silver-mist bg-pure-white p-3 text-center">
                <span className="font-label block text-[10px] text-graphite-tag">
                  PANJANG GAGANG
                </span>
                <span className="mt-0.5 block text-[15px] font-medium text-carbon-ink">
                  {frame.dimensions.temple} mm
                </span>
              </div>
            </div>
          </div>

          {/* Right Info & Action Column */}
          <div className="flex flex-col justify-between p-6 lg:col-span-5">
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="h-3.5 w-3.5 fill-signal-teal text-signal-teal"
                      />
                    ))}
                  </div>
                  <span className="text-[13px] text-slate-veil">
                    {frame.rating.toFixed(1)} ({frame.reviewCount} ulasan cabang)
                  </span>
                </div>
                <h2 className="font-display mt-2 text-[26px] leading-tight text-carbon-ink">
                  {frame.name}
                </h2>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-veil">
                  {frame.description}
                </p>
              </div>

              <div className="space-y-1.5 border-y border-silver-mist py-3 text-[13px] text-slate-veil">
                <div className="flex items-center gap-2">
                  <Ruler className="h-4 w-4 text-carbon-ink" />
                  <span>
                    <strong className="font-medium text-carbon-ink">
                      Material:
                    </strong>{" "}
                    {frame.material}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-carbon-ink" />
                  <span>
                    <strong className="font-medium text-carbon-ink">
                      Cocok Wajah:
                    </strong>{" "}
                    {frame.faceShapes.join(", ")}
                  </span>
                </div>
              </div>

              {/* Variant Picker */}
              <div>
                <span className="font-label mb-2 block text-[11px] text-graphite-tag">
                  WARNA: {activeVariant.name}
                </span>
                <div className="flex flex-wrap gap-2">
                  {frame.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      className={`flex items-center gap-2 rounded-[3px] border px-3 py-1.5 text-[12px] cursor-pointer ${
                        idx === variantIdx
                          ? "border-signal-teal bg-bone text-carbon-ink"
                          : "border-silver-mist bg-pure-white text-slate-veil hover:border-carbon-ink"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-[3px] border border-carbon-ink/30"
                        style={{ backgroundColor: v.frameHex }}
                      />
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lens Selector */}
              <div>
                <span className="font-label mb-2 block text-[11px] text-graphite-tag">
                  PILIH PAKET LENSA (TRANSPARAN)
                </span>
                <div className="space-y-1.5">
                  {LENS_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLensType(opt.id)}
                      className={`flex w-full items-center justify-between rounded-[3px] border px-3 py-2 text-left text-[13px] cursor-pointer ${
                        opt.id === lensType
                          ? "border-signal-teal bg-bone text-carbon-ink"
                          : "border-silver-mist bg-pure-white text-slate-veil hover:border-carbon-ink"
                      }`}
                    >
                      <span className="font-medium text-carbon-ink">
                        {opt.shortName}
                      </span>
                      <span className="text-[12px] text-graphite-tag">
                        {opt.extraPrice === 0
                          ? "Termasuk"
                          : `+${formatIDR(opt.extraPrice)}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Branch Picker */}
              <div>
                <span className="font-label mb-2 block text-[11px] text-graphite-tag">
                  CABANG TUJUAN
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {BRANCHES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBranchId(b.id)}
                      className={`rounded-[3px] border px-3 py-2 text-[12px] cursor-pointer ${
                        branchId === b.id
                          ? "border-carbon-ink bg-carbon-ink text-pure-white"
                          : "border-silver-mist bg-pure-white text-carbon-ink"
                      }`}
                    >
                      {b.shortName}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* CTAs following Blok DESIGN.md (Outlined Teal + Filled Teal) */}
            <div className="mt-6 space-y-2.5 border-t border-silver-mist pt-4">
              <div className="flex items-baseline justify-between">
                <span className="font-label text-[11px] text-graphite-tag">
                  TOTAL ESTIMASI PAKET
                </span>
                <span className="font-display text-[24px] tracking-[0.04em] text-carbon-ink">
                  {formatIDR(totalPrice)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTryOn(frame, "camera");
                }}
                className="flex w-full items-center justify-center gap-2 rounded-[3px] border border-signal-teal bg-transparent px-5 py-3 text-[14px] font-medium text-carbon-ink transition-colors hover:bg-bone cursor-pointer"
              >
                <Camera className="h-4 w-4 text-carbon-ink" />
                Coba Virtual Try-On (Kamera AR)
              </button>

              <a
                href={buildWhatsAppUrl({
                  branchId,
                  frameName: frame.name,
                  sku: frame.sku,
                  variantName: activeVariant.name,
                  lensName: activeLens.name,
                  intent: "stock",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-[3px] bg-signal-teal px-5 py-3 text-[14px] font-medium text-carbon-ink transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya Stok & Cek Mata Gratis via WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
