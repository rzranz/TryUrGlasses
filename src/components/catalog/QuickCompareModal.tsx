"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { X, Camera } from "lucide-react";
import { formatIDR, type EyewearFrame } from "@/data/frames";

interface QuickCompareModalProps {
  frames: EyewearFrame[];
  isOpen: boolean;
  onRemove: (id: string) => void;
  onTryOn: (frame: EyewearFrame) => void;
  onClose: () => void;
}

export default function QuickCompareModal({
  frames,
  isOpen,
  onRemove,
  onTryOn,
  onClose,
}: QuickCompareModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || frames.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-ink/65 p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Perbandingan Frame Berdampingan"
    >
      <div className="relative h-[100dvh] w-full max-w-[980px] overflow-y-auto bg-paper sm:h-auto sm:max-h-[90vh] sm:rounded-[20px]">
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-hairline bg-paper px-6 py-4">
          <div>
            <h2 className="font-apple-display text-[18px] font-semibold text-primary-ink">
              Bandingkan Frame ({frames.length} Model)
            </h2>
            <p className="text-[12px] text-mid-gray">
              Perbandingan dimensi fisik milimeter, bobot, material, dan harga
              paket.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup perbandingan"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-primary-ink hover:bg-cool-wash"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-x-auto p-6">
          <div
            className="grid min-w-[540px] gap-4"
            style={{
              gridTemplateColumns: `repeat(${frames.length}, minmax(0, 1fr))`,
            }}
          >
            {frames.map((frame) => (
              <div
                key={frame.id}
                className="flex flex-col justify-between rounded-[14px] border border-hairline p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-mid-gray">
                      {frame.sku}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemove(frame.id)}
                      className="text-[11px] text-mid-gray hover:text-primary-ink"
                    >
                      Hapus
                    </button>
                  </div>

                  <Link
                    href={`/produk/${frame.id}`}
                    onClick={onClose}
                    className="my-3 flex aspect-[16/10] items-center justify-center rounded-[10px] bg-canvas/50 p-3"
                  >
                    <img
                      src={frame.imageUrl}
                      alt={frame.name}
                      width={260}
                      height={140}
                      className="h-full w-full object-contain"
                    />
                  </Link>

                  <h3 className="font-apple-display text-[17px] font-semibold text-primary-ink">
                    {frame.name}
                  </h3>
                  <p className="text-[15px] font-medium text-primary-ink">
                    {formatIDR(frame.price)}
                  </p>

                  <dl className="mt-4 space-y-2 border-t border-hairline pt-3 text-[13px]">
                    <div className="flex justify-between gap-2">
                      <dt className="text-mid-gray">Lebar Total</dt>
                      <dd className="font-semibold text-primary-ink">
                        {frame.totalWidthMm} mm ({frame.fitLabel})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-mid-gray">Dimensi</dt>
                      <dd className="font-medium text-primary-ink">
                        {frame.dimensions.lensWidth}-{frame.dimensions.bridge}-
                        {frame.dimensions.temple}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-mid-gray">Berat</dt>
                      <dd className="font-medium text-primary-ink">
                        {frame.dimensions.weightGrams} gram
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-mid-gray">Wajah</dt>
                      <dd className="text-right font-medium text-primary-ink">
                        {frame.faceShapes.join(", ")}
                      </dd>
                    </div>
                    <div className="pt-1">
                      <dt className="text-[11px] text-mid-gray">Material</dt>
                      <dd className="mt-0.5 text-[12px] text-deep-gray">
                        {frame.material}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onTryOn(frame);
                    }}
                    className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full bg-primary-ink px-4 py-2 text-[12px] font-medium text-paper hover:opacity-90"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    Coba Virtual AR
                  </button>
                  <Link
                    href={`/produk/${frame.id}`}
                    onClick={onClose}
                    className="flex min-h-[40px] w-full items-center justify-center rounded-full border border-hairline px-4 py-2 text-[12px] font-medium text-primary-ink hover:border-primary-ink"
                  >
                    Buka Halaman Produk
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
