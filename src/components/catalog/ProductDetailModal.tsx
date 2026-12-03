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
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-ink/60 backdrop-blur-md p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${frame.name}`}
    >
      <div className="relative h-[100dvh] w-full max-w-[1060px] overflow-y-auto rounded-none bg-paper sm:h-auto sm:max-h-[92vh] sm:rounded-[28px]">
        {/* Top Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-hairline/70 bg-faded-surface/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="text-[13px] font-medium text-ember">
              {frame.packageLabel}
            </span>
            <span className="text-[13px] text-mid-gray">
              {frame.sku} • {frame.shapeLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail produk"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-cool-wash text-primary-ink hover:bg-hairline cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Column */}
          <div className="bg-canvas p-5 sm:p-7 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex gap-1.5 rounded-full bg-paper p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                    viewMode === "3d"
                      ? "bg-primary-ink text-paper"
                      : "text-mid-gray hover:text-primary-ink"
                  }`}
                >
                  Viewer 3D 360°
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("flat")}
                  className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                    viewMode === "flat"
                      ? "bg-primary-ink text-paper"
                      : "text-mid-gray hover:text-primary-ink"
                  }`}
                >
                  Tampak Depan
                </button>
              </div>
              <span className="text-[12px] font-medium text-mid-gray">
                Berat {frame.dimensions.weightGrams} g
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
              <div className="flex h-[290px] sm:h-[380px] lg:h-[420px] items-center justify-center rounded-[28px] bg-paper p-6 sm:p-10">
                <img
                  src={flatPreviewUrl}
                  alt={frame.name}
                  className="max-h-[220px] w-full object-contain"
                />
              </div>
            )}

            {/* Optical Specifications Strip */}
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-[20px] bg-paper p-3.5 text-center">
                <span className="block text-[11px] text-mid-gray">
                  Lebar Lensa
                </span>
                <span className="mt-0.5 block text-[16px] font-semibold text-primary-ink">
                  {frame.dimensions.lensWidth} mm
                </span>
              </div>
              <div className="rounded-[20px] bg-paper p-3.5 text-center">
                <span className="block text-[11px] text-mid-gray">
                  Nose Bridge
                </span>
                <span className="mt-0.5 block text-[16px] font-semibold text-primary-ink">
                  {frame.dimensions.bridge} mm
                </span>
              </div>
              <div className="rounded-[20px] bg-paper p-3.5 text-center">
                <span className="block text-[11px] text-mid-gray">
                  Gagang
                </span>
                <span className="mt-0.5 block text-[16px] font-semibold text-primary-ink">
                  {frame.dimensions.temple} mm
                </span>
              </div>
            </div>
          </div>

          {/* Right Info & Action Column */}
          <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="h-3.5 w-3.5 fill-primary-ink text-primary-ink"
                      />
                    ))}
                  </div>
                  <span className="text-[13px] text-mid-gray">
                    {frame.rating.toFixed(1)} ({frame.reviewCount} ulasan)
                  </span>
                </div>
                <h2 className="font-apple-display mt-2 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-primary-ink">
                  {frame.name}
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-mid-gray">
                  {frame.description}
                </p>
              </div>

              <div className="space-y-2 rounded-[20px] bg-canvas p-4 text-[13px] text-mid-gray">
                <div className="flex items-center gap-2.5">
                  <Ruler className="h-4 w-4 text-primary-ink" />
                  <span>
                    <strong className="font-medium text-primary-ink">
                      Material:
                    </strong>{" "}
                    {frame.material}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-primary-ink" />
                  <span>
                    <strong className="font-medium text-primary-ink">
                      Cocok Wajah:
                    </strong>{" "}
                    {frame.faceShapes.join(", ")}
                  </span>
                </div>
              </div>

              {/* Variant Picker */}
              <div>
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Finish: <strong className="text-primary-ink">{activeVariant.name}</strong>
                </span>
                <div className="flex flex-wrap gap-2">
                  {frame.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                        idx === variantIdx
                          ? "bg-primary-ink text-paper"
                          : "bg-canvas text-primary-ink hover:bg-cool-wash"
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

              {/* Lens Selector */}
              <div>
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Paket Lensa Transparan
                </span>
                <div className="space-y-1.5">
                  {LENS_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLensType(opt.id)}
                      className={`flex w-full items-center justify-between rounded-[14px] px-3.5 py-2.5 text-left text-[13px] transition-colors cursor-pointer ${
                        opt.id === lensType
                          ? "bg-canvas ring-2 ring-electric-blue text-primary-ink"
                          : "bg-canvas/60 text-mid-gray hover:bg-canvas"
                      }`}
                    >
                      <span className="font-medium text-primary-ink">
                        {opt.shortName}
                      </span>
                      <span className="text-[12px] text-mid-gray">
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
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Cabang Tujuan
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {BRANCHES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBranchId(b.id)}
                      className={`rounded-full px-3 py-2 text-[12px] font-medium transition-colors cursor-pointer ${
                        branchId === b.id
                          ? "bg-primary-ink text-paper"
                          : "bg-canvas text-primary-ink hover:bg-cool-wash"
                      }`}
                    >
                      {b.shortName}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Apple Pill CTAs */}
            <div className="mt-6 space-y-2.5 border-t border-hairline/70 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-[12px] text-mid-gray">
                  Total Estimasi Paket
                </span>
                <span className="font-apple-display text-[24px] font-semibold tracking-[-0.02em] text-primary-ink">
                  {formatIDR(totalPrice)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTryOn(frame, "camera");
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-primary-ink/80 bg-transparent px-5 py-3 text-[15px] font-medium text-primary-ink transition-colors hover:bg-canvas cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                Coba Virtual Try-On (AR)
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
                className="flex w-full items-center justify-center gap-2 rounded-full bg-electric-blue px-5 py-3 text-[15px] font-medium text-paper transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya Stok & Cek Mata Gratis
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
