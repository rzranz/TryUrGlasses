"use client";

import React, { useEffect, useState } from "react";
import { X, Camera, MessageCircle } from "lucide-react";
import {
  BRANCHES,
  LENS_OPTIONS,
  buildWhatsAppUrl,
  formatIDR,
  type EyewearFrame,
  type LensTypeId,
} from "@/data/frames";
import RealPhoto3DShowcase from "@/components/viewer/RealPhoto3DShowcase";

interface ProductDetailModalProps {
  frame: EyewearFrame | null;
  onClose: () => void;
  onOpenTryOn: (frame: EyewearFrame, mode: "camera" | "3d") => void;
  onCheckout: (
    frame: EyewearFrame,
    variantIdx: number,
    lensType: LensTypeId
  ) => void;
}

export default function ProductDetailModal({
  frame,
  onClose,
  onOpenTryOn,
  onCheckout,
}: ProductDetailModalProps) {
  const [variantIdx, setVariantIdx] = useState(0);
  const [lensType, setLensType] = useState<LensTypeId>("bluecromic");
  const [viewMode, setViewMode] = useState<"photo" | "3d">("photo");
  const [branchId, setBranchId] = useState<"mim" | "jatos">("mim");

  useEffect(() => {
    if (!frame) return;
    setVariantIdx(0);
    setViewMode("photo");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [frame, onClose]);

  if (!frame) return null;

  const activeVariant = frame.variants[variantIdx] ?? frame.variants[0];
  const activeLens =
    LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];
  const totalPrice = frame.price + activeLens.extraPrice;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-ink/65 p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${frame.name}`}
    >
      <div className="relative h-[100dvh] w-full max-w-[1040px] overflow-y-auto bg-paper sm:h-auto sm:max-h-[92vh] sm:rounded-[20px]">
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-hairline bg-paper px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-[13px] font-medium text-primary-ink">
              {frame.sku}
            </span>
            <span className="text-[13px] text-mid-gray">
              {frame.packageLabel} • {frame.totalWidthMm} mm ({frame.fitLabel})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail produk"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-primary-ink hover:bg-cool-wash"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 2-Column Showcase Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Showcase (Real Photo + 3D 360° Toggle) */}
          <div className="bg-canvas p-5 sm:p-7 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="inline-flex rounded-full bg-paper p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("photo")}
                  className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
                    viewMode === "photo"
                      ? "bg-primary-ink text-paper"
                      : "text-mid-gray hover:text-primary-ink"
                  }`}
                >
                  Foto Studio
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("3d")}
                  className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
                    viewMode === "3d"
                      ? "bg-primary-ink text-paper"
                      : "text-mid-gray hover:text-primary-ink"
                  }`}
                >
                  Showcase 3D 360°
                </button>
              </div>
              <span className="text-[12px] text-mid-gray">
                Bobot {frame.dimensions.weightGrams} gram
              </span>
            </div>

            {viewMode === "3d" ? (
              <RealPhoto3DShowcase
                frame={frame}
                lensType={lensType}
                heightClass="h-[300px] sm:h-[380px] lg:h-[420px]"
              />
            ) : (
              <div className="flex h-[300px] sm:h-[380px] lg:h-[420px] items-center justify-center rounded-[16px] bg-paper p-8">
                <img
                  src={frame.imageUrl}
                  alt={`Foto studio ${frame.name}`}
                  width={560}
                  height={360}
                  className="max-h-full w-full object-contain"
                />
              </div>
            )}

            {/* Physical Millimeter Dimensions */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              <div className="rounded-[12px] bg-paper p-3 text-center">
                <span className="block text-[11px] text-mid-gray">
                  Lebar Total
                </span>
                <span className="mt-0.5 block text-[14px] font-semibold text-primary-ink">
                  {frame.totalWidthMm} mm
                </span>
              </div>
              <div className="rounded-[12px] bg-paper p-3 text-center">
                <span className="block text-[11px] text-mid-gray">Lensa</span>
                <span className="mt-0.5 block text-[14px] font-semibold text-primary-ink">
                  {frame.dimensions.lensWidth} mm
                </span>
              </div>
              <div className="rounded-[12px] bg-paper p-3 text-center">
                <span className="block text-[11px] text-mid-gray">Bridge</span>
                <span className="mt-0.5 block text-[14px] font-semibold text-primary-ink">
                  {frame.dimensions.bridge} mm
                </span>
              </div>
              <div className="rounded-[12px] bg-paper p-3 text-center">
                <span className="block text-[11px] text-mid-gray">Gagang</span>
                <span className="mt-0.5 block text-[14px] font-semibold text-primary-ink">
                  {frame.dimensions.temple} mm
                </span>
              </div>
            </div>
          </div>

          {/* Right Specifications & Conversion */}
          <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-5">
            <div className="space-y-5">
              <div>
                <h2 className="font-apple-display text-[28px] font-semibold leading-tight tracking-[-0.02em] text-primary-ink">
                  {frame.name}
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-mid-gray">
                  {frame.description}
                </p>
              </div>

              <dl className="space-y-2 border-y border-hairline py-4 text-[13px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-mid-gray">Material</dt>
                  <dd className="text-right font-medium text-primary-ink">
                    {frame.material}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-mid-gray">Bentuk Wajah</dt>
                  <dd className="text-right font-medium text-primary-ink">
                    {frame.faceShapes.join(", ")}
                  </dd>
                </div>
              </dl>

              {/* Colorway */}
              <div>
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Warna: <strong className="text-primary-ink">{activeVariant.name}</strong>
                </span>
                <div className="flex flex-wrap gap-2">
                  {frame.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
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

              {/* Lens Options */}
              <div>
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Pilihan Lensa
                </span>
                <div className="space-y-1.5">
                  {LENS_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLensType(opt.id)}
                      className={`flex w-full items-center justify-between rounded-[12px] px-3.5 py-2.5 text-left text-[13px] transition-colors ${
                        opt.id === lensType
                          ? "bg-canvas ring-2 ring-primary-ink text-primary-ink"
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

              {/* Branch */}
              <div>
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Cabang Kunjungan
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {BRANCHES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBranchId(b.id)}
                      className={`min-h-[40px] rounded-full px-3 py-2 text-[12px] font-medium transition-colors ${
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

            <div className="mt-6 space-y-2.5 border-t border-hairline pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-[12px] text-mid-gray">
                  Estimasi Paket Lengkap
                </span>
                <span className="font-apple-display text-[22px] font-semibold text-primary-ink">
                  {formatIDR(totalPrice)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCheckout(frame, variantIdx, lensType);
                }}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-primary-ink px-5 py-2.5 text-[14px] font-medium text-paper hover:opacity-90"
              >
                Checkout (Pick-Up Gerai / Kurir)
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTryOn(frame, "camera");
                }}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-primary-ink bg-paper px-5 py-2.5 text-[14px] font-medium text-primary-ink hover:bg-canvas"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Coba Virtual Try-On di Wajah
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
                className="flex min-h-[42px] w-full items-center justify-center gap-2 text-[13px] font-medium text-link-blue hover:underline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Atau konsultasi langsung via WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
