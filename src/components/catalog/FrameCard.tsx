"use client";

import React from "react";
import Link from "next/link";
import { Camera, Check, Plus } from "lucide-react";
import { formatIDR, type EyewearFrame } from "@/data/frames";

interface FrameCardProps {
  frame: EyewearFrame;
  isCompared?: boolean;
  onToggleCompare?: (frame: EyewearFrame) => void;
  onTryOn: (frame: EyewearFrame, mode: "camera" | "3d") => void;
}

export default function FrameCard({
  frame,
  isCompared = false,
  onToggleCompare,
  onTryOn,
}: FrameCardProps) {
  const colorCountLabel = `${frame.variants.length} warna`;

  return (
    <article className="group flex flex-col justify-between bg-paper">
      <div>
        {/* Borderless Gallery-Style Packshot with Direct PDP Link */}
        <div className="relative overflow-hidden bg-canvas/45">
          <Link
            href={`/produk/${frame.id}`}
            className="flex aspect-[16/11] w-full items-center justify-center p-6 transition-colors duration-300 group-hover:bg-canvas/75"
            aria-label={`Buka halaman detail ${frame.name}`}
          >
            <img
              src={frame.imageUrl}
              alt={`Kacamata ${frame.name} tampak depan`}
              width={480}
              height={330}
              className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            />
          </Link>

          {/* Subtle Top-Left Fit Tag */}
          <span className="pointer-events-none absolute top-3 left-3 text-[11px] font-medium tracking-[0.03em] text-mid-gray uppercase">
            {frame.fitLabel} • {frame.totalWidthMm}mm
          </span>

          {/* Subtle Compare Toggle */}
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(frame)}
              aria-pressed={isCompared}
              className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ${
                isCompared
                  ? "bg-primary-ink text-paper opacity-100"
                  : "bg-paper/90 text-deep-gray opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-paper"
              }`}
            >
              {isCompared ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Dipilih
                </>
              ) : (
                <>
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  Bandingkan
                </>
              )}
            </button>
          )}

          {/* Hover Quick Try-On Bar */}
          <button
            type="button"
            onClick={() => onTryOn(frame, "camera")}
            className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-primary-ink/90 px-3.5 py-1.5 text-[11px] font-medium text-paper backdrop-blur-sm transition-all duration-300 hover:bg-primary-ink sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          >
            <Camera className="h-3 w-3" aria-hidden="true" />
            Try Virtually
          </button>
        </div>

        {/* Clean SATURDAYS Product Meta Row */}
        <div className="mt-3.5 flex items-baseline justify-between gap-2">
          <Link href={`/produk/${frame.id}`} className="block min-w-0">
            <h3 className="font-apple-display truncate text-[15px] font-semibold tracking-[0.02em] text-primary-ink uppercase group-hover:underline">
              {frame.name}
            </h3>
          </Link>
          <p className="shrink-0 text-[14px] font-medium text-primary-ink">
            {formatIDR(frame.price)}
          </p>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-[12px] text-mid-gray">
            Tersedia {frame.fitLabel} • {colorCountLabel}
          </p>
          <div className="flex items-center gap-1.5" aria-label="Pilihan warna">
            {frame.variants.map((v) => (
              <span
                key={v.id}
                title={v.name}
                className="h-3 w-3 rounded-full border border-hairline transition-transform duration-200 hover:scale-125"
                style={{ backgroundColor: v.frameHex }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
